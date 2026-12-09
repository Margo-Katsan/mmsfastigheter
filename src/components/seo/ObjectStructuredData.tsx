import { JsonLd } from "@/components/seo/JsonLd";

import {
  getObjectBreadcrumbJsonLd,
  getObjectPageJsonLd,
} from "@/lib/public/object-seo";

import type { Property } from "@/types/property";

type ObjectStructuredDataProps = {
  property: Property;
  kind: "property" | "project";
};

export function ObjectStructuredData({
  property,
  kind,
}: ObjectStructuredDataProps) {
  return (
    <>
      <JsonLd
        data={getObjectPageJsonLd(
          property,
          kind
        )}
      />

      <JsonLd
        data={getObjectBreadcrumbJsonLd(
          property,
          kind
        )}
      />
    </>
  );
}