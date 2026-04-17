import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Calendar, ArrowRight, Clock, Shield, Globe } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { Button } from '@/components/ui/button';

const ConsultationCTA = () => {
  const { t } = useLanguage();

  const benefits = [
    { icon: Clock, labelKey: 'consultation.benefit1' },
    { icon: Shield, labelKey: 'consultation.benefit2' },
    { icon: Globe, labelKey: 'consultation.benefit3' },
  ];

  return (
    <section className="py-20 relative overflow-hidden">
      <div className="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1920&q=80"
          alt="Consultation"
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/95 via-primary/85 to-primary/70" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <span className="inline-flex items-center gap-2 text-gold font-body text-sm tracking-widest uppercase mb-4 border border-gold/30 px-4 py-1.5 rounded-full">
              <Calendar className="h-4 w-4" />
              {t('consultation.badge')}
            </span>
            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-primary-foreground mb-5 leading-tight">
              {t('consultation.title')}
            </h2>
            <p className="text-primary-foreground/75 text-lg mb-8 leading-relaxed max-w-lg">
              {t('consultation.desc')}
            </p>

            <div className="space-y-4 mb-8">
              {benefits.map((b, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.2 + i * 0.15 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0">
                    <b.icon className="h-5 w-5 text-gold" />
                  </div>
                  <span className="text-primary-foreground/90 font-medium">{t(b.labelKey)}</span>
                </motion.div>
              ))}
            </div>

            <Button asChild size="lg" className="bg-gold hover:bg-gold-dark text-primary font-semibold px-8 rounded-full text-lg">
              <Link to="/book-consultation">
                {t('consultation.cta')} <ArrowRight className="ms-2 h-5 w-5" />
              </Link>
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="hidden md:block"
          >
            <div className="bg-primary-foreground/10 backdrop-blur-sm border border-primary-foreground/20 rounded-2xl p-8 text-center">
              <div className="w-20 h-20 rounded-full bg-gold/20 flex items-center justify-center mx-auto mb-6">
                <Calendar className="h-10 w-10 text-gold" />
              </div>
              <h3 className="font-display text-2xl font-bold text-primary-foreground mb-3">
                {t('consultation.cardTitle')}
              </h3>
              <p className="text-primary-foreground/70 mb-6">
                {t('consultation.cardDesc')}
              </p>
              <div className="grid grid-cols-2 gap-4 text-primary-foreground/80 text-sm">
                {['consultation.step1', 'consultation.step2', 'consultation.step3', 'consultation.step4'].map((key, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-gold/30 text-gold text-xs flex items-center justify-center font-bold">{i + 1}</span>
                    {t(key)}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ConsultationCTA;
