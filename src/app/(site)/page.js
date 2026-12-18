import Hero from "@/components/home/Hero";
import FeaturedPackages from "@/components/home/FeaturedPackages";
import { HowItWorks, PopularCategories, WhyChoose, Testimonials, PartnerCTA } from "@/components/home/Sections";

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedPackages />
      <HowItWorks />
      <PopularCategories />
      <WhyChoose />
      <Testimonials />
      <PartnerCTA />
    </>
  );
}
