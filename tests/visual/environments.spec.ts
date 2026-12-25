import { expect, test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";

/**
 * The two rendered worlds (space and the ocean) at seven screen widths, by day and by night: the right plate loads, the Dynamic Island stays
 * centred at the top, nothing overflows sideways, and the console stays clean. Screenshots go to
 * visual-shots/ (or SHOTS_DIR) so they can be looked at, not just counted; a reduced set is kept in
 * docs/audit/screenshots.
 */
const WIDTHS = [320, 360, 390, 768, 1024, 1440, 1920];
const WORLDS = ["space", "ocean"] as const;
const SHOTS = process.env.SHOTS_DIR ?? "visual-shots"; // outside test-results, which Playwright empties on every run
// A learner who has finished setup, in the saved-state shape the app reads (see src/lib/store).
const learner = {
  v: 1,
  profile: {
    name: "Amira",
    look: { style: 1, skin: 2, hair: 0, shirt: 1 },
    nativeLanguage: "Arabic",
    country: "Egypt",
    ageGroup: "25–34",
    level: "zero",
    goals: ["work"],
    dailyMinutes: 10,
    joined: "2026-12-01",
  },
  xp: 0,
  quills: 0,
  streak: 0,
  longestStreak: 0,
  lastActive: null,
  freezes: 0,
  days: {},
  lessons: {},
  history: [],
  words: [],
  mistakes: [],
  claimed: [],
  perfect: 0,
  sound: false,
};

async function prime(page: Page, world: string, light: string) {
  await page.addInitScript(
    ([w, l, s]) => {
      localStorage.setItem("wisdawn-world", w);
      localStorage.setItem("wisdawn-light", l);
      localStorage.setItem("wisdawn-epoch", "launch-2026-12-25");
      localStorage.setItem("wisdawn-learner", s);
      localStorage.setItem("wisdawn-quality", "efficient");
    },
    [world, light, JSON.stringify(learner)],
  );
}

mkdirSync(SHOTS, { recursive: true });

for (const world of WORLDS) {
  for (const light of ["morning", "night"]) {
    test(`${world} at ${light}`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on(
        "console",
        (m) =>
          m.type() === "error" &&
          !/Failed to load resource|accounts\.google/.test(m.text()) &&
          errors.push(m.text()),
      );
      await prime(page, world, light);
      for (const w of WIDTHS) {
        await page.setViewportSize({ width: w, height: w < 768 ? 844 : 900 });
        await page.goto("/settings", { waitUntil: "networkidle" });
        // the course's own world may be painted first and fade out as the pinned one comes in
        await expect(page.locator(".env-stage")).toHaveCount(1, { timeout: 10_000 });
        const stage = page.locator(".env-stage");
        await expect(stage).toHaveAttribute("data-env", world);
        // the plate image actually decoded
        await expect
          .poll(async () =>
            stage
              .locator("img")
              .first()
              .evaluate(
                (i: HTMLImageElement) => i.complete && i.naturalWidth > 0,
              ),
          )
          .toBe(true);
        // a pinned world fades in after hydration; wait until it is fully shown
        await expect.poll(async () => page.locator(".section-world").first().evaluate((e) => getComputedStyle(e).opacity), { timeout: 15_000 }).toBe("1");
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, `no sideways scroll at ${w}px`).toBeLessThanOrEqual(1);
        const island = await page.locator(".island").first().boundingBox();
        if (island)
          expect(
            Math.abs(island.x + island.width / 2 - w / 2),
            "island centred",
          ).toBeLessThan(6);
        // let pending style changes (the page turning to dark glass in dark worlds) reach the screen
        await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
        await page.waitForTimeout(600);
        if (light === "morning" || w === 390 || w === 1440)
          await page.screenshot({
            path: `${SHOTS}/${world}-${light}-${w}.jpg`,
            type: "jpeg",
            quality: 72,
          });
      }
      expect(errors).toEqual([]);
    });
  }
}

test("worlds change light without reloading", async ({ page }) => {
  await prime(page, "ocean", "morning");
  await page.goto("/settings", { waitUntil: "networkidle" });
  const marker = await page.evaluate(
    () => ((window as unknown as { __mark: number }).__mark = Math.random()),
  );
  await expect(page.locator(".env-stage")).toHaveCount(1, { timeout: 10_000 });
  await expect(page.locator(".env-stage")).toHaveAttribute("data-light", "morning");
  await page.evaluate(() => {
    localStorage.setItem("wisdawn-light", "night");
    window.dispatchEvent(new Event("wisdawn:light"));
  });
  await expect(page.locator(".env-stage")).toHaveAttribute("data-light", "night");
  expect(
    await page.evaluate(() => (window as unknown as { __mark: number }).__mark),
  ).toBe(marker);
});

test("space world has a text version when there is no WebGL", async ({
  browser,
}) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await prime(page, "auto", "auto");
  await page.addInitScript(() => {
    // Simulate a device without WebGL: every WebGL context request fails, 2D canvases still work.
    const proto = HTMLCanvasElement.prototype as unknown as {
      getContext: (type: string, ...rest: unknown[]) => unknown;
    };
    const orig = proto.getContext;
    proto.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...rest: unknown[]
    ) {
      return /webgl/i.test(type) ? null : orig.call(this, type, ...rest);
    };
  });
  await page.goto("/explore/space", { waitUntil: "networkidle" });
  await expect(page.getByText(/This device can.t show 3D/)).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Saturn/ }).first(),
  ).toBeVisible();
  await ctx.close();
});

test("the study desk has its snowy outdoor scene", async ({ page }) => {
  await prime(page, "auto", "auto");
  await page.goto("/desk", { waitUntil: "networkidle" });
  await expect(page.locator(".section-world .desk-snow").first()).toBeAttached();
});

test("the Arabian desert has dunes, not water", async ({ page }) => {
  await prime(page, "auto", "auto");
  await page.addInitScript(() => localStorage.setItem("wisdawn-scene-english", "arabia"));
  await page.goto("/home", { waitUntil: "networkidle" });
  await expect(page.locator(".world .desert-sands")).toHaveCount(1);
  await expect(page.locator(".world .water")).toHaveCount(0);
});

test("courses show their country's painted places", async ({ page }) => {
  await prime(page, "auto", "auto");
  await page.goto("/home", { waitUntil: "networkidle" });
  await expect(page.locator("html")).toHaveAttribute("data-section", "city");
  await expect(page.locator(".section-world")).toHaveCount(0);
});
