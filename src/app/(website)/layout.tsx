import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
// import { SkipLink } from "@/components/ui/SkipLink";

export default function WebsiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {/* <SkipLink /> */}
      <Header />

      {children}

      <Footer />
    </>
  );
}