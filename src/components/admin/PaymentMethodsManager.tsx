import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Plus, Trash2, Edit, Save, X, CreditCard, QrCode, Bitcoin, Building } from 'lucide-react';

const typeOptions = [
  { value: 'crypto', label: 'عملة رقمية', icon: Bitcoin },
  { value: 'bank', label: 'تحويل بنكي', icon: Building },
  { value: 'qr_code', label: 'باركود / QR', icon: QrCode },
  { value: 'ewallet', label: 'محفظة إلكترونية', icon: CreditCard },
  { value: 'other', label: 'أخرى', icon: CreditCard },
];

const quickTemplates = [
  { name: 'Bitcoin (BTC)', type: 'crypto', currency: 'BTC' },
  { name: 'Ethereum (ETH)', type: 'crypto', currency: 'ETH' },
  { name: 'USDT (TRC20)', type: 'crypto', currency: 'USDT' },
  { name: 'USDT (ERC20)', type: 'crypto', currency: 'USDT' },
  { name: 'تحويل بنكي', type: 'bank', currency: 'USD' },
  { name: 'PayPal', type: 'ewallet', currency: 'USD' },
];

interface EditingMethod {
  id?: string;
  name: string;
  type: string;
  currency: string;
  wallet_address: string;
  bank_details: Record<string, string>;
  qr_code_url: string;
  icon_url: string;
  instructions: string;
  is_active: boolean;
  sort_order: number;
}

const emptyMethod: EditingMethod = {
  name: '', type: 'crypto', currency: '', wallet_address: '',
  bank_details: {}, qr_code_url: '', icon_url: '', instructions: '',
  is_active: true, sort_order: 0,
};

const PaymentMethodsManager = () => {
  const { toast } = useToast();
  const [methods, setMethods] = useState<any[]>([]);
  const [editing, setEditing] = useState<EditingMethod | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => { fetchMethods(); }, []);

  const fetchMethods = async () => {
    const { data } = await supabase.from('payment_methods').select('*').order('sort_order');
    if (data) setMethods(data);
  };

  const handleSave = async () => {
    if (!editing || !editing.name.trim()) {
      toast({ title: 'خطأ', description: 'يرجى إدخال اسم طريقة الدفع', variant: 'destructive' });
      return;
    }
    const { id, ...rest } = editing;
    const payload = {
      ...rest,
      bank_details: rest.bank_details && Object.keys(rest.bank_details).length > 0 ? rest.bank_details : null,
      wallet_address: rest.wallet_address || null,
      qr_code_url: rest.qr_code_url || null,
      icon_url: rest.icon_url || null,
      instructions: rest.instructions || null,
      currency: rest.currency || null,
    };
    try {
      if (id) {
        const { error } = await supabase.from('payment_methods').update(payload).eq('id', id);
        if (error) throw error;
        toast({ title: '✅ تم تحديث طريقة الدفع' });
      } else {
        const { error } = await supabase.from('payment_methods').insert(payload);
        if (error) throw error;
        toast({ title: '✅ تمت إضافة طريقة الدفع' });
      }
      setEditing(null);
      fetchMethods();
    } catch (err: any) {
      toast({ title: 'خطأ', description: err.message, variant: 'destructive' });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل تريد حذف طريقة الدفع هذه؟')) return;
    await supabase.from('payment_methods').delete().eq('id', id);
    fetchMethods();
    toast({ title: 'تم الحذف' });
  };

  const toggleActive = async (id: string, current: boolean) => {
    await supabase.from('payment_methods').update({ is_active: !current }).eq('id', id);
    fetchMethods();
  };

  const handleQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0] || !editing) return;
    setUploading(true);
    const file = e.target.files[0];
    const fileName = `qr-${Date.now()}.${file.name.split('.').pop()}`;
    const { error } = await supabase.storage.from('property-images').upload(fileName, file);
    if (!error) {
      const { data: urlData } = supabase.storage.from('property-images').getPublicUrl(fileName);
      setEditing({ ...editing, qr_code_url: urlData.publicUrl });
      toast({ title: '✅ تم رفع الصورة' });
    } else {
      toast({ title: 'خطأ في الرفع', description: error.message, variant: 'destructive' });
    }
    setUploading(false);
  };

  const startFromTemplate = (tpl: typeof quickTemplates[0]) => {
    setEditing({ ...emptyMethod, name: tpl.name, type: tpl.type, currency: tpl.currency });
  };

  const getTypeIcon = (type: string) => {
    const opt = typeOptions.find(t => t.value === type);
    return opt ? <opt.icon className="h-4 w-4" /> : <CreditCard className="h-4 w-4" />;
  };

  // ─── Edit Form ───
  if (editing) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-lg">
            {editing.id ? '✏️ تعديل طريقة الدفع' : '➕ إضافة طريقة دفع جديدة'}
            <Button variant="ghost" size="icon" onClick={() => setEditing(null)}><X className="h-5 w-5" /></Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <Label className="text-sm font-medium">الاسم *</Label>
              <Input value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} placeholder="مثال: Bitcoin (BTC)" className="mt-1" />
            </div>
            <div>
              <Label className="text-sm font-medium">النوع *</Label>
              <select value={editing.type} onChange={e => setEditing({ ...editing, type: e.target.value })} className="w-full h-10 mt-1 rounded-md border border-input bg-background px-3 text-sm">
                {typeOptions.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div>
              <Label className="text-sm font-medium">العملة</Label>
              <Input value={editing.currency} onChange={e => setEditing({ ...editing, currency: e.target.value })} placeholder="BTC, USDT, USD..." className="mt-1" />
            </div>
          </div>

          {/* Wallet Address - for crypto & ewallet */}
          {(editing.type === 'crypto' || editing.type === 'ewallet') && (
            <div>
              <Label className="text-sm font-medium">عنوان المحفظة / الحساب</Label>
              <Input value={editing.wallet_address} onChange={e => setEditing({ ...editing, wallet_address: e.target.value })} placeholder="الصق عنوان المحفظة هنا..." className="mt-1 font-mono text-sm" dir="ltr" />
            </div>
          )}

          {/* Bank Details */}
          {editing.type === 'bank' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 bg-muted/50 rounded-lg">
              <div>
                <Label className="text-sm">اسم البنك</Label>
                <Input value={editing.bank_details?.bank_name || ''} onChange={e => setEditing({ ...editing, bank_details: { ...editing.bank_details, bank_name: e.target.value } })} className="mt-1" />
              </div>
              <div>
                <Label className="text-sm">اسم صاحب الحساب</Label>
                <Input value={editing.bank_details?.account_name || ''} onChange={e => setEditing({ ...editing, bank_details: { ...editing.bank_details, account_name: e.target.value } })} className="mt-1" />
              </div>
              <div>
                <Label className="text-sm">رقم الحساب / IBAN</Label>
                <Input value={editing.bank_details?.account_number || ''} onChange={e => setEditing({ ...editing, bank_details: { ...editing.bank_details, account_number: e.target.value } })} className="mt-1" dir="ltr" />
              </div>
              <div>
                <Label className="text-sm">SWIFT / BIC</Label>
                <Input value={editing.bank_details?.swift || ''} onChange={e => setEditing({ ...editing, bank_details: { ...editing.bank_details, swift: e.target.value } })} className="mt-1" dir="ltr" />
              </div>
            </div>
          )}

          {/* QR Code */}
          <div>
            <Label className="text-sm font-medium">صورة QR / باركود</Label>
            <div className="flex gap-2 items-center mt-1">
              <Input type="file" accept="image/*" onChange={handleQrUpload} disabled={uploading} className="flex-1" />
              {uploading && <span className="text-sm text-muted-foreground animate-pulse">جاري الرفع...</span>}
            </div>
            {editing.qr_code_url && (
              <div className="mt-2 relative inline-block">
                <img src={editing.qr_code_url} alt="QR" className="w-28 h-28 object-contain border rounded-lg" />
                <button onClick={() => setEditing({ ...editing, qr_code_url: '' })} className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1"><X className="h-3 w-3" /></button>
              </div>
            )}
          </div>

          {/* Instructions */}
          <div>
            <Label className="text-sm font-medium">تعليمات للعميل (اختياري)</Label>
            <Textarea value={editing.instructions} onChange={e => setEditing({ ...editing, instructions: e.target.value })} rows={2} placeholder="أي ملاحظات أو تعليمات..." className="mt-1" />
          </div>

          {/* Sort & Active */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Label className="text-sm">الترتيب:</Label>
              <Input type="number" value={editing.sort_order} onChange={e => setEditing({ ...editing, sort_order: Number(e.target.value) })} className="w-20" />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <Switch checked={editing.is_active} onCheckedChange={v => setEditing({ ...editing, is_active: v })} />
              <span className="text-sm">مفعّل</span>
            </label>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Button onClick={handleSave} className="bg-gold hover:bg-gold/90 text-primary"><Save className="h-4 w-4 me-1" /> حفظ</Button>
            <Button variant="outline" onClick={() => setEditing(null)}>إلغاء</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // ─── List View ───
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">💳 طرق الدفع ({methods.length})</h2>
        <Button onClick={() => setEditing({ ...emptyMethod })} className="bg-gold hover:bg-gold/90 text-primary">
          <Plus className="h-4 w-4 me-1" /> إضافة يدوي
        </Button>
      </div>

      {/* Quick Add Templates */}
      {methods.length < 10 && (
        <Card>
          <CardContent className="p-4">
            <p className="text-sm font-medium text-muted-foreground mb-3">⚡ إضافة سريعة:</p>
            <div className="flex flex-wrap gap-2">
              {quickTemplates.map((tpl, i) => (
                <Button key={i} variant="outline" size="sm" onClick={() => startFromTemplate(tpl)} className="text-xs">
                  {getTypeIcon(tpl.type)}
                  <span className="ms-1">{tpl.name}</span>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Methods List */}
      {methods.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <CreditCard className="h-10 w-10 mx-auto mb-3 opacity-50" />
            <p className="text-lg font-medium mb-1">لا توجد طرق دفع بعد</p>
            <p className="text-sm">استخدم الإضافة السريعة أعلاه أو أضف يدوياً</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {methods.map(m => (
            <Card key={m.id} className={`transition-opacity ${!m.is_active ? 'opacity-60' : ''}`}>
              <CardContent className="p-4 flex items-center gap-4">
                {/* Icon */}
                <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                  {m.icon_url ? <img src={m.icon_url} alt="" className="w-8 h-8 rounded object-contain" /> : getTypeIcon(m.type)}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{m.name}</span>
                    {m.currency && <Badge variant="secondary" className="text-xs">{m.currency}</Badge>}
                    <Badge variant="outline" className="text-xs">{typeOptions.find(t => t.value === m.type)?.label || m.type}</Badge>
                  </div>
                  {m.wallet_address && <p className="text-xs text-muted-foreground font-mono truncate mt-0.5" dir="ltr">{m.wallet_address}</p>}
                  {m.type === 'bank' && m.bank_details?.bank_name && <p className="text-xs text-muted-foreground mt-0.5">{m.bank_details.bank_name}</p>}
                </div>

                {/* Controls */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Switch checked={m.is_active} onCheckedChange={() => toggleActive(m.id, m.is_active)} />
                  <Button variant="ghost" size="icon" onClick={() => setEditing({ ...m, bank_details: m.bank_details || {} })}><Edit className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(m.id)} className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default PaymentMethodsManager;
