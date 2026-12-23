import {
  CalendarDays,
  Ruler,
  MapPin,
} from "lucide-react";

import { Container } from "@/components/ui/Container";

import {
  getPublicSiteSettings,
} from "@/lib/public/site-settings";

export async function Statistics() {
  const settings = await getPublicSiteSettings();

  if (!settings) {
    return null;
  }

  const formattedArea = new Intl.NumberFormat(
    "sv-SE"
  ).format(settings.propertyArea);

  const statistics = [
    {
      id: "established",
      value: String(settings.established),
      label: "Grundat",
      icon: CalendarDays,
    },
    {
      id: "property-area",
      value: `${formattedArea} m²`,
      label: "Fastighetsyta",
      icon: Ruler,
    },
    {
      id: "region",
      value: settings.region,
      label: "Verksamhetsområde",
      icon: MapPin,
    },
  ];

  return (
    <section
      aria-label={`${settings.companyName} i siffror`}
      className="border-y border-border bg-surface"
    >
      <Container>
        <dl className="grid divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
          {statistics.map(
            ({ id, value, label, icon: Icon }) => (
              <div
                key={id}
                className="flex flex-col justify-center px-6 py-8 lg:py-10"
              >
                <dt className="sr-only">
                  {label}
                </dt>

                <dd className="m-0 flex flex-col items-center justify-center gap-4 text-center lg:flex-row lg:gap-6 lg:text-left">
                  <Icon
                    size={36}
                    strokeWidth={1.25}
                    className="shrink-0 text-accent"
                    aria-hidden="true"
                  />

                  <div className="min-w-0">
                    <p className="font-display text-3xl leading-tight tracking-tight text-primary xl:text-4xl">
                      {value}
                    </p>

                    <p
                      aria-hidden="true"
                      className="mt-2 text-sm leading-relaxed text-muted"
                    >
                      {label}
                    </p>
                  </div>
                </dd>
              </div>
            )
          )}
        </dl>
      </Container>
    </section>
  );
}