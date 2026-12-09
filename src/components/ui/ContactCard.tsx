import Image from "next/image";

import {
  Phone,
  Mail,
  UserRound,
  ArrowUpRight,
} from "lucide-react";

import { cn } from "@/lib/utils";

type ContactCardProps = {
  name: string;
  role: string;
  phone?: string | null;
  phoneHref?: string | null;
  email?: string | null;
  image?: string | null;
  className?: string;
};

export function ContactCard({
  name,
  role,
  phone,
  phoneHref,
  email,
  image,
  className,
}: ContactCardProps) {
  const hasPhone = Boolean(phone && phoneHref);
  const hasEmail = Boolean(email);

  const contactHref = hasPhone
    ? `tel:${phoneHref}`
    : hasEmail
      ? `mailto:${email}`
      : null;

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-4",
        className
      )}
    >
      {/* Employee photo */}
      <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 sm:size-20">
        {image ? (
          <Image
            src={image}
            alt={name}
            fill
            sizes="80px"
            className="object-cover"
          />
        ) : (
          <UserRound
            size={32}
            strokeWidth={1.25}
            className="text-primary"
            aria-hidden="true"
          />
        )}
      </div>

      {/* Employee information */}
      <div className="min-w-0 flex-1">
        <p className="break-words font-semibold text-foreground">
          {name}
        </p>

        <p className="mt-1 break-words text-sm text-muted">
          {role}
        </p>

        {hasPhone && (
          <a
            href={`tel:${phoneHref}`}
            className="mt-2 flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            <Phone
              size={14}
              strokeWidth={1.75}
              className="shrink-0"
              aria-hidden="true"
            />

            <span className="min-w-0 break-words">
              {phone}
            </span>
          </a>
        )}

        {hasEmail && (
          <a
            href={`mailto:${email}`}
            className="mt-2 flex items-start gap-2 text-sm font-medium text-primary hover:underline"
          >
            <Mail
              size={14}
              strokeWidth={1.75}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />

            <span className="min-w-0 break-all">
              {email}
            </span>
          </a>
        )}
      </div>

      {/* Quick contact action */}
      {contactHref && (
        <a
          href={contactHref}
          aria-label={
            hasPhone
              ? `Ring ${name}`
              : `Skicka e-post till ${name}`
          }
          className="flex size-11 shrink-0 items-center justify-center rounded-full border border-primary/20 text-primary transition-colors hover:bg-primary hover:text-white"
        >
          <ArrowUpRight
            size={20}
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </a>
      )}
    </div>
  );
}