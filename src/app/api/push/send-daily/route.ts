import { NextResponse } from "next/server";
import { sendNotification, setVapidDetails } from "web-push";
import { computeDailySky, computeSignForecast, utcToday } from "@/features/horoscope/calculator";
import type { Locale, ZodiacSignId } from "@/types";
import { allSubscriptions, localHourOf, removeSubscription } from "@/lib/push-store";

export const instant = false;

/** Local send window: 8am at each subscriber's own timezone. */
const SEND_HOUR = 8;
const MAX_BODY = 140;

const SIGN_NAMES: Record<ZodiacSignId, { en: string; zh: string }> = {
  aries: { en: "Aries", zh: "白羊座" },
  taurus: { en: "Taurus", zh: "金牛座" },
  gemini: { en: "Gemini", zh: "双子座" },
  cancer: { en: "Cancer", zh: "巨蟹座" },
  leo: { en: "Leo", zh: "狮子座" },
  virgo: { en: "Virgo", zh: "处女座" },
  libra: { en: "Libra", zh: "天秤座" },
  scorpio: { en: "Scorpio", zh: "天蝎座" },
  sagittarius: { en: "Sagittarius", zh: "射手座" },
  capricorn: { en: "Capricorn", zh: "摩羯座" },
  aquarius: { en: "Aquarius", zh: "水瓶座" },
  pisces: { en: "Pisces", zh: "双鱼座" },
};

function truncate(text: string): string {
  return text.length <= MAX_BODY ? text : `${text.slice(0, MAX_BODY - 1).trimEnd()}…`;
}

function buildPayload(
  record: { locale: "en" | "zh"; sign: string | null },
  dateStr: string,
  dailySky: ReturnType<typeof computeDailySky>
) {
  const locale: Locale = record.locale;
  const sign = (record.sign ?? "libra") as ZodiacSignId;
  const forecast = computeSignForecast(dailySky, sign);
  const signLabel = SIGN_NAMES[sign][locale];
  const title = locale === "zh" ? `${dateStr} · ${signLabel}今日运势` : `${signLabel} · ${dateStr}`;
  const body = truncate(forecast.reading.event[locale] || forecast.reading.anchor[locale]);
  return {
    title,
    body,
    url: `/${locale}/horoscope/${sign}?utm_source=push&utm_medium=daily`,
  };
}

/** Vercel Cron hits this hourly; sends the day's horoscope at each subscriber's local 8am. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = request.headers.get("authorization");
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
  }
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey) {
    return NextResponse.json({ error: "push_not_configured" }, { status: 503 });
  }
  setVapidDetails("mailto:hello@vorunea.com", publicKey, privateKey);

  const subscriptions = await allSubscriptions();
  const now = new Date();
  const due = subscriptions.filter(
    (rec) => localHourOf(rec, now.getUTCHours(), now.getUTCMinutes()) === SEND_HOUR
  );
  if (due.length === 0) {
    return NextResponse.json({ ok: true, due: 0, sent: 0, removed: 0 });
  }

  const date = utcToday();
  const sky = computeDailySky(date);
  let sent = 0;
  let removed = 0;

  for (const record of due) {
    try {
      await sendNotification({ endpoint: record.endpoint, keys: record.keys }, JSON.stringify(buildPayload(record, date, sky)));
      sent += 1;
    } catch (error) {
      const statusCode = (error as { statusCode?: number }).statusCode;
      if (statusCode === 404 || statusCode === 410) {
        await removeSubscription(record.endpoint);
        removed += 1;
      }
    }
  }

  return NextResponse.json({ ok: true, due: due.length, sent, removed });
}
