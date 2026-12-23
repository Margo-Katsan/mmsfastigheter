import { test, expect } from "@playwright/test";

test.describe("Desktop navigation", () => {
  const links = [
    { label: "Fastigheter", path: "/fastigheter" },
    { label: "Projekt", path: "/projekt" },
    { label: "Om oss", path: "/om-oss" },
    { label: "Kontakt", path: "/kontakt" },
  ];

  for (const { label, path } of links) {
    test(`navigates to ${label}`, async ({ page }) => {
      await page.goto("/");

      const navigation = page.getByRole("navigation", {
        name: "Huvudnavigation",
      });

      await navigation
        .getByRole("link", {
          name: label,
          exact: true,
        })
        .click();

      await expect(page).toHaveURL(
        (url) => url.pathname === path
      );

      await expect(
        navigation.getByRole("link", {
          name: label,
          exact: true,
        })
      ).toHaveAttribute("aria-current", "page");

      await expect(
        page.getByRole("heading", {
          level: 1,
        })
      ).toBeVisible();
    });
  }
});

test.describe("Mobile navigation", () => {
  test.use({
    viewport: {
      width: 390,
      height: 844,
    },
  });

  test("opens and closes the mobile menu", async ({
    page,
  }) => {
    await page.goto("/");

    const navigation = page.getByRole("navigation", {
      name: "Mobilnavigation",
    });

    await expect(navigation).toBeHidden();

    await expect(
      page.getByRole("navigation", {
        name: "Huvudnavigation",
      })
    ).toBeHidden();

    await page
      .getByRole("button", {
        name: "Öppna meny",
      })
      .click();

    await expect(navigation).toBeVisible();

    const closeButton = page.getByRole("button", {
      name: "Stäng meny",
    });

    await expect(closeButton).toHaveAttribute(
      "aria-expanded",
      "true"
    );

    await closeButton.click();

    await expect(navigation).toBeHidden();

    await expect(
      page.getByRole("button", {
        name: "Öppna meny",
      })
    ).toHaveAttribute("aria-expanded", "false");
  });

  test("navigates and closes the mobile menu", async ({
    page,
  }) => {
    await page.goto("/");

    await page
      .getByRole("button", {
        name: "Öppna meny",
      })
      .click();

    const navigation = page.getByRole("navigation", {
      name: "Mobilnavigation",
    });

    await navigation
      .getByRole("link", {
        name: "Fastigheter",
        exact: true,
      })
      .click();

    await expect(page).toHaveURL(
      (url) => url.pathname === "/fastigheter"
    );

    await expect(navigation).toBeHidden();

    await expect(
      page.getByRole("heading", {
        level: 1,
      })
    ).toBeVisible();
  });

  test("closes the mobile menu with Escape", async ({
    page,
  }) => {
    await page.goto("/");

    await page
      .getByRole("button", {
        name: "Öppna meny",
      })
      .click();

    await expect(
      page.getByRole("navigation", {
        name: "Mobilnavigation",
      })
    ).toBeVisible();

    await page.keyboard.press("Escape");

    await expect(
      page.getByRole("navigation", {
        name: "Mobilnavigation",
      })
    ).toBeHidden();

    await expect(
      page.getByRole("button", {
        name: "Öppna meny",
      })
    ).toBeFocused();
  });
});