import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send, MessageCircle } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useSiteSettings } from '@/hooks/useSiteSettings';

const ContactPage = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const { settings } = useSiteSettings();
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const { error } = await supabase.from('messages').insert({
        name: form.name,
        email: form.email,
        phone: form.phone || null,
        message: form.message,
      });
      if (error) throw error;
      toast({ title: t('contact.success') });
      setForm({ name: '', email: '', phone: '', message: '' });
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
      setSending(false);
    }
  };

  const whatsappNumber = settings.whatsapp.replace(/[^0-9]/g, '');

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-20">
        <section className="relative h-64 md:h-80 overflow-hidden">
          <img src="https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=1920&q=80" alt="Contact" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-primary/80" />
          <div className="absolute inset-0 flex items-center justify-center text-center">
            <div>
              <h1 className="font-display text-4xl md:text-6xl font-bold text-primary-foreground mb-3">{t('contact.title')}</h1>
              <p className="text-primary-foreground/70 text-lg">{t('contact.subtitle')}</p>
            </div>
          </div>
        </section>

        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-12">
              <motion.form
                onSubmit={handleSubmit}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="space-y-5"
              >
                <Input placeholder={t('contact.name')} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength={100} className="h-12" />
                <Input type="email" placeholder={t('contact.email')} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required maxLength={255} className="h-12" />
                <Input type="tel" placeholder={t('contact.phone')} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} maxLength={20} className="h-12" />
                <Textarea placeholder={t('contact.message')} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required maxLength={1000} rows={5} />
                <Button type="submit" size="lg" disabled={sending} className="bg-gold hover:bg-gold-dark text-primary w-full rounded-full">
                  <Send className="me-2 h-5 w-5" /> {sending ? '...' : t('contact.send')}
                </Button>
              </motion.form>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="space-y-8"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0">
                    <Mail className="h-5 w-5 text-gold" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">{t('contact.email')}</h4>
                    <p className="text-muted-foreground">{settings.email_primary}</p>
                    {settings.email_secondary && <p className="text-muted-foreground text-sm">{settings.email_secondary}</p>}
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0">
                    <Phone className="h-5 w-5 text-gold" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">{t('contact.phone')}</h4>
                    <p className="text-muted-foreground">{settings.phone_primary}</p>
                    {settings.phone_secondary && <p className="text-muted-foreground text-sm">{settings.phone_secondary}</p>}
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0">
                    <MapPin className="h-5 w-5 text-gold" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">{t('contact.address')}</h4>
                    <p className="text-muted-foreground">{settings.address}</p>
                  </div>
                </div>

                {whatsappNumber && (
                  <a
                    href={`https://wa.me/${whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-4 rounded-full bg-[#25D366] hover:bg-[#1da851] text-white font-semibold transition-colors"
                  >
                    <MessageCircle className="h-5 w-5" />
                    {t('contact.whatsapp')}
                  </a>
                )}
              </motion.div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default ContactPage;
