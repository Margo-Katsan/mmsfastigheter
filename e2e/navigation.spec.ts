import { test, expect } from "@playwright/test";

const pages = [
  {
    name: "Homepage",
    path: "/",
  },
  {
    name: "Properties",
    path: "/fastigheter",
  },
  {
    name: "Projects",
    path: "/projekt",
  },
  {
    name: "About",
    path: "/om-oss",
  },
  {
    name: "Contact",
    path: "/kontakt",
  },
  {
    name: "Fault report",
    path: "/felanmalan",
  },
];

for (const pageInfo of pages) {
  test(`${pageInfo.name} loads successfully`, async ({ page }) => {
    const response = await page.goto(pageInfo.path);

    expect(response?.ok()).toBe(true);

    await expect(
      page.getByRole("heading", {
        level: 1,
      })
    ).toBeVisible();
  });
}