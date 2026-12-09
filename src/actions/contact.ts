"use server";

import { z } from "zod";

import { protectForm } from "@/lib/security/protect-form";

import { contactSchema } from "@/lib/validations/contact";
import { sendMail } from "@/lib/mail";
import { prisma } from "@/lib/prisma";

import type {
  ContactFormState,
  ContactFormValues,
} from "@/types/contact";

const recipientSchema = z
  .string()
  .trim()
  .email()
  .max(254);

export async function submitContact(
  _previousState: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  // Honeypot spam protection
  if (formData.get("website")) {
    return {
      status: "error",
      message: "Meddelandet kunde inte skickas.",
    };
  }

  const values: ContactFormValues = {
    name: String(
      formData.get("name") ?? ""
    ),

    email: String(
      formData.get("email") ?? ""
    ),

    phone: String(
      formData.get("phone") ?? ""
    ),

    object: String(
      formData.get("object") ?? ""
    ),

    message: String(
      formData.get("message") ?? ""
    ),

    privacy:
      formData.get("privacy") === "on",
  };

  const validation =
    contactSchema.safeParse(values);

  if (!validation.success) {
    return {
      status: "error",

      message:
        "Kontrollera uppgifterna i formuläret.",

      values,

      errors:
        validation.error.flatten().fieldErrors,
    };
  }

  const data = validation.data;

  const protection = await protectForm({
    formData,
    type: "contact",
    email: data.email,
  });

  if (!protection.success) {
    return {
      status: "error",

      message: protection.message,

      values,
    };
  }

  try {
    const [settings, property] = await Promise.all([
      prisma.siteSettings.findUnique({
        where: {
          id: "main",
        },

        select: {
          companyName: true,
          email: true,
        },
      }),

      data.object
        ? prisma.property.findFirst({
            where: {
              slug: data.object,
              publicationStatus: "PUBLISHED",
            },

            select: {
              title: true,
              location: true,
            },
          })
        : Promise.resolve(null),
    ]);

    // Reject objects that are no longer published
    if (data.object && !property) {
      return {
        status: "error",

        message:
          "Det valda objektet är inte längre tillgängligt.",

        values: {
          ...values,
          object: "",
        },

        errors: {
          object: [
            "Välj ett annat objekt eller Allmän förfrågan.",
          ],
        },
      };
    }

    const objectName = property
      ? `${property.title} – ${property.location}`
      : "Allmän förfrågan";

    const recipient =
      recipientSchema.parse(
        settings?.email?.trim() ||
          process.env.CONTACT_EMAIL?.trim()
      );

    const companyName =
      settings?.companyName ?? "MMS Fastigheter";

    const subject =
      `Ny förfrågan – ${objectName}`
        .replace(/[\r\n]+/g, " ")
        .slice(0, 250);

    await sendMail({
      to: recipient,

      replyTo: data.email,

      subject,

      text: [
        `Ny förfrågan från ${companyName}s webbplats`,
        "",
        `Namn: ${data.name}`,
        `E-post: ${data.email}`,
        `Telefon: ${data.phone || "Ej angivet"}`,
        `Objekt: ${objectName}`,
        "",
        "Meddelande:",
        data.message,
        "",
        "Skickat via kontaktformuläret.",
      ].join("\n"),
    });

    return {
      status: "success",

      message:
        "Tack för din förfrågan! Vi återkommer så snart vi kan.",
    };
  } catch {
    console.error(
      "Contact form email delivery failed."
    );

    return {
      status: "error",

      values,

      message:
        "Meddelandet kunde inte skickas just nu. Försök igen eller kontakta oss via telefon.",
    };
  }
}