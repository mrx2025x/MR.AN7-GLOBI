import { motion } from 'framer-motion';
import { useLanguage } from '@/i18n/LanguageContext';

const AboutSection = () => {
  const { t } = useLanguage();

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <span className="text-gold text-sm font-semibold tracking-widest uppercase">{t('about.subtitle')}</span>
            <h2 className="font-display text-3xl md:text-5xl font-bold text-foreground mt-2 mb-6">
              {t('about.title')}
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-4">{t('about.desc')}</p>
            <p className="text-muted-foreground leading-relaxed">{t('about.founded')}</p>

            <div className="grid grid-cols-2 gap-6 mt-8">
              <div className="p-4 rounded-lg border border-border bg-card">
                <h4 className="font-display text-lg font-semibold text-foreground mb-2">{t('about.vision')}</h4>
                <p className="text-sm text-muted-foreground">{t('about.vision.desc')}</p>
              </div>
              <div className="p-4 rounded-lg border border-border bg-card">
                <h4 className="font-display text-lg font-semibold text-foreground mb-2">{t('about.mission')}</h4>
                <p className="text-sm text-muted-foreground">{t('about.mission.desc')}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative"
          >
            <img
              src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=700&q=80"
              alt="MR.AN7 Office"
              className="rounded-2xl shadow-2xl w-full h-[400px] md:h-[500px] object-cover"
              loading="lazy"
            />
            <div className="absolute -bottom-6 -start-6 bg-gold text-primary p-6 rounded-xl shadow-xl">
              <div className="font-display text-3xl font-bold">15+</div>
              <div className="text-sm font-medium">{t('stats.years')}</div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
