/** Resolve "@/" aliases for deterministic Node strip-types verification scripts. */
import { pathToFileURL } from "node:url";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/")) {
    const rel = join(ROOT, "src", specifier.slice(2));
    try {
      return await nextResolve(pathToFileURL(rel + ".ts").href, context);
    } catch {
      return nextResolve(pathToFileURL(join(rel, "index.ts")).href, context);
    }
  }
  if (specifier.startsWith(".") && !specifier.endsWith(".ts") && !specifier.endsWith(".js")) {
    return nextResolve(specifier + ".ts", context);
  }
  return nextResolve(specifier, context);
}
