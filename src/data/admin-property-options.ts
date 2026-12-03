export const propertyTypeOptions = [
  {
    value: "RESIDENTIAL",
    label: "Bostadsfastighet",
  },
  {
    value: "COMMERCIAL",
    label: "Kommersiell fastighet",
  },
  {
    value: "INDUSTRIAL",
    label: "Industrifastighet",
  },
  {
    value: "DEVELOPMENT",
    label: "Utvecklingsfastighet",
  },
] as const;

export const propertyStatusOptions = [
  {
    value: "FOR_SALE",
    label: "Till salu",
  },
  {
    value: "FOR_RENT",
    label: "Till uthyrning",
  },
  {
    value: "FOR_SALE_OR_RENT",
    label: "Till salu / uthyrning",
  },
] as const;

export const publicationStatusOptions = [
  {
    value: "DRAFT",
    label: "Utkast",
  },
  {
    value: "PUBLISHED",
    label: "Publicerad",
  },
  {
    value: "ARCHIVED",
    label: "Arkiverad",
  },
] as const;

export const propertyImageOptions = [
  {
    value: "",
    label: "Ingen bild",
  },
  {
    value: "/images/properties/livsmedelsfastighet-landskrona.jpg",
    label: "Livsmedelsfastighet – Landskrona",
  },
  {
    value: "/images/hero-building.jpg",
    label: "Arkitekturvisualisering",
  },
  {
    value: "/images/building-courtyard.jpg",
    label: "Innergård",
  },
  {
    value: "/images/commercial-street.jpg",
    label: "Kommersiell fastighet",
  },
] as const;