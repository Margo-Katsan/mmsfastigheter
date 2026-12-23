import {
  test,
  expect,
  type Page,
  type Locator,
} from "@playwright/test";

async function selectOption(
  page: Page,
  form: Locator,
  field: string,
  option: string
) {
  await form
    .getByRole("combobox", {
      name: field,
      exact: true,
    })
    .click();

  await page
    .getByRole("option", {
      name: option,
      exact: true,
    })
    .click();
}

test.describe("Property search and filters", () => {
  test("searches properties from the homepage", async ({
    page,
  }) => {
    await page.goto("/");

    const form = page.getByRole("form", {
      name: "Sök fastigheter",
    });

    await selectOption(
      page,
      form,
      "Fastighetstyp",
      "Kommersiell fastighet"
    );

    await form
      .getByRole("button", {
        name: "Sök objekt",
      })
      .click();

    await expect(page).toHaveURL(
      (url) =>
        url.pathname === "/fastigheter" &&
        url.searchParams.get("type") === "commercial"
    );

    const catalogForm = page.getByRole("form", {
      name: "Filtrera fastigheter",
    });

    await expect(
      catalogForm.getByRole("combobox", {
        name: "Fastighetstyp",
      })
    ).toHaveText("Kommersiell fastighet");
  });

  test("filters properties by location", async ({
    page,
  }) => {
    await page.goto("/fastigheter");

    const form = page.getByRole("form", {
      name: "Filtrera fastigheter",
    });

    const location = form.getByRole("combobox", {
      name: "Område",
      exact: true,
    });

    await location.click();

    const options = page.getByRole("option");

    // Select the first available location.
    // The first option is "Alla områden".
    const firstLocation = options.nth(1);

    await expect(firstLocation).toBeVisible();

    const locationLabel =
      (await firstLocation.innerText()).trim();

    await firstLocation.click();

    const locationValue = await form
      .locator('input[type="hidden"][name="location"]')
      .inputValue();

    expect(locationValue).not.toBe("");

    await form
      .getByRole("button", {
        name: "Sök fastigheter",
      })
      .click();

    await expect(page).toHaveURL(
      (url) =>
        url.pathname === "/fastigheter" &&
        url.searchParams.get("location") === locationValue
    );

    await expect(
      page
        .getByRole("form", {
          name: "Filtrera fastigheter",
        })
        .getByRole("combobox", {
          name: "Område",
          exact: true,
        })
    ).toHaveText(locationLabel);
  });

  test("applies multiple property filters", async ({
    page,
  }) => {
    await page.goto("/fastigheter");

    const form = page.getByRole("form", {
      name: "Filtrera fastigheter",
    });

    await selectOption(
      page,
      form,
      "Fastighetstyp",
      "Kommersiell fastighet"
    );

    await selectOption(
      page,
      form,
      "Yta (m²)",
      "Under 500 m²"
    );

    await selectOption(
      page,
      form,
      "Sortera",
      "Yta – störst först"
    );

    await form
      .getByRole("button", {
        name: "Sök fastigheter",
      })
      .click();

    await expect(page).toHaveURL(
      (url) =>
        url.pathname === "/fastigheter" &&
        url.searchParams.get("type") === "commercial" &&
        url.searchParams.get("area") === "0-500" &&
        url.searchParams.get("sort") === "area-desc"
    );
  });

  test("clears all property filters", async ({
    page,
  }) => {
    await page.goto(
      "/fastigheter?type=commercial&area=0-500&status=sale&sort=area-desc"
    );

    const form = page.getByRole("form", {
      name: "Filtrera fastigheter",
    });

    await form
      .getByRole("link", {
        name: "Rensa filter",
      })
      .click();

    await expect(page).toHaveURL(
      (url) =>
        url.pathname === "/fastigheter" &&
        url.search === ""
    );

    await expect(
      form.getByRole("combobox", {
        name: "Fastighetstyp",
      })
    ).toHaveText("Alla typer");

    await expect(
      form.getByRole("combobox", {
        name: "Område",
      })
    ).toHaveText("Alla områden");

    await expect(
      form.getByRole("combobox", {
        name: "Status",
      })
    ).toHaveText("Alla objekt");

    await expect(
      form.getByRole("combobox", {
        name: "Sortera",
      })
    ).toHaveText("Standard");
  });
});