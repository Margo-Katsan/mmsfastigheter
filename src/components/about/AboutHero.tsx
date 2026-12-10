import Image from "next/image";
import Link from "next/link";

import {
  House,
  ChevronRight,
} from "lucide-react";

import { Container } from "@/components/ui/Container";

import {
  getPublicSiteSettings,
} from "@/lib/public/site-settings";

import courtyardImage from "../../../public/images/building-courtyard.jpg";

export async function AboutHero() {
  const settings = await getPublicSiteSettings();

  return (
    <section className="overflow-hidden bg-primary-dark text-white">
      <Container className="pt-6 pb-8 sm:pt-8 sm:pb-10 lg:pt-8 lg:pb-12">

        {/* Breadcrumbs */}
        <nav aria-label="Brödsmulor">
          <ol className="flex items-center gap-2 text-sm text-white/70">
            <li>
              <Link
                href="/"
                className="inline-flex items-center gap-2 transition-colors hover:text-white focus-visible:outline-white"
              >
                <House
                  size={15}
                  aria-hidden="true"
                />

                Hem
              </Link>
            </li>

            <li aria-hidden="true">
              <ChevronRight size={15} />
            </li>

            <li
              aria-current="page"
              className="font-medium text-white"
            >
              Om oss
            </li>
          </ol>
        </nav>

        {/* Introduction */}
        <div className="mx-auto mt-6 max-w-4xl text-center lg:mt-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Lokal förankring
          </p>

          <h1 className="font-display text-4xl leading-[1.12] tracking-tight text-white sm:text-5xl">
            Ett långsiktigt perspektiv.
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
            Ett fastighetsföretag med lokal förankring
            {settings?.region
              ? ` i ${settings.region}`
              : ""}
            , med fokus på långsiktigt ägande,
            förvaltning och utveckling.
          </p>
        </div>

        {/* Architecture image */}
        <figure className="mx-auto mt-7 w-full max-w-4xl lg:mt-8">
          <div className="relative aspect-[4/3] overflow-hidden rounded-card sm:aspect-video lg:aspect-[2/1]">
            <Image
              src={courtyardImage}
              alt="Arkitekturvisualisering av en innergård med tegelbyggnader"
              fill
              preload
              unoptimized
              className="object-cover object-[50%_75%] contrast-[1.04] brightness-[1.03]"
            />
          </div>

          <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[10px] uppercase tracking-[0.15em] text-white/65 sm:text-[11px]">
            <span>
              Arkitektur och fastighetsutveckling
            </span>

            {settings?.region && (
              <span>
                {settings.region}, Sverige
              </span>
            )}
          </figcaption>
        </figure>

      </Container>
    </section>
  );
}