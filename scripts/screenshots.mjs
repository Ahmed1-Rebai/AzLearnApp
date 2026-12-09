// Screenshots of the web build at phone size, in English and Arabic, against a stubbed platform: no request leaves
// the browser. Usage (in the Playwright image): node scripts/screenshots.mjs <web-export-dir> <out-dir>
import { chromium } from "@playwright/test";
import { createReadStream, existsSync, mkdirSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join } from "node:path";

const [root = ".cache/web", out = "docs/screenshots"] = process.argv.slice(2);
mkdirSync(out, { recursive: true });

const types = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".ttf": "font/ttf",
  ".png": "image/png",
  ".json": "application/json",
  ".ico": "image/x-icon",
};
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let file = join(root, path);
  if (!existsSync(file) || statSync(file).isDirectory()) file = join(root, "index.html");
  res.writeHead(200, { "Content-Type": types[extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
}).listen(8081);

const riyada = {
  id: "3f0c6a64-1d43-4c3e-9a51-6f3f4f1a2b10",
  slug: "riyada",
  host: "riyada.example.test",
  name: { ar: "أكاديمية الريادة للتدريب", en: "Riyada Training Academy" },
  defaultLocale: "ar",
  logoUrl: null,
  brandColor: "#7A3E9D",
};
const noor = {
  id: "8b6e2d0a-5c1f-4e8a-b3d2-1a9c7e5f4d21",
  slug: "noor-institute",
  host: "noor.example.test",
  name: { ar: "معهد النور للتطوير المهني", en: "Al Noor Professional Institute" },
  defaultLocale: "ar",
  logoUrl: null,
  brandColor: null,
};
const now = new Date().toISOString();
const course = (id, en, ar, lessons, done) => ({
  id,
  title: { en, ar },
  summary: { en: "", ar: "" },
  moduleCount: 3,
  lessonCount: lessons,
  firstLessonId: null,
  progress:
    done === null
      ? null
      : {
          completedLessons: done,
          totalLessons: lessons,
          lessonPercent: Math.round((done / lessons) * 100),
          attendanceRecorded: 0,
          attendancePresent: 0,
          attendancePercent: 0,
          assessmentsPassed: 0,
          totalAssessments: 0,
          minLessonPercent: 0,
          minAttendancePercent: 0,
        },
});

const answers = [
  [/\/api\/v1\/platform\/public\/centers\?/, () => [riyada, noor]],
  [/\/api\/v1\/platform\/public\/centers\/riyada$/, () => riyada],
  [
    /\/api\/v1\/auth\/device\/login$/,
    () => ({
      token: "azl_dev_stub",
      sessionId: "6d1f0f3e-7c55-4a5e-9f43-0d7a1b2c3e4f",
      expiresAt: now,
      idleDays: 14,
    }),
  ],
  [
    /\/api\/v1\/auth\/me$/,
    () => ({
      id: "0b5d2a7c-1e3f-4a6b-8c9d-2e4f6a8b0c1d",
      email: "sara@example.com",
      roles: ["trainee"],
      heldRoles: ["trainee"],
      mfaEnabled: false,
      permissions: [],
      fullName: "Sara Al-Harbi",
    }),
  ],
  [
    /\/api\/v1\/learn\/courses$/,
    () => [
      course("c1", "Project management fundamentals", "أساسيات إدارة المشاريع", 12, 7),
      course("c2", "Customer service excellence", "التميّز في خدمة العملاء", 8, null),
    ],
  ],
  [/\/api\/v1\/notifications/, () => ({ items: [], unread: 0, nextCursor: null })],
];

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS",
};

const browser = await chromium.launch();
for (const locale of ["en", "ar"]) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    locale: locale === "ar" ? "ar-SA" : "en-GB",
    isMobile: true,
    hasTouch: true,
  });
  await context.route(
    (url) => url.hostname !== "localhost",
    async (route) => {
      const request = route.request();
      if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
      const hit = answers.find(([pattern]) => pattern.test(request.url()));
      if (!hit)
        return route.fulfill({
          status: 404,
          headers: cors,
          contentType: "application/problem+json",
          body: JSON.stringify({ status: 404, code: "tenant.not_found" }),
        });
      return route.fulfill({
        status: 200,
        headers: cors,
        contentType: "application/json",
        body: JSON.stringify(hit[1]()),
      });
    },
  );
  const page = await context.newPage();
  const t = (en, ar) => (locale === "ar" ? ar : en);
  const shot = async (name) => {
    await page.waitForTimeout(400);
    await page.screenshot({ path: join(out, `${name}-${locale}.png`) });
  };

  await page.goto("http://localhost:8081/");
  await page
    .getByText(t("Your training center, on your phone", "مركزك التدريبي على هاتفك"))
    .waitFor();
  await shot("welcome");

  await page.getByRole("button", { name: t("Find your center", "ابحث عن مركزك") }).click();
  await page.getByLabel(t("Center name", "اسم المركز")).fill(t("riyada", "الريادة"));
  await page.getByText(riyada.name[locale]).waitFor();
  await shot("find-center");

  await page.getByText(riyada.name[locale]).click();
  await page
    .getByLabel(t("Email address", "البريد الإلكتروني"), { exact: true })
    .fill("sara@example.com");
  await page
    .getByLabel(t("Password", "كلمة المرور"), { exact: true })
    .fill("correct horse battery");
  await shot("sign-in");

  await page
    .getByRole("button", { name: t("Sign in", "تسجيل الدخول") })
    .first()
    .click();
  await page.getByText(t("My courses", "دوراتي")).waitFor();
  await shot("home");

  await page
    .getByRole("tab", { name: t("Account", "الحساب") })
    .click()
    .catch(() => page.getByText(t("Account", "الحساب")).last().click());
  await page.getByText("sara@example.com", { exact: false }).first().waitFor();
  await shot("account");

  // Offline, the courses come from the cache on the device and the banner says so.
  await context.setOffline(true);
  // NetInfo's web build listens to navigator.connection, which Chromium does not signal when going offline.
  await page.evaluate(() => navigator.connection?.dispatchEvent(new Event("change")));
  await page.getByText(t("Courses", "الدورات")).last().click();
  await page.getByText(t("You are offline", "لا يوجد اتصال")).first().waitFor();
  await shot("offline");
  await context.close();
}
await browser.close();
server.close();
