import { useState, useEffect } from 'react';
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import {
  Users, MapPin, DollarSign, Percent, CheckCircle,
  Upload, FileText, PenTool, User, Mail, Phone, Globe, ArrowRight
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface PartnershipProperty {
  id: string;
  title_en: string;
  title_ar: string | null;
  title_ru: string | null;
  title_de: string | null;
  description_en: string | null;
  description_ar: string | null;
  description_ru: string | null;
  description_de: string | null;
  type: string;
  location: string;
  country: string;
  total_price: number;
  currency: string;
  total_shares: number;
  available_shares: number;
  min_share_percent: number;
  max_share_percent: number;
  images: string[];
  status: string;
}

const Partnerships = () => {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const [properties, setProperties] = useState<PartnershipProperty[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<PartnershipProperty | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    full_name: '', country: '', whatsapp_number: '', email: '',
    share_percent: 0, notes: '',
  });
  const [idDocUrl, setIdDocUrl] = useState('');
  const [signatureUrl, setSignatureUrl] = useState('');

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    const { data } = await supabase
      .from('partnership_properties')
      .select('*')
      .eq('status', 'open')
      .order('created_at', { ascending: false });
    if (data) setProperties(data as PartnershipProperty[]);
  };

  const getTitle = (p: PartnershipProperty) => {
    const map: Record<string, string | null> = { en: p.title_en, ar: p.title_ar, ru: p.title_ru, de: p.title_de };
    return map[language] || p.title_en;
  };

  const getDesc = (p: PartnershipProperty) => {
    const map: Record<string, string | null> = { en: p.description_en, ar: p.description_ar, ru: p.description_ru, de: p.description_de };
    return map[language] || p.description_en || '';
  };

  const typeLabels: Record<string, string> = {
    property: t('partnership.type.property'),
    villa: t('partnership.type.villa'),
    apartment: t('partnership.type.apartment'),
    land: t('partnership.type.land'),
    house: t('partnership.type.house'),
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'id' | 'signature') => {
    if (!e.target.files?.[0]) return;
    setUploading(true);
    const file = e.target.files[0];
    const ext = file.name.split('.').pop();
    const path = `${type}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from('partnership-docs').upload(path, file);
    if (error) {
      toast({ title: t('partnership.uploadError'), variant: 'destructive' });
    } else {
      const { data: urlData } = supabase.storage.from('partnership-docs').getPublicUrl(path);
      if (type === 'id') setIdDocUrl(urlData.publicUrl);
      else setSignatureUrl(urlData.publicUrl);
      toast({ title: t('partnership.uploadSuccess') });
    }
    setUploading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProperty) return;
    if (!form.full_name || !form.email || !form.whatsapp_number || !form.share_percent) {
      toast({ title: t('partnership.fillRequired'), variant: 'destructive' });
      return;
    }
    if (form.share_percent < selectedProperty.min_share_percent || form.share_percent > selectedProperty.max_share_percent) {
      toast({ title: t('partnership.invalidPercent'), variant: 'destructive' });
      return;
    }
    if (form.share_percent > selectedProperty.available_shares) {
      toast({ title: t('partnership.exceedsAvailable'), variant: 'destructive' });
      return;
    }

    setLoading(true);
    const investmentAmount = (selectedProperty.total_price * form.share_percent) / 100;
    const { error } = await supabase.from('partnership_applications').insert({
      property_id: selectedProperty.id,
      full_name: form.full_name,
      country: form.country,
      whatsapp_number: form.whatsapp_number,
      email: form.email,
      share_percent: form.share_percent,
      investment_amount: investmentAmount,
      id_document_url: idDocUrl || null,
      signature_url: signatureUrl || null,
      notes: form.notes || null,
    });
    setLoading(false);

    if (error) {
      toast({ title: t('partnership.submitError'), description: error.message, variant: 'destructive' });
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
              <h2 className="font-display text-3xl font-bold text-foreground mb-3">{t('partnership.success')}</h2>
              <p className="text-muted-foreground mb-6">{t('partnership.successDesc')}</p>
              <Button onClick={() => { setSubmitted(false); setSelectedProperty(null); setForm({ full_name: '', country: '', whatsapp_number: '', email: '', share_percent: 0, notes: '' }); setIdDocUrl(''); setSignatureUrl(''); }} variant="outline">
                {t('partnership.applyAnother')}
              </Button>
            </motion.div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Application Form
  if (selectedProperty) {
    const investmentAmount = (selectedProperty.total_price * form.share_percent) / 100;
    const takenShares = selectedProperty.total_shares - selectedProperty.available_shares;

    return (
      <div className="min-h-screen">
        <Header />
        <main className="pt-20 pb-16">
          <section className="relative h-48 md:h-64 overflow-hidden">
            <img src={selectedProperty.images?.[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1920&q=80'} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-primary/80" />
            <div className="absolute inset-0 flex items-center justify-center text-center">
              <div>
                <h1 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground mb-2">{t('partnership.applyTitle')}</h1>
                <p className="text-primary-foreground/70">{getTitle(selectedProperty)}</p>
              </div>
            </div>
          </section>

          <div className="container mx-auto px-4 py-10 max-w-4xl">
            <div className="grid md:grid-cols-3 gap-8">
              {/* Property Summary */}
              <Card className="md:col-span-1 h-fit sticky top-24">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">{t('partnership.propertySummary')}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">{t('partnership.totalPrice')}</span><span className="font-bold">{selectedProperty.currency} {selectedProperty.total_price.toLocaleString()}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">{t('partnership.available')}</span><span className="font-bold text-green-600">{selectedProperty.available_shares}%</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">{t('partnership.minMax')}</span><span>{selectedProperty.min_share_percent}% - {selectedProperty.max_share_percent}%</span></div>
                  <Progress value={takenShares} className="h-2" />
                  <p className="text-xs text-muted-foreground text-center">{takenShares}% {t('partnership.taken')}</p>
                  {form.share_percent > 0 && (
                    <div className="border-t pt-3 mt-3">
                      <div className="flex justify-between font-semibold"><span>{t('partnership.yourShare')}</span><span>{form.share_percent}%</span></div>
                      <div className="flex justify-between text-gold font-bold mt-1"><span>{t('partnership.yourInvestment')}</span><span>{selectedProperty.currency} {investmentAmount.toLocaleString()}</span></div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Application Form */}
              <motion.form
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                onSubmit={handleSubmit}
                className="md:col-span-2 bg-card border border-border rounded-2xl p-6 md:p-8 shadow-lg space-y-5"
              >
                <h3 className="font-display text-xl font-bold mb-2">{t('partnership.investorInfo')}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="flex items-center gap-1 mb-1.5"><User className="h-3.5 w-3.5" /> {t('partnership.fullName')} *</Label>
                    <Input value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} required />
                  </div>
                  <div>
                    <Label className="flex items-center gap-1 mb-1.5"><Mail className="h-3.5 w-3.5" /> {t('partnership.email')} *</Label>
                    <Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                  </div>
                  <div>
                    <Label className="flex items-center gap-1 mb-1.5"><Phone className="h-3.5 w-3.5" /> {t('partnership.whatsapp')} *</Label>
                    <Input value={form.whatsapp_number} onChange={e => setForm({ ...form, whatsapp_number: e.target.value })} placeholder="+1234567890" required />
                  </div>
                  <div>
                    <Label className="flex items-center gap-1 mb-1.5"><Globe className="h-3.5 w-3.5" /> {t('partnership.country')} *</Label>
                    <Input value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} required />
                  </div>
                </div>

                <div>
                  <Label className="flex items-center gap-1 mb-1.5"><Percent className="h-3.5 w-3.5" /> {t('partnership.sharePercent')} * ({selectedProperty.min_share_percent}% - {selectedProperty.max_share_percent}%)</Label>
                  <Input
                    type="number"
                    min={selectedProperty.min_share_percent}
                    max={Math.min(selectedProperty.max_share_percent, selectedProperty.available_shares)}
                    step={1}
                    value={form.share_percent || ''}
                    onChange={e => setForm({ ...form, share_percent: Number(e.target.value) })}
                    required
                  />
                  {form.share_percent > 0 && (
                    <p className="text-sm text-gold mt-1 font-medium">
                      {t('partnership.investmentAmount')}: {selectedProperty.currency} {investmentAmount.toLocaleString()}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="flex items-center gap-1 mb-1.5"><FileText className="h-3.5 w-3.5" /> {t('partnership.idDocument')}</Label>
                    <Input type="file" accept="image/*,.pdf" onChange={e => handleFileUpload(e, 'id')} disabled={uploading} />
                    {idDocUrl && <p className="text-xs text-green-600 mt-1">✓ {t('partnership.uploaded')}</p>}
                  </div>
                  <div>
                    <Label className="flex items-center gap-1 mb-1.5"><PenTool className="h-3.5 w-3.5" /> {t('partnership.signature')}</Label>
                    <Input type="file" accept="image/*,.pdf" onChange={e => handleFileUpload(e, 'signature')} disabled={uploading} />
                    {signatureUrl && <p className="text-xs text-green-600 mt-1">✓ {t('partnership.uploaded')}</p>}
                  </div>
                </div>

                <div>
                  <Label className="mb-1.5 block">{t('partnership.notes')}</Label>
                  <Textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={3} placeholder={t('partnership.notesPlaceholder')} />
                </div>

                <div className="flex gap-3">
                  <Button type="button" variant="outline" onClick={() => setSelectedProperty(null)} className="flex-1">
                    {t('partnership.back')}
                  </Button>
                  <Button type="submit" disabled={loading || uploading} className="flex-1 bg-gold hover:bg-gold-dark text-primary py-6 text-lg rounded-full">
                    {loading ? t('partnership.submitting') : t('partnership.submit')}
                  </Button>
                </div>
              </motion.form>
            </div>
          </div>
        </main>
        <Footer />
        <WhatsAppButton />
      </div>
    );
  }

  // Properties List
  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-20">
        <section className="relative h-64 md:h-80 overflow-hidden">
          <img src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1920&q=80" alt="Partnership" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-primary/80" />
          <div className="absolute inset-0 flex items-center justify-center text-center">
            <div>
              <h1 className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mb-3">{t('partnership.title')}</h1>
              <p className="text-primary-foreground/70 text-lg max-w-2xl mx-auto">{t('partnership.subtitle')}</p>
            </div>
          </div>
        </section>

        <div className="container mx-auto px-4 py-12">
          {properties.length === 0 ? (
            <div className="text-center py-20">
              <Users className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">{t('partnership.noProperties')}</h3>
              <p className="text-muted-foreground">{t('partnership.noPropertiesDesc')}</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((p, i) => {
                const taken = p.total_shares - p.available_shares;
                return (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <Card className="overflow-hidden hover:shadow-xl transition-shadow group">
                      <div className="relative h-48 overflow-hidden">
                        <img src={p.images?.[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&q=80'} alt={getTitle(p) || ''} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <Badge className="absolute top-3 start-3 bg-gold text-primary">{typeLabels[p.type] || p.type}</Badge>
                        <Badge className="absolute top-3 end-3 bg-green-600 text-white">{p.available_shares}% {t('partnership.availableBadge')}</Badge>
                      </div>
                      <CardContent className="p-5 space-y-3">
                        <h3 className="font-display text-lg font-bold line-clamp-1">{getTitle(p)}</h3>
                        <div className="flex items-center gap-1 text-muted-foreground text-sm">
                          <MapPin className="h-3.5 w-3.5" /> {p.location}, {p.country}
                        </div>
                        <div className="flex items-center gap-1 text-gold font-bold text-lg">
                          <DollarSign className="h-4 w-4" /> {p.currency} {p.total_price.toLocaleString()}
                        </div>
                        <div>
                          <div className="flex justify-between text-xs text-muted-foreground mb-1">
                            <span>{t('partnership.sharesTaken')}: {taken}%</span>
                            <span>{t('partnership.available')}: {p.available_shares}%</span>
                          </div>
                          <Progress value={taken} className="h-2" />
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2">{getDesc(p)}</p>
                        <Button onClick={() => setSelectedProperty(p)} className="w-full bg-gold hover:bg-gold-dark text-primary rounded-full">
                          {t('partnership.applyNow')} <ArrowRight className="ms-2 h-4 w-4" />
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default Partnerships;
