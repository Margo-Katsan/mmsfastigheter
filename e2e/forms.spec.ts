import { test, expect } from "@playwright/test";

test.describe("Contact form", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/kontakt");
  });

  test("validates required fields", async ({ page }) => {
    const name = page.locator('input[name="name"]');
    const email = page.locator('input[name="email"]');
    const message = page.locator('textarea[name="message"]');

    await expect(name).toHaveAttribute("required", "");
    await expect(email).toHaveAttribute("required", "");
    await expect(message).toHaveAttribute("required", "");

    await expect(name).toBeEmpty();
    await expect(email).toBeEmpty();
    await expect(message).toBeEmpty();

    expect(
      await name.evaluate(
        (element: HTMLInputElement) =>
          element.validity.valueMissing
      )
    ).toBe(true);
  });

  test("validates the email address", async ({ page }) => {
    const email = page.locator('input[name="email"]');

    await email.fill("invalid-email");

    expect(
      await email.evaluate(
        (element: HTMLInputElement) =>
          element.validity.typeMismatch
      )
    ).toBe(true);

    await email.fill("test@example.com");

    expect(
      await email.evaluate(
        (element: HTMLInputElement) =>
          element.validity.valid
      )
    ).toBe(true);
  });

  test("fills contact details and accepts the privacy policy", async ({
    page,
  }) => {
    await page
      .locator('input[name="name"]')
      .fill("Test User");

    await page
      .locator('input[name="email"]')
      .fill("test@example.com");

    await page
      .locator('textarea[name="message"]')
      .fill("Detta är ett automatiserat testmeddelande.");

    const privacy = page.locator("#contact-privacy");

    await expect(privacy).not.toBeChecked();

    await privacy.check();

    await expect(privacy).toBeChecked();
  });
});

test.describe("Fault report form", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/felanmalan");
  });

  test("fills the fault report details", async ({
    page,
  }) => {
    await page
      .locator('input[name="name"]')
      .fill("Test User");

    await page
      .locator('input[name="email"]')
      .fill("test@example.com");

    await page
      .locator('input[name="phone"]')
      .fill("0701234567");

    await page
      .locator('input[name="address"]')
      .fill("Testgatan 1");

    await page
      .getByRole("combobox", {
        name: "Typ av fel",
      })
      .click();

    await page
      .getByRole("option", {
        name: "Värme och ventilation",
        exact: true,
      })
      .click();

    await expect(
      page.locator('input[type="hidden"][name="category"]')
    ).toHaveValue("heating");

    await page
      .locator('input[name="subject"]')
      .fill("Problem med värmen");

    await page
      .locator('textarea[name="description"]')
      .fill("Detta är en automatiserad testanmälan.");

    const privacy = page.locator("#fault-privacy");

    await privacy.check();

    await expect(privacy).toBeChecked();
  });

  test("adds and removes an image attachment", async ({
    page,
  }) => {
    const input = page.locator(
      'input[type="file"][name="images"]'
    );

    await input.setInputFiles({
      name: "test-image.png",
      mimeType: "image/png",
      buffer: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR1sAAAAASUVORK5CYII=",
        "base64"
      ),
    });

    await expect(
      page.getByRole("img", {
        name: "test-image.png",
      })
    ).toBeVisible();

    await expect(
      page.getByText("1 / 3 bilder", {
        exact: true,
      })
    ).toBeVisible();

    await page
      .getByRole("button", {
        name: "Ta bort test-image.png",
      })
      .click();

    await expect(
      page.getByRole("img", {
        name: "test-image.png",
      })
    ).toBeHidden();

    await expect(
      page.getByText("0 / 3 bilder", {
        exact: true,
      })
    ).toBeVisible();
  });

  test("rejects unsupported file types", async ({
    page,
  }) => {
    await page
      .locator('input[type="file"][name="images"]')
      .setInputFiles({
        name: "test.txt",
        mimeType: "text/plain",
        buffer: Buffer.from("Test file"),
      });

    await expect(
      page.getByText("Endast JPG, PNG och WEBP tillåts.")
    ).toBeVisible();

    await expect(
      page.getByText("0 / 3 bilder", {
        exact: true,
      })
    ).toBeVisible();
  });

  test("rejects images exceeding 1 MB", async ({
    page,
  }) => {
    await page
      .locator('input[type="file"][name="images"]')
      .setInputFiles({
        name: "large-image.png",
        mimeType: "image/png",
        buffer: Buffer.alloc(1024 * 1024 + 1),
      });

    await expect(
      page.getByText("Varje bild får vara högst 1 MB.")
    ).toBeVisible();

    await expect(
      page.getByText("0 / 3 bilder", {
        exact: true,
      })
    ).toBeVisible();
  });
});