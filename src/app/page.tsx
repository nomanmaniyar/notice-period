import { NoticePeriodCalculator } from "@/components/calculator/NoticePeriodCalculator";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { FAQSection } from "@/components/sections/FAQSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { HowItWorks } from "@/components/sections/HowItWorks";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />

      <main className="flex-1">
        <HeroSection />
        <NoticePeriodCalculator />
        <HowItWorks />
        <FAQSection />
      </main>

      <Footer />
    </div>
  );
}
