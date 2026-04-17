import { motion } from 'framer-motion';
import { Star, Quote } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';

const testimonials = [
  {
    name: 'James Wilson', role: 'Investor, UK',
    text: 'MR.AN7 helped me find the perfect villa in Spain. Professional service from start to finish.',
    textAr: 'ساعدتني MR.AN7 في العثور على الفيلا المثالية في إسبانيا. خدمة احترافية من البداية إلى النهاية.',
    textRu: 'MR.AN7 помогла мне найти идеальную виллу в Испании. Профессиональный сервис от начала до конца.',
    textDe: 'MR.AN7 hat mir geholfen, die perfekte Villa in Spanien zu finden. Professioneller Service von Anfang bis Ende.',
  },
  {
    name: 'Sarah Ahmed', role: 'Business Owner, UAE',
    text: 'Outstanding investment opportunities. MR.AN7 made the entire process seamless and transparent.',
    textAr: 'فرص استثمارية رائعة. جعلت MR.AN7 العملية بأكملها سلسة وشفافة.',
    textRu: 'Отличные инвестиционные возможности. MR.AN7 сделала весь процесс простым и прозрачным.',
    textDe: 'Hervorragende Investitionsmöglichkeiten. MR.AN7 hat den gesamten Prozess nahtlos und transparent gestaltet.',
  },
  {
    name: 'Michael Chen', role: 'Tech Entrepreneur, Canada',
    text: 'Found my dream property in Toronto through MR.AN7. Their global network is unmatched.',
    textAr: 'وجدت عقار أحلامي في تورنتو من خلال MR.AN7. شبكتهم العالمية لا مثيل لها.',
    textRu: 'Нашел свою мечту в Торонто через MR.AN7. Их глобальная сеть не имеет аналогов.',
    textDe: 'Habe mein Traumobjekt in Toronto über MR.AN7 gefunden. Ihr globales Netzwerk ist unübertroffen.',
  },
];

const TestimonialsSection = () => {
  const { t, language } = useLanguage();

  const getText = (item: typeof testimonials[0]) => {
    const map: Record<string, string> = { en: item.text, ar: item.textAr, ru: item.textRu, de: item.textDe };
    return map[language] || item.text;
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
          <h2 className="font-display text-3xl md:text-5xl font-bold text-foreground mb-3">{t('testimonials.title')}</h2>
          <p className="text-muted-foreground text-lg">{t('testimonials.subtitle')}</p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((item, i) => (
            <motion.div
              key={item.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="bg-card rounded-xl p-6 shadow-md relative"
            >
              <Quote className="h-8 w-8 text-gold/30 absolute top-4 end-4" />
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, j) => (
                  <Star key={j} className="h-4 w-4 fill-gold text-gold" />
                ))}
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed mb-6">"{getText(item)}"</p>
              <div>
                <h4 className="font-semibold text-card-foreground">{item.name}</h4>
                <p className="text-xs text-muted-foreground">{item.role}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
