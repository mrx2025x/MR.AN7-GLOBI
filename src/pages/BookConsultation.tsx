import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/i18n/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Calendar, Clock, User, Mail, Phone, CheckCircle, Briefcase } from 'lucide-react';

const consultationTypes = [
  { value: 'general', labelKey: 'booking.type.general' },
  { value: 'buying', labelKey: 'booking.type.buying' },
  { value: 'selling', labelKey: 'booking.type.selling' },
  { value: 'investment', labelKey: 'booking.type.investment' },
  { value: 'legal', labelKey: 'booking.type.legal' },
  { value: 'valuation', labelKey: 'booking.type.valuation' },
];

const timeSlots = [
  '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '12:00 PM', '12:30 PM', '01:00 PM', '01:30 PM', '02:00 PM', '02:30 PM',
  '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM',
];

const BookConsultation = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', phone: '', consultation_type: 'general',
    preferred_date: '', preferred_time: '', message: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.preferred_date || !form.preferred_time) {
      toast({ title: t('booking.fillRequired'), variant: 'destructive' });
      return;
    }
    setLoading(true);
    const { error } = await supabase.from('bookings').insert(form);
    setLoading(false);
    if (error) {
      toast({ title: t('booking.error'), description: error.message, variant: 'destructive' });
    } else {
      setSubmitted(true);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen">
        <Header />
        <main className="pt-20 pb-16">
          <div className="container mx-auto px-4 max-w-lg">
            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-20">
              <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="h-10 w-10 text-green-500" />
              </div>
              <h2 className="font-display text-3xl font-bold text-foreground mb-3">{t('booking.success')}</h2>
              <p className="text-muted-foreground mb-6">{t('booking.successDesc')}</p>
              <Button onClick={() => { setSubmitted(false); setForm({ name: '', email: '', phone: '', consultation_type: 'general', preferred_date: '', preferred_time: '', message: '' }); }} variant="outline">
                {t('booking.bookAnother')}
              </Button>
            </motion.div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-20">
        {/* Hero */}
        <section className="relative h-64 md:h-80 overflow-hidden">
          <img src="https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=1920&q=80" alt="Consultation" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-primary/80" />
          <div className="absolute inset-0 flex items-center justify-center text-center">
            <div>
              <h1 className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mb-3">{t('booking.title')}</h1>
              <p className="text-primary-foreground/70 text-lg">{t('booking.subtitle')}</p>
            </div>
          </div>
        </section>

        <div className="container mx-auto px-4 py-12 max-w-3xl">
          <motion.form
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleSubmit}
            className="bg-card border border-border rounded-2xl p-8 shadow-lg space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <Label className="flex items-center gap-1 mb-1.5"><User className="h-3.5 w-3.5" /> {t('booking.name')} *</Label>
                <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <Label className="flex items-center gap-1 mb-1.5"><Mail className="h-3.5 w-3.5" /> {t('booking.email')} *</Label>
                <Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div>
                <Label className="flex items-center gap-1 mb-1.5"><Phone className="h-3.5 w-3.5" /> {t('booking.phone')}</Label>
                <Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div>
                <Label className="flex items-center gap-1 mb-1.5"><Briefcase className="h-3.5 w-3.5" /> {t('booking.consultationType')} *</Label>
                <select value={form.consultation_type} onChange={e => setForm({ ...form, consultation_type: e.target.value })} className="w-full h-10 rounded-md border border-input bg-background px-3">
                  {consultationTypes.map(ct => (
                    <option key={ct.value} value={ct.value}>{t(ct.labelKey)}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label className="flex items-center gap-1 mb-1.5"><Calendar className="h-3.5 w-3.5" /> {t('booking.preferredDate')} *</Label>
                <Input type="date" value={form.preferred_date} onChange={e => setForm({ ...form, preferred_date: e.target.value })} min={new Date().toISOString().split('T')[0]} required />
              </div>
              <div>
                <Label className="flex items-center gap-1 mb-1.5"><Clock className="h-3.5 w-3.5" /> {t('booking.preferredTime')} *</Label>
                <select value={form.preferred_time} onChange={e => setForm({ ...form, preferred_time: e.target.value })} className="w-full h-10 rounded-md border border-input bg-background px-3" required>
                  <option value="">{t('booking.selectTime')}</option>
                  {timeSlots.map(ts => <option key={ts} value={ts}>{ts}</option>)}
                </select>
              </div>
            </div>
            <div>
              <Label className="mb-1.5 block">{t('booking.message')}</Label>
              <Textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} rows={4} placeholder={t('booking.messagePlaceholder')} />
            </div>
            <Button type="submit" disabled={loading} className="w-full bg-gold hover:bg-gold-dark text-primary py-6 text-lg rounded-full">
              {loading ? t('booking.submitting') : t('booking.submit')}
            </Button>
          </motion.form>
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default BookConsultation;
