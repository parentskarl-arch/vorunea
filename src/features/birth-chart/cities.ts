/**
 * Built-in city coordinates for the lean MVP (zero external geocoding API).
 * Timezone is derived from lat/lon via `tz-lookup` on the server.
 */
export interface City {
  id: string;
  en: string;
  zh: string;
  country: string;
  lat: number;
  lon: number;
}

export const CITIES: City[] = [
  // North America
  { id: "new-york", en: "New York", zh: "纽约", country: "US", lat: 40.7128, lon: -74.006 },
  { id: "los-angeles", en: "Los Angeles", zh: "洛杉矶", country: "US", lat: 34.0522, lon: -118.2437 },
  { id: "chicago", en: "Chicago", zh: "芝加哥", country: "US", lat: 41.8781, lon: -87.6298 },
  { id: "houston", en: "Houston", zh: "休斯顿", country: "US", lat: 29.7604, lon: -95.3698 },
  { id: "san-francisco", en: "San Francisco", zh: "旧金山", country: "US", lat: 37.7749, lon: -122.4194 },
  { id: "seattle", en: "Seattle", zh: "西雅图", country: "US", lat: 47.6062, lon: -122.3321 },
  { id: "miami", en: "Miami", zh: "迈阿密", country: "US", lat: 25.7617, lon: -80.1918 },
  { id: "boston", en: "Boston", zh: "波士顿", country: "US", lat: 42.3601, lon: -71.0589 },
  { id: "washington", en: "Washington, D.C.", zh: "华盛顿", country: "US", lat: 38.9072, lon: -77.0369 },
  { id: "toronto", en: "Toronto", zh: "多伦多", country: "CA", lat: 43.6532, lon: -79.3832 },
  { id: "vancouver", en: "Vancouver", zh: "温哥华", country: "CA", lat: 49.2827, lon: -123.1207 },
  { id: "montreal", en: "Montreal", zh: "蒙特利尔", country: "CA", lat: 45.5019, lon: -73.5674 },
  { id: "mexico-city", en: "Mexico City", zh: "墨西哥城", country: "MX", lat: 19.4326, lon: -99.1332 },
  // Europe & Oceania
  { id: "london", en: "London", zh: "伦敦", country: "GB", lat: 51.5072, lon: -0.1276 },
  { id: "manchester", en: "Manchester", zh: "曼彻斯特", country: "GB", lat: 53.4808, lon: -2.2426 },
  { id: "dublin", en: "Dublin", zh: "都柏林", country: "IE", lat: 53.3498, lon: -6.2603 },
  { id: "paris", en: "Paris", zh: "巴黎", country: "FR", lat: 48.8566, lon: 2.3522 },
  { id: "berlin", en: "Berlin", zh: "柏林", country: "DE", lat: 52.52, lon: 13.405 },
  { id: "madrid", en: "Madrid", zh: "马德里", country: "ES", lat: 40.4168, lon: -3.7038 },
  { id: "rome", en: "Rome", zh: "罗马", country: "IT", lat: 41.9028, lon: 12.4964 },
  { id: "amsterdam", en: "Amsterdam", zh: "阿姆斯特丹", country: "NL", lat: 52.3676, lon: 4.9041 },
  { id: "zurich", en: "Zurich", zh: "苏黎世", country: "CH", lat: 47.3769, lon: 8.5417 },
  { id: "sydney", en: "Sydney", zh: "悉尼", country: "AU", lat: -33.8688, lon: 151.2093 },
  { id: "melbourne", en: "Melbourne", zh: "墨尔本", country: "AU", lat: -37.8136, lon: 144.9631 },
  { id: "brisbane", en: "Brisbane", zh: "布里斯班", country: "AU", lat: -27.4698, lon: 153.0251 },
  { id: "auckland", en: "Auckland", zh: "奥克兰", country: "NZ", lat: -36.8485, lon: 174.7633 },
  // Greater China
  { id: "beijing", en: "Beijing", zh: "北京", country: "CN", lat: 39.9042, lon: 116.4074 },
  { id: "shanghai", en: "Shanghai", zh: "上海", country: "CN", lat: 31.2304, lon: 121.4737 },
  { id: "guangzhou", en: "Guangzhou", zh: "广州", country: "CN", lat: 23.1291, lon: 113.2644 },
  { id: "shenzhen", en: "Shenzhen", zh: "深圳", country: "CN", lat: 22.5431, lon: 114.0579 },
  { id: "chengdu", en: "Chengdu", zh: "成都", country: "CN", lat: 30.5728, lon: 104.0668 },
  { id: "hangzhou", en: "Hangzhou", zh: "杭州", country: "CN", lat: 30.2741, lon: 120.1551 },
  { id: "wuhan", en: "Wuhan", zh: "武汉", country: "CN", lat: 30.5928, lon: 114.3055 },
  { id: "xian", en: "Xi'an", zh: "西安", country: "CN", lat: 34.3416, lon: 108.9398 },
  { id: "chongqing", en: "Chongqing", zh: "重庆", country: "CN", lat: 29.563, lon: 106.5516 },
  { id: "nanjing", en: "Nanjing", zh: "南京", country: "CN", lat: 32.0603, lon: 118.7969 },
  { id: "hong-kong", en: "Hong Kong, China", zh: "中国香港", country: "CN", lat: 22.3193, lon: 114.1694 },
  { id: "taipei", en: "Taipei, China", zh: "中国台湾·台北", country: "CN", lat: 25.033, lon: 121.5654 },
  { id: "macao", en: "Macao, China", zh: "中国澳门", country: "CN", lat: 22.1987, lon: 113.5439 },
  // Asia & South America
  { id: "tokyo", en: "Tokyo", zh: "东京", country: "JP", lat: 35.6762, lon: 139.6503 },
  { id: "osaka", en: "Osaka", zh: "大阪", country: "JP", lat: 34.6937, lon: 135.5023 },
  { id: "seoul", en: "Seoul", zh: "首尔", country: "KR", lat: 37.5665, lon: 126.978 },
  { id: "singapore", en: "Singapore", zh: "新加坡", country: "SG", lat: 1.3521, lon: 103.8198 },
  { id: "kuala-lumpur", en: "Kuala Lumpur", zh: "吉隆坡", country: "MY", lat: 3.139, lon: 101.6869 },
  { id: "bangkok", en: "Bangkok", zh: "曼谷", country: "TH", lat: 13.7563, lon: 100.5018 },
  { id: "jakarta", en: "Jakarta", zh: "雅加达", country: "ID", lat: -6.2088, lon: 106.8456 },
  { id: "manila", en: "Manila", zh: "马尼拉", country: "PH", lat: 14.5995, lon: 120.9842 },
  { id: "mumbai", en: "Mumbai", zh: "孟买", country: "IN", lat: 19.076, lon: 72.8777 },
  { id: "dubai", en: "Dubai", zh: "迪拜", country: "AE", lat: 25.2048, lon: 55.2708 },
  { id: "sao-paulo", en: "São Paulo", zh: "圣保罗", country: "BR", lat: -23.5505, lon: -46.6333 },
  { id: "buenos-aires", en: "Buenos Aires", zh: "布宜诺斯艾利斯", country: "AR", lat: -34.6037, lon: -58.3816 },
];

export function findCity(query: string, locale: "en" | "zh"): City | undefined {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  return CITIES.find(
    (city) =>
      (locale === "zh" ? city.zh : city.en).toLowerCase() === q ||
      city.id === q ||
      city.en.toLowerCase() === q
  );
}
