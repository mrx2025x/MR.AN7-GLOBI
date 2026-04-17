import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/i18n/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Bitcoin, Building, QrCode, CreditCard, Copy, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

const typeIcons: Record<string, any> = {
  crypto: Bitcoin,
  bank: Building,
  qr_code: QrCode,
  ewallet: CreditCard,
  other: CreditCard,
};

const typeLabels: Record<string, string> = {
  crypto: 'Cryptocurrency',
  bank: 'Bank Transfer',
  qr_code: 'QR Code',
  ewallet: 'E-Wallet',
  other: 'Other',
};

const PaymentMethods = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [methods, setMethods] = useState<any[]>([]);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    supabase.from('payment_methods').select('*').eq('is_active', true).order('sort_order')
      .then(({ data }) => { if (data) setMethods(data); });
  }, []);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    toast({ title: t('payment.copied') });
    setTimeout(() => setCopied(null), 2000);
  };

  const grouped = methods.reduce((acc: Record<string, any[]>, m) => {
    acc[m.type] = acc[m.type] || [];
    acc[m.type].push(m);
    return acc;
  }, {});

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-20">
        {/* Hero */}
        <section className="relative h-64 md:h-80 overflow-hidden">
          <img src="https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=1920&q=80" alt="Payment" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-primary/80" />
          <div className="absolute inset-0 flex items-center justify-center text-center">
            <div>
              <h1 className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mb-3">{t('payment.title')}</h1>
              <p className="text-primary-foreground/70 text-lg">{t('payment.subtitle')}</p>
            </div>
          </div>
        </section>

        <div className="container mx-auto px-4 py-12 max-w-4xl">
          {Object.entries(grouped).map(([type, items]: [string, any[]], gi) => {
            const Icon = typeIcons[type] || CreditCard;
            return (
              <motion.div
                key={type}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: gi * 0.1 }}
                className="mb-10"
              >
                <h2 className="font-display text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
                  <Icon className="h-6 w-6 text-gold" />
                  {typeLabels[type] || type}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {items.map((m: any, i: number) => (
                    <Card key={m.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          {m.icon_url ? (
                            <img src={m.icon_url} alt="" className="w-12 h-12 rounded-lg object-contain flex-shrink-0" />
                          ) : (
                            <div className="w-12 h-12 rounded-lg bg-gold/10 flex items-center justify-center flex-shrink-0">
                              <Icon className="h-6 w-6 text-gold" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-lg text-foreground">{m.name}</h3>
                            {m.currency && <Badge variant="outline" className="mt-1">{m.currency}</Badge>}
                          </div>
                        </div>

                        {m.wallet_address && (
                          <div className="mt-4 bg-muted/50 rounded-lg p-3">
                            <p className="text-xs text-muted-foreground mb-1">{t('payment.address')}</p>
                            <div className="flex items-center gap-2">
                              <code className="text-sm font-mono break-all flex-1">{m.wallet_address}</code>
                              <Button size="sm" variant="ghost" onClick={() => copyToClipboard(m.wallet_address, m.id)} className="flex-shrink-0">
                                {copied === m.id ? <CheckCircle className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                              </Button>
                            </div>
                          </div>
                        )}

                        {m.type === 'bank' && m.bank_details && (
                          <div className="mt-4 space-y-2 bg-muted/50 rounded-lg p-3 text-sm">
                            {m.bank_details.bank_name && <p><span className="text-muted-foreground">{t('payment.bankName')}:</span> <span className="font-medium">{m.bank_details.bank_name}</span></p>}
                            {m.bank_details.account_name && <p><span className="text-muted-foreground">{t('payment.accountName')}:</span> <span className="font-medium">{m.bank_details.account_name}</span></p>}
                            {m.bank_details.account_number && (
                              <div className="flex items-center justify-between">
                                <p><span className="text-muted-foreground">{t('payment.accountNumber')}:</span> <span className="font-mono font-medium">{m.bank_details.account_number}</span></p>
                                <Button size="sm" variant="ghost" onClick={() => copyToClipboard(m.bank_details.account_number, m.id)}>
                                  {copied === m.id ? <CheckCircle className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
                                </Button>
                              </div>
                            )}
                            {m.bank_details.swift && <p><span className="text-muted-foreground">SWIFT:</span> <span className="font-mono font-medium">{m.bank_details.swift}</span></p>}
                          </div>
                        )}

                        {m.qr_code_url && (
                          <div className="mt-4 flex justify-center">
                            <img src={m.qr_code_url} alt="QR Code" className="w-40 h-40 object-contain rounded-lg border" />
                          </div>
                        )}

                        {m.instructions && (
                          <p className="mt-4 text-sm text-muted-foreground bg-muted/30 rounded-lg p-3">{m.instructions}</p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </motion.div>
            );
          })}

          {methods.length === 0 && (
            <div className="text-center py-20">
              <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-display text-xl font-semibold text-foreground mb-2">{t('payment.noMethods')}</h3>
              <p className="text-muted-foreground">{t('payment.noMethodsDesc')}</p>
            </div>
          )}
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default PaymentMethods;
