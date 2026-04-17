import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Bed, Bath, Maximize, ArrowRight, Heart } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { useFavorites } from '@/hooks/useFavorites';
import { useToast } from '@/hooks/use-toast';

const PropertiesSection = () => {
  const { t, language } = useLanguage();
  const [featured, setFeatured] = useState<any[]>([]);
  const { toggleFavorite, isFavorite, isLoggedIn } = useFavorites();
  const { toast } = useToast();

  useEffect(() => {
    supabase
      .from('properties')
      .select('*')
      .eq('featured', true)
      .eq('published', true)
      .limit(6)
      .then(({ data }) => { if (data) setFeatured(data); });
  }, []);

  const typeLabels: Record<string, string> = {
    villa: t('properties.villa'),
    apartment: t('properties.apartment'),
    land: t('properties.land'),
    house: t('properties.house'),
  };

  const getTitle = (p: any) => {
    const key = `title_${language}` as string;
    return p[key] || p.title_en;
  };

  return (
    <section className="py-20 bg-muted">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <h2 className="font-display text-3xl md:text-5xl font-bold text-foreground mb-3">{t('properties.title')}</h2>
          <p className="text-muted-foreground text-lg">{t('properties.subtitle')}</p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((prop, i) => (
            <motion.div
              key={prop.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-card rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow group"
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={prop.images?.[0] || '/placeholder.svg'}
                  alt={getTitle(prop)}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute top-3 start-3 bg-gold text-primary text-xs font-bold px-3 py-1 rounded-full">
                  {typeLabels[prop.type]}
                </div>
                <div className="absolute bottom-3 end-3 bg-primary/80 backdrop-blur text-primary-foreground text-sm font-bold px-3 py-1 rounded-full">
                  {prop.price}
                </div>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    if (!isLoggedIn) { toast({ title: t('favorites.loginRequired'), variant: 'destructive' }); return; }
                    toggleFavorite(prop.id);
                  }}
                  className="absolute top-3 end-3 bg-primary/60 backdrop-blur rounded-full p-2 hover:bg-primary transition-colors"
                >
                  <Heart className={`h-4 w-4 ${isFavorite(prop.id) ? 'fill-red-500 text-red-500' : 'text-white'}`} />
                </button>
              </div>
              <div className="p-5">
                <h3 className="font-display text-lg font-semibold text-card-foreground mb-1">{getTitle(prop)}</h3>
                <p className="text-xs text-muted-foreground mb-2">{prop.location}</p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  {prop.beds && (
                    <span className="flex items-center gap-1"><Bed className="h-4 w-4" /> {prop.beds} {t('properties.beds')}</span>
                  )}
                  {prop.baths && (
                    <span className="flex items-center gap-1"><Bath className="h-4 w-4" /> {prop.baths} {t('properties.baths')}</span>
                  )}
                  <span className="flex items-center gap-1"><Maximize className="h-4 w-4" /> {prop.area} {t('properties.area')}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="text-center mt-10">
          <Button asChild size="lg" className="bg-gold hover:bg-gold-dark text-primary rounded-full px-8">
            <Link to="/properties">
              {t('properties.viewAll')} <ArrowRight className="ms-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default PropertiesSection;
