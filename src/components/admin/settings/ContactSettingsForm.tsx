"use client";

import {
  useActionState,
  useState,
} from "react";

import Link from "next/link";

import {
  Building2,
  Phone,
  Globe,
  Save,
  LoaderCircle,
  CircleCheck,
  Info,
  Users,
} from "lucide-react";

import {
  updateContactSettings,
} from "@/actions/contact-settings";

import { Button } from "@/components/ui/Button";

import type {
  ContactSettings,
  ContactSettingsFormValues,
} from "@/types/contact-settings";

type FieldConfig = {
  name: keyof ContactSettingsFormValues;
  label: string;
  type?: "text" | "email" | "tel" | "url";
  placeholder?: string;
  required?: boolean;
};

const companyFields: FieldConfig[] = [
  {
    name: "companyName",
    label: "Företagsnamn",
    required: true,
  },
  {
    name: "organisationNumber",
    label: "Organisationsnummer",
    placeholder: "556000-0000",
  },
  {
    name: "address",
    label: "Besöksadress",
    placeholder: "Gatuadress",
  },
  {
    name: "postalCode",
    label: "Postnummer",
    placeholder: "000 00",
  },
  {
    name: "city",
    label: "Ort",
    placeholder: "Ange ort",
  },
];

const contactFields: FieldConfig[] = [
  {
    name: "phone",
    label: "Telefonnummer",
    type: "tel",
    placeholder: "+46 ...",
  },
  {
    name: "email",
    label: "Allmän e-postadress",
    type: "email",
    placeholder: "info@exempel.se",
  },
  {
    name: "maintenanceEmail",
    label: "E-post för felanmälan",
    type: "email",
    required: true,
  },
  {
    name: "emergencyPhone",
    label: "Jourtelefon",
    type: "tel",
    placeholder: "+46 ...",
  },
];

const socialFields: FieldConfig[] = [
  {
    name: "facebookUrl",
    label: "Facebook",
    type: "url",
    placeholder: "https://www.facebook.com/...",
  },
  {
    name: "instagramUrl",
    label: "Instagram",
    type: "url",
    placeholder: "https://www.instagram.com/...",
  },
  {
    name: "linkedinUrl",
    label: "LinkedIn",
    type: "url",
    placeholder: "https://www.linkedin.com/company/...",
  },
];

const sectionClassName =
  "space-y-5 rounded-card border border-border bg-surface p-6 shadow-card";

const inputClassName =
  "h-11 w-full rounded-button border border-border bg-surface px-4 text-sm text-foreground";

type FieldProps = {
  field: FieldConfig;
  value: string;
  error?: string;
  onChange: (value: string) => void;
};

function Field({
  field,
  value,
  error,
  onChange,
}: FieldProps) {
  return (
    <div>
      <label
        htmlFor={field.name}
        className="mb-2 block text-sm font-medium text-foreground"
      >
        {field.label}

        {field.required && (
          <span className="ml-1 text-red-600">
            *
          </span>
        )}
      </label>

      <input
        id={field.name}
        name={field.name}
        type={field.type ?? "text"}
        value={value}
        placeholder={field.placeholder}
        required={field.required}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error
            ? `${field.name}-error`
            : undefined
        }
        onChange={(event) =>
          onChange(event.target.value)
        }
        className={inputClassName}
      />

      {error && (
        <p
          id={`${field.name}-error`}
          role="alert"
          className="mt-2 text-xs text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export function ContactSettingsForm({
  settings,
}: {
  settings: ContactSettings;
}) {
  const [state, formAction, pending] =
    useActionState(
      updateContactSettings,
      {}
    );

  const [values, setValues] =
    useState<ContactSettingsFormValues>({
      companyName: settings.companyName,

      organisationNumber:
        settings.organisationNumber ?? "",

      address: settings.address ?? "",
      postalCode: settings.postalCode ?? "",
      city: settings.city ?? "",

      phone: settings.phone ?? "",
      email: settings.email ?? "",

      maintenanceEmail:
        settings.maintenanceEmail,

      emergencyPhone:
        settings.emergencyPhone ?? "",

      facebookUrl:
        settings.facebookUrl ?? "",

      instagramUrl:
        settings.instagramUrl ?? "",

      linkedinUrl:
        settings.linkedinUrl ?? "",
    });

  const [edited, setEdited] =
    useState(false);

  function changeValue(
    name: keyof ContactSettingsFormValues,
    value: string
  ) {
    setEdited(true);

    setValues((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function renderField(field: FieldConfig) {
    return (
      <Field
        key={field.name}
        field={field}
        value={values[field.name]}
        error={state.errors?.[field.name]?.[0]}
        onChange={(value) =>
          changeValue(field.name, value)
        }
      />
    );
  }

  return (
    <form
      action={formAction}
      onSubmit={() => setEdited(false)}
    >
      <fieldset
        disabled={pending}
        className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]"
      >
        {/* Left column */}
        <div className="min-w-0 space-y-6">
          <section className={sectionClassName}>
            <div className="flex items-center gap-3">
              <Building2
                size={24}
                className="text-primary"
              />

              <h2 className="font-display text-2xl">
                Företagsuppgifter
              </h2>
            </div>

            {companyFields
              .slice(0, 3)
              .map(renderField)}

            <div className="grid gap-5 sm:grid-cols-2">
              {companyFields
                .slice(3)
                .map(renderField)}
            </div>
          </section>

          <section className={sectionClassName}>
            <div className="flex items-center gap-3">
              <Phone
                size={24}
                className="text-primary"
              />

              <h2 className="font-display text-2xl">
                Kontaktinformation
              </h2>
            </div>

            {contactFields.map(renderField)}

            <div className="flex items-start gap-3 rounded-button bg-background p-4">
              <Info
                size={18}
                className="shrink-0 text-primary"
              />

              <p className="text-xs leading-relaxed text-muted">
                Här hanterar du företagets
                gemensamma kontaktuppgifter.
                Personliga kontaktuppgifter ändras
                under Medarbetare.
              </p>
            </div>
          </section>

          <section className={sectionClassName}>
            <div className="flex items-center gap-3">
              <Globe
                size={24}
                className="text-primary"
              />

              <h2 className="font-display text-2xl">
                Sociala medier
              </h2>
            </div>

            {socialFields.map(renderField)}

            <p className="text-xs leading-relaxed text-muted">
              Lämna fältet tomt om företaget
              inte använder den aktuella kanalen.
            </p>
          </section>
        </div>

        {/* Right column */}
        <div className="min-w-0 space-y-6">
          <section className={sectionClassName}>
            <h2 className="font-display text-2xl">
              Förhandsvisning
            </h2>

            <p className="text-xs text-muted">
              Exempel på företagets kontaktkort.
            </p>

            <div className="space-y-4 rounded-button bg-primary-dark p-6 text-white">
              <p className="text-[10px] uppercase tracking-[0.2em] text-accent">
                Kontakt
              </p>

              <h3 className="font-display text-2xl text-white">
                {values.companyName ||
                  "Företagsnamn"}
              </h3>

              {values.organisationNumber && (
                <p className="text-xs text-white/70">
                  Org.nr:{" "}
                  {values.organisationNumber}
                </p>
              )}

              {(values.address ||
                values.postalCode ||
                values.city) && (
                <div className="text-sm leading-relaxed text-white/80">
                  {values.address && (
                    <p>{values.address}</p>
                  )}

                  <p>
                    {values.postalCode}{" "}
                    {values.city}
                  </p>
                </div>
              )}

              <div className="h-px bg-white/15" />

              {values.phone && (
                <p className="break-all text-sm text-white/80">
                  {values.phone}
                </p>
              )}

              {values.email && (
                <p className="break-all text-sm text-white/80">
                  {values.email}
                </p>
              )}

              <div>
                <p className="text-xs font-medium text-accent">
                  Felanmälan
                </p>

                <p className="mt-2 break-all text-sm text-white/80">
                  {values.maintenanceEmail}
                </p>
              </div>

              {values.emergencyPhone && (
                <div>
                  <p className="text-xs font-medium text-accent">
                    Jourtelefon
                  </p>

                  <p className="mt-2 text-sm text-white/80">
                    {values.emergencyPhone}
                  </p>
                </div>
              )}
            </div>
          </section>

          <section className={sectionClassName}>
            <div className="flex items-center gap-3">
              <Users
                size={22}
                className="text-primary"
              />

              <h2 className="font-display text-xl">
                Personliga kontaktuppgifter
              </h2>
            </div>

            <p className="text-sm leading-relaxed text-muted">
              Ändra medarbetarnas namn,
              telefonnummer, e-postadresser
              och profilbilder i
              medarbetarregistret.
            </p>

            <Link
              href="/admin/medarbetare"
              className="inline-block text-sm font-medium text-primary hover:underline"
            >
              Hantera medarbetare →
            </Link>
          </section>

          <div
            role="status"
            aria-live="polite"
          >
            {state.success && !edited && !pending && (
              <div className="flex items-center gap-3 rounded-button bg-green-50 p-4 text-sm text-green-800">
                <CircleCheck
                  size={20}
                  className="shrink-0"
                />

                Kontaktuppgifterna har sparats.
              </div>
            )}
          </div>

          {state.error && !pending && (
            <p
              role="alert"
              className="rounded-button bg-red-50 p-4 text-sm text-red-700"
            >
              {state.error}
            </p>
          )}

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
              : "Spara ändringar"}
          </Button>
        </div>
      </fieldset>
    </form>
  );
}