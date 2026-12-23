import { test, expect } from "@playwright/test";

test.describe("Protected admin routes", () => {
  const protectedRoutes = [
    "/admin",
    "/admin/fastigheter",
    "/admin/fastigheter/ny",
    "/admin/projekt",
    "/admin/projekt/ny",
    "/admin/medarbetare",
    "/admin/medarbetare/ny",
    "/admin/kontakt",
    "/admin/media",
    "/admin/installningar",
    "/admin/sakerhet",
  ];

  for (const route of protectedRoutes) {
    test(`protects ${route}`, async ({ page }) => {
      await page.goto(route);

      await expect(page).toHaveURL(
        (url) => url.pathname === "/admin/login"
      );

      await expect(
        page.locator('input[name="email"]')
      ).toBeVisible();

      await expect(
        page.locator('input[name="password"]')
      ).toBeVisible();

      await expect(
        page.getByRole("navigation", {
          name: "Administrationsmeny",
        })
      ).toBeHidden();
    });
  }
});

test.describe("Admin login form", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/admin/login");
  });

  test("displays required login fields", async ({ page }) => {
    const email = page.locator('input[name="email"]');
    const password = page.locator('input[name="password"]');
    const code = page.locator('input[name="code"]');

    await expect(email).toBeVisible();
    await expect(password).toBeVisible();
    await expect(code).toBeVisible();

    await expect(email).toHaveAttribute("required", "");
    await expect(password).toHaveAttribute("required", "");
    await expect(code).toHaveAttribute("required", "");

    await expect(password).toHaveAttribute(
      "type",
      "password"
    );
  });

  test("toggles password visibility", async ({ page }) => {
    const password = page.locator('input[name="password"]');

    await password.fill("TestPassword123!");

    await page
      .getByRole("button", {
        name: "Visa lösenord",
        exact: true,
      })
      .click();

    await expect(password).toHaveAttribute(
      "type",
      "text"
    );

    await page
      .getByRole("button", {
        name: "Dölj lösenord",
        exact: true,
      })
      .click();

    await expect(password).toHaveAttribute(
      "type",
      "password"
    );
  });

  test("accepts only six numeric digits in the TOTP field", async ({
    page,
  }) => {
    const code = page.locator('input[name="code"]');

    await code.fill("12ab34");

    await expect(code).toHaveValue("1234");

    await code.fill("");

    await code.fill("123456789");

    await expect(code).toHaveValue("123456");
  });

  test("switches between TOTP and recovery code", async ({
    page,
  }) => {
    await page
      .getByRole("button", {
        name: "Återställningskod",
        exact: true,
      })
      .click();

    await expect(
      page.getByRole("button", {
        name: "Återställningskod",
        exact: true,
      })
    ).toHaveAttribute("aria-pressed", "true");

    await expect(
      page.locator('input[name="method"]')
    ).toHaveValue("recovery");

    await page
      .getByRole("button", {
        name: "Autentiseringsapp",
        exact: true,
      })
      .click();

    await expect(
      page.locator('input[name="method"]')
    ).toHaveValue("totp");

    await expect(
      page.locator('input[name="code"]')
    ).toHaveAttribute("pattern", "[0-9]{6}");
  });
});