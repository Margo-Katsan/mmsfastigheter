import { ContactForm } from "./ContactForm";

import {
  getContactObjects,
} from "@/lib/public/contact-objects";

type ContactFormSectionProps = {
  searchParams: Promise<{
    objekt?: string | string[];
  }>;
};

export async function ContactFormSection({
  searchParams,
}: ContactFormSectionProps) {
  const [params, objects] = await Promise.all([
    searchParams,
    getContactObjects(),
  ]);

  const objectId = Array.isArray(params.objekt)
    ? params.objekt[0]
    : params.objekt;

  const selectedObject = objects.some(
    (object) => object.value === objectId
  )
    ? objectId ?? ""
    : "";

  const objectOptions = [
    {
      label: "Allmän förfrågan",
      value: "",
    },

    ...objects,
  ];

  return (
    <ContactForm
      key={selectedObject}
      selectedObject={selectedObject}
      objectOptions={objectOptions}
    />
  );
}