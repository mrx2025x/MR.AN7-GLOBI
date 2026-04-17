import { motion } from 'framer-motion';
import { Globe, Users, Lightbulb, TrendingUp, Scale, ShieldCheck } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';

const FeaturesSection = () => {
  const { t } = useLanguage();

  const features = [
    { icon: Globe, title: t('features.global'), desc: t('features.global.desc') },
    { icon: Users, title: t('features.trusted'), desc: t('features.trusted.desc') },
    { icon: Lightbulb, title: t('features.expert'), desc: t('features.expert.desc') },
    { icon: TrendingUp, title: t('features.invest'), desc: t('features.invest.desc') },
    { icon: Scale, title: t('features.legal'), desc: t('features.legal.desc') },
    { icon: ShieldCheck, title: t('features.secure'), desc: t('features.secure.desc') },
  ];

  return (
    <section className="py-20 gradient-navy">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <h2 className="font-display text-3xl md:text-5xl font-bold text-primary-foreground mb-3">{t('features.title')}</h2>
          <p className="text-primary-foreground/60 text-lg">{t('features.subtitle')}</p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card rounded-xl p-6 hover:bg-white/12 transition-all group"
            >
              <div className="w-12 h-12 rounded-lg bg-gold/20 flex items-center justify-center mb-4 group-hover:bg-gold/30 transition-colors">
                <f.icon className="h-6 w-6 text-gold" />
              </div>
              <h3 className="font-display text-xl font-semibold text-primary-foreground mb-2">{f.title}</h3>
              <p className="text-primary-foreground/60 text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
