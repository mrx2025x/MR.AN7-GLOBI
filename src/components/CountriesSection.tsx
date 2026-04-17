import { motion } from 'framer-motion';
import { useLanguage } from '@/i18n/LanguageContext';
import { countries } from '@/data/properties';
import { Language } from '@/i18n/translations';

const CountriesSection = () => {
  const { t, language } = useLanguage();

  const getCountryName = (c: typeof countries[0]) => {
    const map: Record<Language, string> = {
      en: c.name, ar: c.nameAr, ru: c.nameRu, de: c.nameDe,
    };
    return map[language] || c.name;
  };

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <h2 className="font-display text-3xl md:text-5xl font-bold text-foreground mb-3">{t('countries.title')}</h2>
          <p className="text-muted-foreground text-lg">{t('countries.subtitle')}</p>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {countries.map((c, i) => (
            <motion.div
              key={c.name}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="relative group rounded-xl overflow-hidden h-40 md:h-52 cursor-pointer"
            >
              <img
                src={c.image}
                alt={c.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent" />
              <div className="absolute bottom-3 start-3 end-3">
                <h3 className="font-display text-lg font-semibold text-white">{getCountryName(c)}</h3>
                <p className="text-white/70 text-sm">{c.count} {t('stats.properties')}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CountriesSection;
