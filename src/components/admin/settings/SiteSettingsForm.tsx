"use client";

import {
  useActionState,
  useState,
} from "react";

import {
  Building2,
  FileText,
  CalendarDays,
  MapPin,
  Ruler,
  Save,
  LoaderCircle,
  CircleCheck,
  Info,
  RotateCcw,
  Users,
  AlertCircle,
} from "lucide-react";

import Link from "next/link";

import { Button } from "@/components/ui/Button";
import { ContactCard } from "@/components/ui/ContactCard";

import {
  updateSiteSettings,
} from "@/actions/site-settings";

import { cn } from "@/lib/utils";

import type {
  SiteSettingsData,
  SiteSettingsFormValues,
  SiteSettingsActionState,
  ProjectContactOption,
} from "@/types/site-settings";

type Props = {
  settings: SiteSettingsData;
  projectContactOptions: ProjectContactOption[];
};

function getInitialValues(
  settings: SiteSettingsData
): SiteSettingsFormValues {
  return {
    established: String(
      settings.established
    ),

    region: settings.region,

    propertyArea: String(
      settings.propertyArea
    ),

    description: settings.description,

    development: settings.development,
    projectContactId: settings.projectContactId ?? "",
  };
}

const inputClassName =
  "h-11 w-full rounded-button border border-border bg-surface px-4 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/10";

const textareaClassName =
  "w-full resize-y rounded-button border border-border bg-surface px-4 py-3 text-sm leading-relaxed outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/10";

export function SiteSettingsForm({
  settings,
  projectContactOptions,
}: Props) {
  const [values, setValues] =
    useState<SiteSettingsFormValues>(
      () => getInitialValues(settings)
    );

  const [state, formAction, pending] =
    useActionState<
      SiteSettingsActionState,
      FormData
    >(
      updateSiteSettings,
      {}
    );

  function changeValue(
    field: keyof SiteSettingsFormValues,
    value: string
  ) {
    setValues((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function resetForm() {
    setValues(getInitialValues(settings));
  }

  const errors = state.errors;
  const selectedContact = projectContactOptions.find(
    (member) => member.id === values.projectContactId
  );
  const invalidContact = Boolean(values.projectContactId && !selectedContact?.isActive);

  const areaNumber = Number(
    values.propertyArea
  );

  const formattedArea =
    values.propertyArea.trim() !== "" &&
    Number.isFinite(areaNumber) &&
    areaNumber >= 0
      ? `${new Intl.NumberFormat(
          "sv-SE"
        ).format(areaNumber)} m²`
      : "—";

  return (
    <form
      action={formAction}
      className="space-y-8"
    >
      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">

        {/* Main content */}

        <div className="min-w-0 space-y-6">

          {/* Company information */}

          <section className="rounded-card border border-border bg-surface p-6 shadow-card">

            <div className="flex items-start gap-4">

              <div className="flex size-11 shrink-0 items-center justify-center rounded-button bg-primary/10 text-primary">
                <Building2 size={22} />
              </div>

              <div>
                <h2 className="font-display text-2xl">
                  Företagsinformation
                </h2>

                <p className="mt-2 text-sm text-muted">
                  Grundläggande information om
                  företaget.
                </p>
              </div>

            </div>

            <div className="mt-6 space-y-5">

              <div>
                <label
                  htmlFor="companyName"
                  className="mb-2 block text-sm font-medium"
                >
                  Företagsnamn
                </label>

                <input
                  id="companyName"
                  value={settings.companyName}
                  readOnly
                  className={cn(
                    inputClassName,
                    "bg-background text-muted"
                  )}
                />

                <p className="mt-2 text-xs text-muted">
                  Företagsnamnet ändras under{" "}

                  <Link
                    href="/admin/kontakt"
                    className="text-primary underline underline-offset-2"
                  >
                    Kontaktuppgifter
                  </Link>
                  .
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">

                <div>
                  <label
                    htmlFor="established"
                    className="mb-2 block text-sm font-medium"
                  >
                    Grundat
                  </label>

                  <input
                    id="established"
                    name="established"
                    type="number"
                    inputMode="numeric"
                    min={1800}
                    step={1}
                    required
                    value={values.established}
                    disabled={pending}
                    aria-invalid={
                      Boolean(errors?.established)
                    }
                    onChange={(event) =>
                      changeValue(
                        "established",
                        event.target.value
                      )
                    }
                    className={cn(
                      inputClassName,
                      errors?.established &&
                        "border-red-500"
                    )}
                  />

                  {errors?.established?.[0] && (
                    <p
                      role="alert"
                      className="mt-2 text-xs text-red-600"
                    >
                      {errors.established[0]}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="region"
                    className="mb-2 block text-sm font-medium"
                  >
                    Verksamhetsområde
                  </label>

                  <input
                    id="region"
                    name="region"
                    required
                    maxLength={100}
                    value={values.region}
                    disabled={pending}
                    placeholder="Skåne"
                    aria-invalid={
                      Boolean(errors?.region)
                    }
                    onChange={(event) =>
                      changeValue(
                        "region",
                        event.target.value
                      )
                    }
                    className={cn(
                      inputClassName,
                      errors?.region &&
                        "border-red-500"
                    )}
                  />

                  {errors?.region?.[0] && (
                    <p
                      role="alert"
                      className="mt-2 text-xs text-red-600"
                    >
                      {errors.region[0]}
                    </p>
                  )}
                </div>

              </div>

              <div>
                <label
                  htmlFor="propertyArea"
                  className="mb-2 block text-sm font-medium"
                >
                  Total fastighetsyta (m²)
                </label>

                <input
                  id="propertyArea"
                  name="propertyArea"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={100000000}
                  step={1}
                  required
                  value={values.propertyArea}
                  disabled={pending}
                  aria-invalid={
                    Boolean(errors?.propertyArea)
                  }
                  onChange={(event) =>
                    changeValue(
                      "propertyArea",
                      event.target.value
                    )
                  }
                  className={cn(
                    inputClassName,
                    errors?.propertyArea &&
                      "border-red-500"
                  )}
                />

                <p className="mt-2 text-xs text-muted">
                  Företagets totala fastighetsyta
                  i kvadratmeter.
                </p>

                {errors?.propertyArea?.[0] && (
                  <p
                    role="alert"
                    className="mt-2 text-xs text-red-600"
                  >
                    {errors.propertyArea[0]}
                  </p>
                )}
              </div>

            </div>

          </section>

          {/* Project contact */}
          <section className="rounded-card border border-border bg-surface p-6 shadow-card">
            <div className="flex items-start gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-button bg-primary/10 text-primary">
                <Users size={22} aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-2xl">Projektkontakt</h2>
                <p className="mt-2 text-sm text-muted">
                  Välj ansvarig kontaktperson för fastigheter och projekt.
                </p>
              </div>
            </div>
            <div className="mt-6 space-y-4">
              <label htmlFor="projectContactId" className="block text-sm font-medium">
                Ansvarig medarbetare
              </label>
              <select
                id="projectContactId"
                name="projectContactId"
                value={values.projectContactId}
                disabled={pending}
                onChange={(event) => changeValue("projectContactId", event.target.value)}
                aria-invalid={Boolean(errors?.projectContactId) || invalidContact}
                aria-describedby="project-contact-help"
                className={cn(inputClassName, (errors?.projectContactId || invalidContact) && "border-red-500")}
              >
                <option value="">Företagets kontaktuppgifter</option>
                {values.projectContactId && !selectedContact && (
                  <option value={values.projectContactId} disabled>Tidigare kontaktperson (saknas)</option>
                )}
                {projectContactOptions.map((member) => (
                  <option key={member.id} value={member.id} disabled={!member.isActive}>
                    {member.name} – {member.role}{!member.isActive ? " (Inaktiv)" : ""}
                  </option>
                ))}
              </select>
              <p id="project-contact-help" className="text-xs text-muted">
                Endast aktiva medarbetare kan väljas. Om ingen väljs visas företagets kontaktuppgifter.
              </p>
              {invalidContact && (
                <div role="alert" className="flex items-start gap-2 rounded-button border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                  <AlertCircle size={18} className="shrink-0" aria-hidden="true" />
                  <p>Den tidigare kontaktpersonen är inte tillgänglig. Välj en aktiv medarbetare eller företagets kontaktuppgifter innan du sparar.</p>
                </div>
              )}
              {errors?.projectContactId?.[0] && (
                <p role="alert" className="text-xs text-red-600">{errors.projectContactId[0]}</p>
              )}
              <div className="rounded-card border border-border bg-background p-4">
                <p className="mb-4 text-xs font-medium uppercase tracking-wider text-muted">Förhandsvisning</p>
                {selectedContact?.isActive ? (
                  <ContactCard name={selectedContact.name} role={selectedContact.role} phone={selectedContact.phone} phoneHref={selectedContact.phoneHref} email={selectedContact.email} image={selectedContact.imageUrl} />
                ) : (
                  <div className="flex items-center gap-3">
                    <Building2 size={26} className="shrink-0 text-primary" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="break-words font-semibold">{settings.companyName}</p>
                      <p className="text-sm text-muted">Företagets kontaktuppgifter</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Website content */}

          <section className="rounded-card border border-border bg-surface p-6 shadow-card">

            <div className="flex items-start gap-4">

              <div className="flex size-11 shrink-0 items-center justify-center rounded-button bg-primary/10 text-primary">
                <FileText size={22} />
              </div>

              <div>
                <h2 className="font-display text-2xl">
                  Webbplatsens innehåll
                </h2>

                <p className="mt-2 text-sm text-muted">
                  Texter som beskriver företaget
                  och dess verksamhet.
                </p>
              </div>

            </div>

            <div className="mt-6 space-y-6">

              <div>
                <label
                  htmlFor="description"
                  className="mb-2 block text-sm font-medium"
                >
                  Om företaget
                </label>

                <textarea
                  id="description"
                  name="description"
                  rows={9}
                  required
                  minLength={10}
                  maxLength={15000}
                  disabled={pending}
                  value={values.description}
                  aria-invalid={
                    Boolean(errors?.description)
                  }
                  onChange={(event) =>
                    changeValue(
                      "description",
                      event.target.value
                    )
                  }
                  className={cn(
                    textareaClassName,
                    errors?.description &&
                      "border-red-500"
                  )}
                />

                <div className="mt-2 flex justify-between gap-3 text-xs text-muted">

                  <span>
                    Företagets huvudsakliga beskrivning.
                  </span>

                  <span className="shrink-0">
                    {values.description.length}
                    {" / 15000"}
                  </span>

                </div>

                {errors?.description?.[0] && (
                  <p
                    role="alert"
                    className="mt-2 text-xs text-red-600"
                  >
                    {errors.description[0]}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="development"
                  className="mb-2 block text-sm font-medium"
                >
                  Fastighetsutveckling
                </label>

                <textarea
                  id="development"
                  name="development"
                  rows={9}
                  maxLength={15000}
                  disabled={pending}
                  value={values.development}
                  aria-invalid={
                    Boolean(errors?.development)
                  }
                  onChange={(event) =>
                    changeValue(
                      "development",
                      event.target.value
                    )
                  }
                  className={cn(
                    textareaClassName,
                    errors?.development &&
                      "border-red-500"
                  )}
                />

                <div className="mt-2 flex justify-between gap-3 text-xs text-muted">

                  <span>
                    Information om företagets
                    fastighetsutveckling.
                  </span>

                  <span className="shrink-0">
                    {values.development.length}
                    {" / 15000"}
                  </span>

                </div>

                {errors?.development?.[0] && (
                  <p
                    role="alert"
                    className="mt-2 text-xs text-red-600"
                  >
                    {errors.development[0]}
                  </p>
                )}
              </div>

            </div>

          </section>

        </div>

        {/* Sidebar */}

        <aside className="min-w-0 space-y-6 xl:sticky xl:top-6">

          {/* Live preview */}

          <section className="overflow-hidden rounded-card bg-primary-dark p-6 text-white shadow-card">

            <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent">
              Förhandsvisning
            </p>

            <h2 className="mt-4 font-display text-2xl">
              {settings.companyName}
            </h2>

            <div className="mt-6 space-y-5">

              <div className="flex items-center gap-4 border-b border-white/10 pb-5">

                <CalendarDays
                  size={25}
                  className="shrink-0 text-accent"
                  strokeWidth={1.5}
                />

                <div>
                  <p className="font-display text-2xl">
                    {values.established || "—"}
                  </p>

                  <p className="mt-1 text-xs text-white/60">
                    Grundat
                  </p>
                </div>

              </div>

              <div className="flex items-center gap-4 border-b border-white/10 pb-5">

                <MapPin
                  size={25}
                  className="shrink-0 text-accent"
                  strokeWidth={1.5}
                />

                <div className="min-w-0">
                  <p className="break-words font-display text-2xl">
                    {values.region || "—"}
                  </p>

                  <p className="mt-1 text-xs text-white/60">
                    Verksamhetsområde
                  </p>
                </div>

              </div>

              <div className="flex items-center gap-4">

                <Ruler
                  size={25}
                  className="shrink-0 text-accent"
                  strokeWidth={1.5}
                />

                <div>
                  <p className="font-display text-2xl">
                    {formattedArea}
                  </p>

                  <p className="mt-1 text-xs text-white/60">
                    Total fastighetsyta
                  </p>
                </div>

              </div>

            </div>

          </section>

          {/* Information */}

          <section className="rounded-card border border-border bg-surface p-5 shadow-card">

            <div className="flex items-start gap-3">

              <Info
                size={20}
                className="mt-0.5 shrink-0 text-primary"
              />

              <div>
                <h3 className="text-sm font-semibold">
                  Om inställningarna
                </h3>

                <p className="mt-2 text-xs leading-relaxed text-muted">
                  Här hanterar du information
                  som används i webbplatsens
                  företagspresentation och
                  statistik.
                </p>

                <p className="mt-3 text-xs leading-relaxed text-muted">
                  Kontaktuppgifter och sociala
                  medier hanteras i ett separat
                  avsnitt.
                </p>
              </div>

            </div>

          </section>

          <section className="rounded-card border border-border bg-surface p-5">

            <p className="text-xs font-medium text-muted">
              Senast uppdaterad
            </p>

            <p className="mt-2 text-sm font-medium">
              {new Intl.DateTimeFormat(
                "sv-SE",
                {
                  dateStyle: "medium",
                  timeStyle: "short",
                  timeZone: "Europe/Stockholm",
                }
              ).format(settings.updatedAt)}
            </p>

          </section>

        </aside>

      </div>

      {/* Error feedback */}

      {state.error && (
        <div
          role="alert"
          className="rounded-button border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {state.error}
        </div>
      )}

      {/* Success feedback */}

      {state.success && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-button border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          <CircleCheck size={21} />

          {state.message}
        </div>
      )}

      {/* Actions */}

      <div className="flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:justify-end">

        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={resetForm}
        >
          <RotateCcw size={17} />

          Återställ
        </Button>

        <Button
          type="submit"
          size="lg"
          disabled={pending || invalidContact}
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
            : "Spara ändringar"}
        </Button>

      </div>

    </form>
  );
}