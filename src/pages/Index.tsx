import Header from '@/components/Header';
import HeroSection from '@/components/HeroSection';
import AboutSection from '@/components/AboutSection';
import FeaturesSection from '@/components/FeaturesSection';
import PropertiesSection from '@/components/PropertiesSection';
import CountriesSection from '@/components/CountriesSection';
import MapSection from '@/components/MapSection';
import TestimonialsSection from '@/components/TestimonialsSection';
import ConsultationCTA from '@/components/ConsultationCTA';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';

const Index = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <HeroSection />
        <AboutSection />
        <PropertiesSection />
        <FeaturesSection />
        <ConsultationCTA />
        <CountriesSection />
        <MapSection />
        <TestimonialsSection />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default Index;
