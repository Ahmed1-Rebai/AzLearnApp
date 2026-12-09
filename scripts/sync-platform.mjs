// Copies what the app shares with the platform from an AZ-Learn checkout: the OpenAPI types, the problem codes and
// the web's message namespaces. Usage: AZLEARN_REPO=../AZ-Learn node scripts/sync-platform.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const repo = resolve(process.env.AZLEARN_REPO ?? "../AZ-Learn");
const web = join(repo, "frontend");
const namespaces = ["common", "auth", "account", "notifications", "problems"];

const schema = readFileSync(join(web, "packages/api-client/src/schema.d.ts"), "utf8");
writeFileSync(
  "src/api/schema.d.ts",
  `// Generated from the AZ-Learn OpenAPI document by scripts/sync-platform.mjs. Do not edit.\n${schema}`,
);

const client = readFileSync(join(web, "packages/api-client/src/index.ts"), "utf8");
const list = client.match(/export const API_PROBLEM_CODES = \[([\s\S]*?)\] as const;/);
if (!list) throw new Error("API_PROBLEM_CODES not found in the api-client package.");
const codes = [...list[1].matchAll(/"([a-z0-9_.]+)"/g)].map((m) => m[1]);
writeFileSync(
  "src/api/problem-codes.ts",
  `// Generated from @az-learn/api-client by scripts/sync-platform.mjs. Do not edit.\nexport const API_PROBLEM_CODES = [\n${codes.map((c) => `  "${c}",`).join("\n")}\n] as const;\n\nexport type ApiProblemCode = (typeof API_PROBLEM_CODES)[number];\n`,
);

for (const locale of ["en", "ar"]) {
  const all = JSON.parse(readFileSync(join(web, `apps/web/messages/${locale}.json`), "utf8"));
  const picked = Object.fromEntries(namespaces.map((ns) => [ns, all[ns]]));
  writeFileSync(`src/i18n/web.${locale}.json`, `${JSON.stringify(picked, null, 2)}\n`);
}

console.log(
  `Synced ${codes.length} problem codes and ${namespaces.length} message namespaces from ${repo}.`,
);
