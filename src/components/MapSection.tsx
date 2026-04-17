import { useEffect, useState, lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/i18n/LanguageContext';
import { supabase } from '@/integrations/supabase/client';

const MapContent = lazy(() => import('./MapContent'));

const MapSection = () => {
  const { t } = useLanguage();
  const [properties, setProperties] = useState<any[]>([]);

  useEffect(() => {
    supabase
      .from('properties')
      .select('*')
      .eq('published', true)
      .then(({ data }) => { if (data) setProperties(data); });
  }, []);

  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <h2 className="font-display text-3xl md:text-5xl font-bold text-foreground mb-3">
            {t('map.title')}
          </h2>
          <p className="text-muted-foreground text-lg">{t('map.subtitle')}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="rounded-2xl overflow-hidden shadow-2xl border border-border"
          style={{ height: '500px' }}
        >
          <Suspense fallback={<div className="h-full w-full bg-muted flex items-center justify-center text-muted-foreground">Loading map...</div>}>
            <MapContent properties={properties} />
          </Suspense>
        </motion.div>
      </div>
    </section>
  );
};

export default MapSection;
