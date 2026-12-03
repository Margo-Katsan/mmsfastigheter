"use client";

import { useState } from "react";
import Image from "next/image";

import { cn } from "@/lib/utils";

type Props = {
  name: string;
  src?: string | null;
  className?: string;
  sizes?: string;
};

export function TeamAvatar({
  name,
  src,
  className,
  sizes = "112px",
}: Props) {
  const [failedSrc, setFailedSrc] =
    useState<string | null>(null);

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  const showImage =
    Boolean(src) && failedSrc !== src;

  return (
    <div
      className={cn(
        "relative flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-primary",
        className
      )}
    >
      {showImage && src ? (
        <Image
          src={src}
          alt={name}
          fill
          sizes={sizes}
          className="object-cover"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <span
          aria-hidden="true"
          className="font-display text-3xl"
        >
          {initials || "MMS"}
        </span>
      )}
    </div>
  );
}