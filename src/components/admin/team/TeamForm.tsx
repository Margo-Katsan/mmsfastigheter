"use client";

import {
  useActionState,
  useState,
} from "react";

import Link from "next/link";

import {
  Save,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

import {
  createTeamMember,
  updateTeamMember,
} from "@/actions/team";

import {
  teamImageOptions,
} from "@/data/admin-team-options";

import {
  Button,
  buttonStyles,
} from "@/components/ui/Button";

import { TeamAvatar } from "./TeamAvatar";

import type {
  AdminTeamMember,
  TeamFormValues,
} from "@/types/admin-team";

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

export function TeamForm({
  member,
}: {
  member?: AdminTeamMember;
}) {
  const isEditing = Boolean(member);

  const action = member
    ? updateTeamMember.bind(null, member.id)
    : createTeamMember;

  const [state, formAction, pending] =
    useActionState(action, {});

  const [values, setValues] =
    useState<TeamFormValues>({
      name: member?.name ?? "",
      role: member?.role ?? "",
      description: member?.description ?? "",
      phone: member?.phone ?? "",
      email: member?.email ?? "",
      imageUrl: member?.imageUrl ?? "",
      sortOrder: member?.sortOrder.toString() ?? "0",
      isActive: member?.isActive ?? false,
    });

  function changeValue<
    K extends keyof TeamFormValues,
  >(
    key: K,
    value: TeamFormValues[K]
  ) {
    setValues((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  const imageOptions = [
    ...teamImageOptions,
  ];

  if (
    member?.imageUrl &&
    !imageOptions.some(
      (option) => option.value === member.imageUrl
    )
  ) {
    imageOptions.push({
      value: member.imageUrl,
      label: "Nuvarande profilbild",
    });
  }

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
              Personuppgifter
            </h2>

            <Field
              name="name"
              label="Fullständigt namn"
              error={errors?.name}
            >
              <input
                id="name"
                name="name"
                value={values.name}
                onChange={(event) =>
                  changeValue(
                    "name",
                    event.target.value
                  )
                }
                className={inputClassName}
                maxLength={100}
                required
              />
            </Field>

            <Field
              name="role"
              label="Befattning"
              error={errors?.role}
            >
              <input
                id="role"
                name="role"
                value={values.role}
                onChange={(event) =>
                  changeValue(
                    "role",
                    event.target.value
                  )
                }
                className={inputClassName}
                placeholder="Projektansvarig"
                maxLength={100}
                required
              />
            </Field>

            <Field
              name="description"
              label="Presentation"
              error={errors?.description}
            >
              <textarea
                id="description"
                name="description"
                rows={5}
                value={values.description}
                onChange={(event) =>
                  changeValue(
                    "description",
                    event.target.value
                  )
                }
                className={textareaClassName}
                placeholder="Kort presentation av medarbetaren..."
                maxLength={5000}
              />
            </Field>
          </section>

          <section className={sectionClassName}>
            <h2 className="font-display text-2xl">
              Kontaktuppgifter
            </h2>

            <Field
              name="phone"
              label="Telefonnummer"
              error={errors?.phone}
            >
              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={values.phone}
                onChange={(event) =>
                  changeValue(
                    "phone",
                    event.target.value
                  )
                }
                className={inputClassName}
                placeholder="+46 70 123 45 67"
                maxLength={40}
              />

              <p className="mt-2 text-xs text-muted">
                Telefonnumret formateras automatiskt
                för klickbara telefonlänkar.
              </p>
            </Field>

            <Field
              name="email"
              label="E-postadress"
              error={errors?.email}
            >
              <input
                id="email"
                name="email"
                type="email"
                value={values.email}
                onChange={(event) =>
                  changeValue(
                    "email",
                    event.target.value
                  )
                }
                className={inputClassName}
                placeholder="namn@exempel.se"
                maxLength={254}
              />
            </Field>
          </section>
        </div>

        {/* Right column */}
        <div className="min-w-0 space-y-6">
          <section className={sectionClassName}>
            <h2 className="font-display text-2xl">
              Profilbild
            </h2>

            <div className="flex flex-col items-center rounded-button bg-background p-6 text-center">
              <TeamAvatar
                name={values.name}
                src={values.imageUrl}
                className="size-36"
                sizes="144px"
              />

              <p className="mt-4 font-medium text-foreground">
                {values.name || "Medarbetare"}
              </p>

              <p className="mt-1 text-sm text-muted">
                {values.role || "Befattning"}
              </p>
            </div>

            <Field
              name="imageUrl"
              label="Välj profilbild"
              error={errors?.imageUrl}
            >
              <select
                id="imageUrl"
                name="imageUrl"
                value={values.imageUrl}
                onChange={(event) =>
                  changeValue(
                    "imageUrl",
                    event.target.value
                  )
                }
                className={inputClassName}
              >
                {imageOptions.map((option) => (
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
              Uppladdning av nya profilbilder
              kommer i mediebiblioteket.
            </p>
          </section>

          <section className={sectionClassName}>
            <h2 className="font-display text-2xl">
              Synlighet
            </h2>

            <label className="flex items-start gap-3 rounded-button bg-background p-4">
              <input
                type="checkbox"
                name="isActive"
                checked={values.isActive}
                onChange={(event) =>
                  changeValue(
                    "isActive",
                    event.target.checked
                  )
                }
                className="mt-1 size-4 accent-primary"
              />

              <span>
                <span className="block text-sm font-medium">
                  Visa på webbplatsen
                </span>

                <span className="mt-1 block text-xs text-muted">
                  Medarbetaren visas när
                  denna inställning är aktiverad.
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

          <div className="flex items-start gap-3 rounded-card border border-primary/15 bg-primary/5 p-4">
            <ShieldCheck
              size={20}
              className="shrink-0 text-primary"
            />

            <p className="text-xs leading-relaxed text-muted">
              Medarbetaren får inte automatiskt
              tillgång till administrationspanelen.
            </p>
          </div>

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
                  : "Skapa medarbetare"}
            </Button>

            <Link
              href="/admin/medarbetare"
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