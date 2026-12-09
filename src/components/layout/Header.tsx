import { Suspense } from "react";

import Link from "next/link";
import { ArrowUpRight, Menu } from "lucide-react";

import { Logo } from "@/components/layout/Logo";
import { Navigation } from "@/components/layout/Navigation";
import { MobileMenu } from "@/components/layout/MobileMenu";

import { Container } from "@/components/ui/Container";
import { buttonStyles } from "@/components/ui/Button";

import { navigation } from "@/data/navigation";

function NavigationFallback() {
  return (
    <nav
      aria-label="Huvudnavigation"
      className="hidden items-center gap-8 lg:flex"
    >
      {navigation.map(({ label, href }) => (
        <Link
          key={href}
          href={href}
          className="relative py-2 text-sm font-medium text-muted transition-colors hover:text-primary"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

function MobileMenuFallback() {
  return (
    <div
      aria-hidden="true"
      className="lg:hidden"
    >
      <div className="flex size-11 items-center justify-center rounded-button text-primary">
        <Menu
          size={26}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-surface/95 backdrop-blur-xl">
      <Container className="flex h-18 items-center justify-between gap-6 lg:h-20">

        <Logo />

        <Suspense fallback={<NavigationFallback />}>
          <Navigation />
        </Suspense>

        <div className="flex items-center gap-4">
          <Link
            href="/kontakt"
            className={buttonStyles({
              className: "hidden lg:inline-flex",
            })}
          >
            Kontakta oss

            <ArrowUpRight
              size={16}
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </Link>

          <Suspense fallback={<MobileMenuFallback />}>
            <MobileMenu />
          </Suspense>
        </div>

      </Container>
    </header>
  );
}