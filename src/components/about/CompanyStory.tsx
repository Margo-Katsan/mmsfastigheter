import {
  CalendarDays,
  MapPin,
  Ruler,
} from "lucide-react";

import { Container } from "@/components/ui/Container";

import { formatArea } from "@/lib/formatters";

import {
  getPublicSiteSettings,
} from "@/lib/public/site-settings";

export async function CompanyStory() {
  const settings = await getPublicSiteSettings();

  if (!settings) {
    return null;
  }

  const statistics = [
    {
      label: "Grundat",
      value: String(settings.established),
      icon: CalendarDays,
    },
    {
      label: "Fastighetsyta",
      value: formatArea(settings.propertyArea),
      icon: Ruler,
    },
    {
      label: "Verksamhetsområde",
      value: settings.region,
      icon: MapPin,
    },
  ];

  return (
    <section
      aria-labelledby="company-story-heading"
      className="bg-background py-12 sm:py-14 lg:py-16"
    >
      <Container>
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-10">

          {/* Company history */}
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Vår historia
            </p>

            <h2
              id="company-story-heading"
              className="mt-4 font-display text-3xl leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl"
            >
              <span className="block">
                {settings.region
                  ? `Med rötterna i ${settings.region}.`
                  : "Med lokal förankring."}
              </span>

              <span className="block">
                Med blicken framåt.
              </span>
            </h2>

            <p className="mt-5 whitespace-pre-line break-words text-base leading-relaxed text-muted sm:text-lg">
              {settings.description}
            </p>
          </div>

          {/* Company facts */}
          <div className="min-w-0 rounded-card border border-primary/10 bg-primary/5 p-5 sm:p-6 lg:p-8">

            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              MMS i korthet
            </h3>

            <dl className="mt-4 divide-y divide-primary/10">
              {statistics.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="flex items-center gap-4 py-4 first:pt-2 last:pb-0"
                  >
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <Icon
                        size={20}
                        strokeWidth={1.5}
                        className="text-primary"
                        aria-hidden="true"
                      />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-1">
                      <dt className="text-sm text-muted">
                        {item.label}
                      </dt>

                      <dd className="min-w-0 break-words font-display text-2xl leading-tight tracking-tight text-primary sm:text-3xl">
                        {item.value}
                      </dd>
                    </div>
                  </div>
                );
              })}
            </dl>
          </div>

        </div>
      </Container>
    </section>
  );
}