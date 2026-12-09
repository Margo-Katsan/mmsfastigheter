import "server-only";

import { siteConfig } from "@/config/site";

import {
  getPublicSiteSettings,
} from "@/lib/public/site-settings";

import {
  getPublicProjectContact,
} from "@/lib/public/project-contact";

export async function getOrganizationJsonLd() {
  const [settings, projectContact] =
    await Promise.all([
      getPublicSiteSettings(),
      getPublicProjectContact(),
    ]);

  const companyName =
    settings?.companyName ||
    siteConfig.name;

  const socialLinks = [
    settings?.facebookUrl,
    settings?.instagramUrl,
    settings?.linkedinUrl,
  ].filter(
    (url): url is string => {
      if (!url) {
        return false;
      }

      try {
        return new URL(url).protocol === "https:";
      } catch {
        return false;
      }
    }
  );

  const contactPoints = [];

  if (
    projectContact?.phoneHref ||
    projectContact?.email
  ) {
    contactPoints.push({
      "@type": "ContactPoint",

      contactType: "property inquiries",

      availableLanguage: "sv",

      ...(projectContact.phoneHref
        ? {
            telephone:
              projectContact.phoneHref,
          }
        : {}),

      ...(projectContact.email
        ? {
            email:
              projectContact.email,
          }
        : {}),
    });
  }

  if (settings?.maintenanceEmail) {
    contactPoints.push({
      "@type": "ContactPoint",

      contactType: "tenant support",

      email:
        settings.maintenanceEmail,

      availableLanguage: "sv",
    });
  }

  const hasAddress = Boolean(
    settings?.address ||
    settings?.postalCode ||
    settings?.city
  );

  return {
    "@context": "https://schema.org",
    "@type": "Organization",

    "@id": `${siteConfig.url}/#organization`,

    name: companyName,

    url: siteConfig.url,

    description:
      settings?.description ||
      siteConfig.description,

    ...(settings?.established
      ? {
          foundingDate:
            String(settings.established),
        }
      : {}),

    ...(settings?.region
      ? {
          areaServed: {
            "@type": "AdministrativeArea",
            name: settings.region,
          },
        }
      : {}),

    ...(settings?.phoneHref
      ? {
          telephone:
            settings.phoneHref,
        }
      : {}),

    ...(settings?.email
      ? {
          email: settings.email,
        }
      : {}),

    ...(settings?.organisationNumber
      ? {
          identifier: {
            "@type": "PropertyValue",

            propertyID:
              "Organisationsnummer",

            value:
              settings.organisationNumber,
          },
        }
      : {}),

    ...(hasAddress
      ? {
          address: {
            "@type": "PostalAddress",

            ...(settings?.address
              ? {
                  streetAddress:
                    settings.address,
                }
              : {}),

            ...(settings?.postalCode
              ? {
                  postalCode:
                    settings.postalCode,
                }
              : {}),

            ...(settings?.city
              ? {
                  addressLocality:
                    settings.city,
                }
              : {}),

            ...(settings?.region
              ? {
                  addressRegion:
                    settings.region,
                }
              : {}),

            addressCountry: "SE",
          },
        }
      : {}),

    ...(socialLinks.length > 0
      ? {
          sameAs: socialLinks,
        }
      : {}),

    ...(contactPoints.length > 0
      ? {
          contactPoint: contactPoints,
        }
      : {}),
  };
}

export async function getWebsiteJsonLd() {
  const settings =
    await getPublicSiteSettings();

  return {
    "@context": "https://schema.org",

    "@type": "WebSite",

    "@id": `${siteConfig.url}/#website`,

    name:
      settings?.companyName ||
      siteConfig.name,

    url: siteConfig.url,

    description:
      settings?.description ||
      siteConfig.description,

    inLanguage:
      siteConfig.language,

    publisher: {
      "@id": `${siteConfig.url}/#organization`,
    },
  };
}