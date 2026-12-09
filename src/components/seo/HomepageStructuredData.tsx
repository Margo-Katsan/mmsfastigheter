import { JsonLd } from "@/components/seo/JsonLd";

import {
  getOrganizationJsonLd,
  getWebsiteJsonLd,
} from "@/lib/structured-data";

export async function HomepageStructuredData() {
  const [organization, website] =
    await Promise.all([
      getOrganizationJsonLd(),
      getWebsiteJsonLd(),
    ]);

  return (
    <>
      <JsonLd data={organization} />

      <JsonLd data={website} />
    </>
  );
}