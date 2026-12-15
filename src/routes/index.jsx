import { createFileRoute } from "@tanstack/react-router";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import HeroSection from "@/components/landing/HeroSection";
import ShowcaseSection from "@/components/landing/ShowcaseSection";
import StepsSection from "@/components/landing/StepsSection";
import TemplatesSection from "@/components/landing/TemplatesSection";
import FeaturesSection from "@/components/landing/FeaturesSection";
import PricingSection from "@/components/landing/PricingSection";
import ContactSection from "@/components/landing/ContactSection";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "The Unique Invite — Invitations numériques & événements" },
      {
        name: "description",
        content:
          "Modèles de faire-part élégants, personnalisation en direct, collecte des adresses et suivi des réponses. Un lien unique pour vos invités, un tableau de bord pour vous.",
      },
    ],
  }),
  component: LandingPage,
});

function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
         <main>
        <HeroSection />
        <ShowcaseSection />
        <StepsSection />
        <TemplatesSection />
        <FeaturesSection />
        <PricingSection />
        <ContactSection />
      </main>
      <SiteFooter />
    </div>
  );
}