import { motion } from 'framer-motion';
import { Target, Eye, Award, Users, Globe, TrendingUp } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';

const AboutPage = () => {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-20">
        {/* Hero */}
        <section className="relative h-64 md:h-80 overflow-hidden">
          <img src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1920&q=80" alt="About" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-primary/80" />
          <div className="absolute inset-0 flex items-center justify-center text-center">
            <div>
              <h1 className="font-display text-4xl md:text-6xl font-bold text-primary-foreground mb-3">{t('about.title')}</h1>
              <p className="text-primary-foreground/70 text-lg">{t('about.subtitle')}</p>
            </div>
          </div>
        </section>

        {/* Story */}
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
                <h2 className="font-display text-3xl font-bold text-foreground mb-6">{t('about.title')}</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">{t('about.desc')}</p>
                <p className="text-muted-foreground leading-relaxed">{t('about.founded')}</p>
              </motion.div>
              <motion.img
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                src="https://images.unsplash.com/photo-1497366216548-37526070297c?w=700&q=80"
                alt="Our Team"
                className="rounded-2xl shadow-xl h-[400px] object-cover w-full"
                loading="lazy"
              />
            </div>
          </div>
        </section>

        {/* Vision & Mission */}
        <section className="py-20 gradient-navy">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-8">
              <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="glass-card rounded-xl p-8">
                <Eye className="h-10 w-10 text-gold mb-4" />
                <h3 className="font-display text-2xl font-bold text-primary-foreground mb-4">{t('about.vision')}</h3>
                <p className="text-primary-foreground/70 leading-relaxed">{t('about.vision.desc')}</p>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.15 }} className="glass-card rounded-xl p-8">
                <Target className="h-10 w-10 text-gold mb-4" />
                <h3 className="font-display text-2xl font-bold text-primary-foreground mb-4">{t('about.mission')}</h3>
                <p className="text-primary-foreground/70 leading-relaxed">{t('about.mission.desc')}</p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              {[
                { icon: Globe, value: '30+', label: t('stats.countries') },
                { icon: TrendingUp, value: '500+', label: t('stats.properties') },
                { icon: Users, value: '10K+', label: t('stats.clients') },
                { icon: Award, value: '15+', label: t('stats.years') },
              ].map((s, i) => (
                <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                  <s.icon className="h-8 w-8 text-gold mx-auto mb-3" />
                  <div className="font-display text-3xl font-bold text-foreground">{s.value}</div>
                  <div className="text-sm text-muted-foreground mt-1">{s.label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default AboutPage;
