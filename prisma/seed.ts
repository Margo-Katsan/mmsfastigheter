import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";

import {
  PrismaClient,
  PropertyKind,
  PropertyType,
  PropertyStatus,
  PublicationStatus,
} from "../src/generated/prisma/client";

import { properties } from "../src/data/properties";
import { company } from "../src/data/company";

config({ path: ".env.local" });

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is missing.");
}

const adapter = new PrismaPg({
  connectionString,
});

const prisma = new PrismaClient({ adapter });

const typeMap = {
  residential: PropertyType.RESIDENTIAL,
  commercial: PropertyType.COMMERCIAL,
  industrial: PropertyType.INDUSTRIAL,
  development: PropertyType.DEVELOPMENT,
} as const;

const statusMap = {
  "Till salu": PropertyStatus.FOR_SALE,
  "Till uthyrning": PropertyStatus.FOR_RENT,
  "Till salu / uthyrning": PropertyStatus.FOR_SALE_OR_RENT,
  Projekt: PropertyStatus.PROJECT,
} as const;

// Company settings

async function seedSettings() {
  await prisma.siteSettings.upsert({
    where: {
      id: "main",
    },

    update: {},

    create: {
      id: "main",
      companyName: company.name,
      description: company.description,
      development: company.development,
      established: company.established,
      region: company.region,
      propertyArea: company.propertyArea,
      maintenanceEmail: company.contacts.maintenance.email,
    },
  });

  console.log("Company settings seeded.");
}

// Team members

async function seedTeam() {
  const members = [
    {
      slug: "erika-walgreen",
      name: company.contacts.projects.name,
      role: company.contacts.projects.role,
      phone: company.contacts.projects.phone,
      phoneHref: company.contacts.projects.phoneHref,
      imageUrl: company.contacts.projects.image ?? null,
      sortOrder: 0,
    },
    {
      slug: "eva-andersson",
      name: company.contacts.finance.name,
      role: company.contacts.finance.role,
      phone: company.contacts.finance.phone,
      phoneHref: company.contacts.finance.phoneHref,
      imageUrl: null,
      sortOrder: 1,
    },
  ];

  for (const member of members) {
    await prisma.teamMember.upsert({
      where: {
        slug: member.slug,
      },

      update: {},

      create: {
        ...member,
        isActive: true,
      },
    });

    console.log(`Team member seeded: ${member.name}`);
  }
}

// Properties and projects

async function seedProperties() {
  for (const [index, property] of properties.entries()) {
    await prisma.property.upsert({
      where: {
        slug: property.id,
      },

      update: {},

      create: {
        slug: property.id,

        title: property.title,
        location: property.location,
        locationSlug: property.locationSlug,

        description: property.description,

        kind:
          property.status === "Projekt"
            ? PropertyKind.PROJECT
            : PropertyKind.PROPERTY,

        type: typeMap[property.type],
        status: statusMap[property.status],

        publicationStatus: PublicationStatus.PUBLISHED,

        area: property.area ?? null,
        apartments: property.apartments ?? null,

        apartmentsApproximate:
          property.id === "borrby-1-borrby-2-ystad",

        contactText: property.contactText ?? null,
        ctaLabel: property.ctaLabel ?? null,

        featured: true,
        sortOrder: index,
        publishedAt: new Date(),

        images: property.image
          ? {
              create: {
                url: property.image,
                alt: `${property.title} – ${property.location}`,
                isPrimary: true,
                sortOrder: 0,
              },
            }
          : undefined,
      },
    });

    console.log(
      `Property seeded: ${property.title} – ${property.location}`
    );
  }
}

// Main seed function

async function main() {
  console.log("Starting MMS Fastigheter database seed...");

  await seedSettings();
  await seedTeam();
  await seedProperties();

  console.log("Database seeded successfully.");
}

main()
  .catch((error) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });