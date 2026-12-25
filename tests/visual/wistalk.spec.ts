import { expect, test, type Page } from "@playwright/test";

/**
 * WisTalk can be found and opened everywhere: the phone's bottom bar, the desktop menu, the Friends page and the
 * profile menu, and its page always shows something (the chats, the account step or a clear message), never a
 * blank screen. The avatar in the top bar opens the profile, as before.
 */
const learner = {
  v: 1,
  profile: { name: "Amira", look: { style: 1, skin: 2, hair: 0, shirt: 1 }, nativeLanguage: "Arabic", country: "Egypt", ageGroup: "25–34", level: "zero", goals: ["work"], dailyMinutes: 10, joined: "2026-12-01" },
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

async function prime(page: Page) {
  await page.addInitScript((s) => {
    localStorage.setItem("wisdawn-epoch", "launch-2026-12-25");
    localStorage.setItem("wisdawn-learner", s);
    localStorage.setItem("wisdawn-intro-seen", "1");
    localStorage.setItem("wisdawn-quality", "efficient");
  }, JSON.stringify(learner));
}

test("phone: WisTalk is in the bottom bar and opens", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await prime(page);
  await page.goto("/home");
  const link = page.locator('nav a[href="/wistalk"]').last();
  await expect(link).toBeVisible();
  await link.click();
  await expect(page).toHaveURL(/\/wistalk/);
  await expect(page.getByRole("heading", { name: "WisTalk", level: 1 })).toBeVisible();
  // Something useful below the title: chats, the account step, or a clear message with a way forward.
  await expect(page.locator("main")).toContainText(/WisTalk|Face ID|passkey|connect|Try again|database/i);
});

test("desktop: WisTalk is in the menu, Friends and profile", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await prime(page);
  await page.goto("/home");
  await expect(page.locator('aside a[href="/wistalk"]').first()).toBeVisible();
  await page.goto("/friends");
  await expect(page.getByRole("link", { name: /Open WisTalk/ })).toBeVisible();
  await page.goto("/profile");
  await expect(page.locator('a[href="/wistalk"]').first()).toBeVisible();
  await expect(page.locator('a[href="/avatar"]').first()).toBeVisible();
});

test("the top-bar avatar opens the profile, as before", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 860 });
  await prime(page);
  await page.goto("/home");
  await page.waitForLoadState("networkidle");
  const avatar = page.getByRole("link", { name: "Your profile" });
  await expect(avatar).toBeVisible();
  await expect(avatar).toHaveAttribute("href", "/profile");
  await avatar.click();
  await expect(page).toHaveURL(/\/profile$/, { timeout: 30000 });
});
