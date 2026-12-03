"use client";

import { useActionState, useState } from "react";

import Link from "next/link";

import {
  Save,
  LoaderCircle,
  ImageIcon,
} from "lucide-react";

import {
  createProperty,
  updateProperty,
} from "@/actions/properties";

import { createSlug } from "@/lib/validations/property";

import { Button, buttonStyles } from "@/components/ui/Button";
import { PropertyImage } from "@/components/ui/PropertyImage";

import {
  propertyTypeOptions,
  propertyStatusOptions,
  publicationStatusOptions,
  propertyImageOptions,
} from "@/data/admin-property-options";

import type {
  AdminProperty,
  PropertyFormValues,
} from "@/types/admin-property";

const inputClassName =
  "h-11 w-full rounded-button border border-border bg-surface px-4 text-sm text-foreground";

const textareaClassName =
  "w-full rounded-button border border-border bg-surface px-4 py-3 text-sm leading-relaxed text-foreground";

function Field({
  label,
  name,
  error,
  children,
}: {
  label: string;
  name: string;
  error?: string[];
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-medium text-foreground"
      >
        {label}
      </label>

      {children}

      {error?.[0] && (
        <p
          id={`${name}-error`}
          role="alert"
          className="mt-2 text-xs text-red-600"
        >
          {error[0]}
        </p>
      )}
    </div>
  );
}

export function PropertyForm({
  property,
}: {
  property?: AdminProperty;
}) {
  const isEditing = Boolean(property);

  const action = property
    ? updateProperty.bind(null, property.id)
    : createProperty;

  const [state, formAction, pending] =
    useActionState(action, {});

  const [values, setValues] =
    useState<PropertyFormValues>({
      title: property?.title ?? "",
      slug: property?.slug ?? "",
      location: property?.location ?? "",

      type: property?.type ?? "COMMERCIAL",

      status: property?.status ?? "FOR_RENT",

      publicationStatus:
        property?.publicationStatus ?? "DRAFT",

      description: property?.description ?? "",
      contactText: property?.contactText ?? "",
      ctaLabel: property?.ctaLabel ?? "",

      area: property?.area?.toString() ?? "",

      apartments:
        property?.apartments?.toString() ?? "",

      featured: property?.featured ?? false,

      sortOrder:
        property?.sortOrder?.toString() ?? "0",

      image: property?.image ?? "",
    });

  function changeValue<
    K extends keyof PropertyFormValues,
  >(
    key: K,
    value: PropertyFormValues[K]
  ) {
    setValues((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  const automaticSlug = createSlug(
    `${values.title}-${values.location}`
  );

  const errors = state.errors;

  return (
    <form action={formAction}>
      <fieldset
        disabled={pending}
        className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]"
      >
        {/* Left column */}
        <div className="min-w-0 space-y-6">
          <section className="space-y-5 rounded-card border border-border bg-surface p-6 shadow-card">
            <h2 className="font-display text-2xl">
              Grunduppgifter
            </h2>

            <Field
              name="title"
              label="Fastighetens namn"
              error={errors?.title}
            >
              <input
                id="title"
                name="title"
                value={values.title}
                onChange={(event) =>
                  changeValue("title", event.target.value)
                }
                className={inputClassName}
                maxLength={150}
                required
              />
            </Field>

            <Field
              name="slug"
              label="Webbadress (slug)"
              error={errors?.slug}
            >
              <input
                id="slug"
                name="slug"
                value={values.slug}
                placeholder={automaticSlug}
                onChange={(event) =>
                  changeValue("slug", event.target.value)
                }
                className={inputClassName}
              />

              <p className="mt-2 break-all text-xs text-muted">
                /fastigheter/{values.slug || automaticSlug}
              </p>

              {isEditing && (
                <p className="mt-2 text-xs text-amber-700">
                  Ändring av webbadressen kan påverka
                  befintliga länkar till fastigheten.
                </p>
              )}
            </Field>

            <Field
              name="location"
              label="Ort"
              error={errors?.location}
            >
              <input
                id="location"
                name="location"
                value={values.location}
                onChange={(event) =>
                  changeValue("location", event.target.value)
                }
                className={inputClassName}
                placeholder="Landskrona"
                required
              />
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                name="type"
                label="Fastighetstyp"
                error={errors?.type}
              >
                <select
                  id="type"
                  name="type"
                  value={values.type}
                  onChange={(event) =>
                    changeValue("type", event.target.value)
                  }
                  className={inputClassName}
                >
                  {propertyTypeOptions.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                name="status"
                label="Fastighetsstatus"
                error={errors?.status}
              >
                <select
                  id="status"
                  name="status"
                  value={values.status}
                  onChange={(event) =>
                    changeValue("status", event.target.value)
                  }
                  className={inputClassName}
                >
                  {propertyStatusOptions.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                name="area"
                label="Yta (m²)"
                error={errors?.area}
              >
                <input
                  id="area"
                  name="area"
                  type="number"
                  min={1}
                  step={1}
                  value={values.area}
                  onChange={(event) =>
                    changeValue("area", event.target.value)
                  }
                  className={inputClassName}
                />
              </Field>

              <Field
                name="apartments"
                label="Antal lägenheter"
                error={errors?.apartments}
              >
                <input
                  id="apartments"
                  name="apartments"
                  type="number"
                  min={1}
                  step={1}
                  value={values.apartments}
                  onChange={(event) =>
                    changeValue("apartments", event.target.value)
                  }
                  className={inputClassName}
                />
              </Field>
            </div>
          </section>

          <section className="space-y-5 rounded-card border border-border bg-surface p-6 shadow-card">
            <h2 className="font-display text-2xl">
              Beskrivning
            </h2>

            <Field
              name="description"
              label="Fastighetsbeskrivning"
              error={errors?.description}
            >
              <textarea
                id="description"
                name="description"
                rows={8}
                value={values.description}
                onChange={(event) =>
                  changeValue("description", event.target.value)
                }
                className={textareaClassName}
                maxLength={10000}
                required
              />
            </Field>

            <Field
              name="contactText"
              label="Kontaktinformation"
              error={errors?.contactText}
            >
              <textarea
                id="contactText"
                name="contactText"
                rows={3}
                value={values.contactText}
                onChange={(event) =>
                  changeValue("contactText", event.target.value)
                }
                className={textareaClassName}
                maxLength={1000}
              />
            </Field>

            <Field
              name="ctaLabel"
              label="Knapptext"
              error={errors?.ctaLabel}
            >
              <input
                id="ctaLabel"
                name="ctaLabel"
                value={values.ctaLabel}
                onChange={(event) =>
                  changeValue("ctaLabel", event.target.value)
                }
                className={inputClassName}
                placeholder="Läs mer"
                maxLength={100}
              />
            </Field>
          </section>
        </div>

        {/* Right column */}
        <div className="min-w-0 space-y-6">
          <section className="space-y-5 rounded-card border border-border bg-surface p-6 shadow-card">
            <h2 className="font-display text-2xl">
              Publicering
            </h2>

            <Field
              name="publicationStatus"
              label="Publiceringsstatus"
              error={errors?.publicationStatus}
            >
              <select
                id="publicationStatus"
                name="publicationStatus"
                value={values.publicationStatus}
                onChange={(event) =>
                  changeValue(
                    "publicationStatus",
                    event.target.value
                  )
                }
                className={inputClassName}
              >
                {publicationStatusOptions.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>

            <label className="flex items-start gap-3 rounded-button bg-background p-4">
              <input
                type="checkbox"
                name="featured"
                checked={values.featured}
                onChange={(event) =>
                  changeValue("featured", event.target.checked)
                }
                className="mt-1 size-4 accent-primary"
              />

              <span>
                <span className="block text-sm font-medium">
                  Visa på startsidan
                </span>

                <span className="mt-1 block text-xs text-muted">
                  Markera fastigheten som utvald.
                </span>
              </span>
            </label>

            <Field
              name="sortOrder"
              label="Sorteringsordning"
              error={errors?.sortOrder}
            >
              <input
                id="sortOrder"
                name="sortOrder"
                type="number"
                min={0}
                max={10000}
                value={values.sortOrder}
                onChange={(event) =>
                  changeValue("sortOrder", event.target.value)
                }
                className={inputClassName}
              />

              <p className="mt-2 text-xs text-muted">
                Lägre värde visas först.
              </p>
            </Field>
          </section>

          <section className="space-y-5 rounded-card border border-border bg-surface p-6 shadow-card">
            <h2 className="font-display text-2xl">
              Huvudbild
            </h2>

            <div className="relative aspect-[4/3] overflow-hidden rounded-button border border-border bg-background">
              {values.image ? (
                <PropertyImage
                  src={values.image}
                  alt={values.title || "Fastighetsbild"}
                  sizes="400px"
                  contain
                />
              ) : (
                <div className="flex size-full flex-col items-center justify-center gap-3 text-muted">
                  <ImageIcon
                    size={36}
                    strokeWidth={1.3}
                  />

                  <span className="text-sm">
                    Ingen bild vald
                  </span>
                </div>
              )}
            </div>

            <Field
              name="image"
              label="Välj bild"
              error={errors?.image}
            >
              <select
                id="image"
                name="image"
                value={values.image}
                onChange={(event) =>
                  changeValue("image", event.target.value)
                }
                className={inputClassName}
              >
                {propertyImageOptions.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>

            <p className="text-xs leading-relaxed text-muted">
              Uppladdning av nya bilder kommer i
              mediebiblioteket.
            </p>
          </section>

          {state.error && (
            <p
              role="alert"
              className="rounded-button bg-red-50 p-4 text-sm text-red-700"
            >
              {state.error}
            </p>
          )}

          <div className="space-y-3">
            <Button
              type="submit"
              size="lg"
              disabled={pending}
              className="w-full"
            >
              {pending ? (
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
              ) : (
                <Save size={18} />
              )}

              {pending
                ? "Sparar..."
                : isEditing
                  ? "Spara ändringar"
                  : "Skapa fastighet"}
            </Button>

            <Link
              href="/admin/fastigheter"
              className={buttonStyles({
                variant: "outline",
                size: "lg",
                className: "w-full",
              })}
            >
              Avbryt
            </Link>
          </div>
        </div>
      </fieldset>
    </form>
  );
}