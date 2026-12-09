import "server-only";

import { getPublicTeam } from "./team";
import { getPublicSiteSettings } from "./site-settings";

export type PublicProjectContact = {
  name: string;
  role: string;

  phone: string | null;
  phoneHref: string | null;
  email: string | null;

  image: string | null;
};

export async function getPublicProjectContact():
  Promise<PublicProjectContact | null> {
  const [settings, team] = await Promise.all([
    getPublicSiteSettings(),
    getPublicTeam(),
  ]);

  if (!settings) {
    return null;
  }

  const member = settings.projectContactId
    ? team.find(
        (item) =>
          item.id === settings.projectContactId
      )
    : undefined;

  if (member) {
    const hasPhone = Boolean(
      member.phone?.trim() &&
      member.phoneHref?.trim()
    );

    const hasEmail = Boolean(
      member.email?.trim()
    );

    if (hasPhone || hasEmail) {
      return {
        name: member.name,

        role: member.role,

        phone: hasPhone
          ? member.phone
          : null,

        phoneHref: hasPhone
          ? member.phoneHref
          : null,

        email:
          member.email?.trim() || null,

        image: member.imageUrl,
      };
    }
  }

  return {
    name: settings.companyName,

    role: "Företagets kontaktuppgifter",

    phone: settings.phone,

    phoneHref: settings.phoneHref,

    email: settings.email,

    image: null,
  };
}