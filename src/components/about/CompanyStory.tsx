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
      className="bg-background py-12 sm:py-16 lg:py-20"
    >
      <Container>
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-12">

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

            <p className="mt-6 max-w-2xl whitespace-pre-line break-words text-base leading-relaxed text-muted sm:text-lg">
              {settings.description}
            </p>
          </div>

          {/* Company facts */}
          <div className="min-w-0 rounded-card border border-primary/10 bg-primary/5 p-6 sm:p-8">

            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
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
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <Icon
                        size={22}
                        strokeWidth={1.5}
                        className="text-primary"
                        aria-hidden="true"
                      />
                    </div>

                    <div className="min-w-0">
                      <dt className="text-sm text-muted">
                        {item.label}
                      </dt>

                      <dd className="mt-1 break-words font-display text-2xl leading-tight tracking-tight text-primary sm:text-3xl">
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