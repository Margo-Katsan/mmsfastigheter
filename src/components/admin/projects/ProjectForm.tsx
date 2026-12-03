"use client";

import { useActionState, useState } from "react";
import Link from "next/link";

import {
  Save,
  LoaderCircle,
  ImageIcon,
} from "lucide-react";

import {
  createProject,
  updateProject,
} from "@/actions/projects";

import { createSlug } from "@/lib/validations/property";

import {
  propertyTypeOptions,
  publicationStatusOptions,
} from "@/data/admin-property-options";

import {
  projectImageOptions,
} from "@/data/admin-project-options";

import {
  Button,
  buttonStyles,
} from "@/components/ui/Button";

import { PropertyImage } from "@/components/ui/PropertyImage";

import type {
  AdminProject,
} from "@/types/admin-project";

const inputClassName =
  "h-11 w-full rounded-button border border-border bg-surface px-4 text-sm text-foreground";

const textareaClassName =
  "w-full rounded-button border border-border bg-surface px-4 py-3 text-sm leading-relaxed text-foreground";

const sectionClassName =
  "space-y-5 rounded-card border border-border bg-surface p-6 shadow-card";

function Field({
  name,
  label,
  error,
  children,
}: {
  name: string;
  label: string;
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
          role="alert"
          className="mt-2 text-xs text-red-600"
        >
          {error[0]}
        </p>
      )}
    </div>
  );
}

export function ProjectForm({
  project,
}: {
  project?: AdminProject;
}) {
  const isEditing = Boolean(project);

  const action = project
    ? updateProject.bind(null, project.id)
    : createProject;

  const [state, formAction, pending] =
    useActionState(action, {});

  const [values, setValues] = useState({
    title: project?.title ?? "",
    slug: project?.slug ?? "",
    location: project?.location ?? "",

    type: String(project?.type ?? "RESIDENTIAL"),

    description: project?.description ?? "",
    contactText: project?.contactText ?? "",
    ctaLabel: project?.ctaLabel ?? "",

    area: project?.area?.toString() ?? "",

    apartments:
      project?.apartments?.toString() ?? "",

    apartmentsApproximate:
      project?.apartmentsApproximate ?? false,

    publicationStatus:
      String(project?.publicationStatus ?? "DRAFT"),

    featured: project?.featured ?? false,

    sortOrder:
      project?.sortOrder?.toString() ?? "0",

    image: project?.image ?? "",
  });

  function changeValue<
    K extends keyof typeof values,
  >(
    key: K,
    value: (typeof values)[K]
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
          <section className={sectionClassName}>
            <h2 className="font-display text-2xl">
              Grunduppgifter
            </h2>

            <Field
              name="title"
              label="Projektets namn"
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
                maxLength={180}
              />

              <p className="mt-2 break-all text-xs text-muted">
                /projekt/{values.slug || automaticSlug}
              </p>

              {isEditing && (
                <p className="mt-2 text-xs text-amber-700">
                  Ändring av webbadressen kan påverka
                  befintliga länkar till projektet.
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
                placeholder="Ystad"
                className={inputClassName}
                required
              />
            </Field>

            <Field
              name="type"
              label="Projekttyp"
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
          </section>

          <section className={sectionClassName}>
            <h2 className="font-display text-2xl">
              Projektuppgifter
            </h2>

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
                label="Planerat antal lägenheter"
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
                    changeValue(
                      "apartments",
                      event.target.value
                    )
                  }
                  className={inputClassName}
                />
              </Field>
            </div>

            <label className="flex items-start gap-3 rounded-button bg-background p-4">
              <input
                type="checkbox"
                name="apartmentsApproximate"
                checked={values.apartmentsApproximate}
                onChange={(event) =>
                  changeValue(
                    "apartmentsApproximate",
                    event.target.checked
                  )
                }
                className="mt-1 size-4 accent-primary"
              />

              <span>
                <span className="block text-sm font-medium">
                  Ungefärligt antal lägenheter
                </span>

                <span className="mt-1 block text-xs text-muted">
                  Visa exempelvis Cirka 80 lägenheter.
                </span>
              </span>
            </label>
          </section>

          <section className={sectionClassName}>
            <h2 className="font-display text-2xl">
              Beskrivning
            </h2>

            <Field
              name="description"
              label="Projektbeskrivning"
              error={errors?.description}
            >
              <textarea
                id="description"
                name="description"
                rows={8}
                value={values.description}
                onChange={(event) =>
                  changeValue(
                    "description",
                    event.target.value
                  )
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
                  changeValue(
                    "contactText",
                    event.target.value
                  )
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
                  changeValue(
                    "ctaLabel",
                    event.target.value
                  )
                }
                placeholder="Läs mer"
                className={inputClassName}
                maxLength={100}
              />
            </Field>
          </section>
        </div>

        {/* Right column */}
        <div className="min-w-0 space-y-6">
          <section className={sectionClassName}>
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
                  changeValue(
                    "featured",
                    event.target.checked
                  )
                }
                className="mt-1 size-4 accent-primary"
              />

              <span>
                <span className="block text-sm font-medium">
                  Visa på startsidan
                </span>

                <span className="mt-1 block text-xs text-muted">
                  Markera projektet som utvalt.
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
                  changeValue(
                    "sortOrder",
                    event.target.value
                  )
                }
                className={inputClassName}
              />

              <p className="mt-2 text-xs text-muted">
                Lägre värde visas först.
              </p>
            </Field>
          </section>

          <section className={sectionClassName}>
            <h2 className="font-display text-2xl">
              Projektbild
            </h2>

            <div className="relative aspect-[4/3] overflow-hidden rounded-button border border-border bg-background">
              {values.image ? (
                <PropertyImage
                  src={values.image}
                  alt={values.title || "Projektbild"}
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
              label="Välj projektbild"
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
                {projectImageOptions.map((option) => (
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
              Ritningar och visualiseringar visas
              utan beskärning.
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
                  : "Skapa projekt"}
            </Button>

            <Link
              href="/admin/projekt"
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