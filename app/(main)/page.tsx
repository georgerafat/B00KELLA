import { BestsellersSection } from '@/components/home/bestsellers-section';
import { CategoriesSection } from '@/components/home/categories-section';
import { FeaturedBooks } from '@/components/home/featured-books';
import { FeaturesSection } from '@/components/home/features-section';
import { HeroSection } from '@/components/home/hero-section';
import { NewsletterSection } from '@/components/home/newsletter-section';
import { TestimonialsSection } from '@/components/home/testimonials-section';
import { TrendingSection } from '@/components/home/trending-section';
import { ScrollToTop } from '@/components/scroll-to-top';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <FeaturesSection />
      <CategoriesSection />
      <FeaturedBooks />
      <BestsellersSection />
      <TrendingSection />
      <TestimonialsSection />
      <NewsletterSection />
      <ScrollToTop />
    </>
  );
}

