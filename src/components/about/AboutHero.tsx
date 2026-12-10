import Image from "next/image";
import Link from "next/link";

import { ChevronRight } from "lucide-react";

import { Container } from "@/components/ui/Container";

import {
  getPublicSiteSettings,
} from "@/lib/public/site-settings";

import courtyardImage from "../../../public/images/building-courtyard.jpg";

export async function AboutHero() {
  const settings = await getPublicSiteSettings();

  return (
    <section className="overflow-hidden bg-primary-dark text-white">
      <Container className="pt-8 pb-12 lg:pt-10 lg:pb-16">

        {/* Breadcrumbs */}
        <nav aria-label="Brödsmulor">
          <ol className="flex items-center gap-2 text-sm text-white/70">
            <li>
              <Link
                href="/"
                className="transition-colors hover:text-white focus-visible:outline-white"
              >
                Hem
              </Link>
            </li>

            <li aria-hidden="true">
              <ChevronRight size={15} />
            </li>

            <li
              aria-current="page"
              className="text-white"
            >
              Om oss
            </li>
          </ol>
        </nav>

        {/* Introduction */}
        <div className="mx-auto mt-8 max-w-4xl text-center lg:mt-10">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Lokal förankring
          </p>

          <h1 className="font-display text-4xl leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
            Ett långsiktigt perspektiv.
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
            Ett fastighetsföretag med lokal förankring
            {settings?.region
              ? ` i ${settings.region}`
              : ""}
            , med fokus på långsiktigt ägande,
            förvaltning och utveckling.
          </p>

          <div
            aria-hidden="true"
            className="mx-auto mt-6 h-px w-14 bg-accent"
          />
        </div>

        {/* Architecture image */}
        <figure className="mx-auto mt-8 w-full max-w-4xl">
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

          <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-4 text-[11px] uppercase tracking-[0.18em] text-white/65">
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