import { company } from "@/data/company";

export const teamImageOptions = [
  {
    value: "",
    label: "Ingen bild",
  },

  ...(company.contacts.projects.image
    ? [
        {
          value: company.contacts.projects.image,
          label: "Erika Walgreen",
        },
      ]
    : []),
];

export const teamStatusOptions = [
  {
    value: "",
    label: "Alla medarbetare",
  },
  {
    value: "active",
    label: "Aktiva",
  },
  {
    value: "inactive",
    label: "Dolda",
  },
];