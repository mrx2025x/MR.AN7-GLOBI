import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAdmin } from '@/hooks/useAdmin';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Building2, MessageSquare, LogOut, Plus, Trash2, Edit, Eye, EyeOff,
  Star, StarOff, Image, Save, X, Settings, Phone, Mail, MapPin,
  CreditCard, Globe, Users, BarChart3, RefreshCw, Bell, CalendarDays, Wallet, Video
} from 'lucide-react';
import PaymentMethodsManager from '@/components/admin/PaymentMethodsManager';
import BookingsManager from '@/components/admin/BookingsManager';
import PartnershipManager from '@/components/admin/PartnershipManager';
import VideosManager from '@/components/admin/VideosManager';

interface PropertyForm {
  id?: string;
  type: string;
  price: string;
  price_number: number | null;
  title_en: string;
  title_ar: string;
  title_ru: string;
  title_de: string;
  description_en: string;
  description_ar: string;
  description_ru: string;
  description_de: string;
  location: string;
  country: string;
  beds: number | null;
  baths: number | null;
  area: number;
  images: string[];
  featured: boolean;
  published: boolean;
}

const emptyForm: PropertyForm = {
  type: 'villa', price: '', price_number: null,
  title_en: '', title_ar: '', title_ru: '', title_de: '',
  description_en: '', description_ar: '', description_ru: '', description_de: '',
  location: '', country: '', beds: null, baths: null, area: 0,
  images: [], featured: false, published: true,
};

interface SiteSettings {
  phone_primary: string;
  phone_secondary: string;
  whatsapp: string;
  email_primary: string;
  email_secondary: string;
  address: string;
  facebook: string;
  instagram: string;
  twitter: string;
  linkedin: string;
  youtube: string;
  tiktok: string;
  payment_methods: string;
  currency: string;
  site_title: string;
  site_description: string;
  working_hours: string;
  telegram: string;
}

const defaultSettings: SiteSettings = {
  phone_primary: '+1 (555) 123-4567',
  phone_secondary: '',
  whatsapp: '+15551234567',
  email_primary: 'info@mran7.com',
  email_secondary: '',
  address: 'International Business Center',
  facebook: '', instagram: '', twitter: '', linkedin: '', youtube: '', tiktok: '',
  payment_methods: 'Bank Transfer, Wire Transfer, Crypto',
  currency: 'USD',
  site_title: 'MR.AN7 Global Real Estate',
  site_description: 'Premium properties and land investments worldwide',
  working_hours: '9:00 AM - 6:00 PM (Mon-Sat)',
  telegram: '',
};

const Admin = () => {
  const { user, isAdmin, loading, signOut } = useAdmin();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [properties, setProperties] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [editing, setEditing] = useState<PropertyForm | null>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  // Inline login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email: loginEmail, password: loginPassword });
      if (error) throw error;
      const { data: roleData } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', data.user.id)
        .eq('role', 'admin')
        .maybeSingle();
      if (!roleData) {
        await supabase.auth.signOut();
        throw new Error('Access denied. Admin privileges required.');
      }
      toast({ title: 'Welcome back, Admin!' });
    } catch (err: any) {
      toast({ title: 'Login Failed', description: err.message, variant: 'destructive' });
    } finally {
      setLoginLoading(false);
    }
  };

  const [notifications, setNotifications] = useState<Array<{ id: string; name: string; time: Date }>>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (isAdmin) {
      fetchProperties();
      fetchMessages();
      fetchSettings();

      // Realtime subscription for new messages
      const channel = supabase
        .channel('admin-messages')
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'messages' },
          (payload) => {
            const newMsg = payload.new as any;
            setMessages((prev) => [newMsg, ...prev]);
            setNotifications((prev) => [
              { id: newMsg.id, name: newMsg.name, time: new Date() },
              ...prev.slice(0, 19),
            ]);
            // Play notification sound
            try {
              const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdH2LkZiYl5GKgXlybnN8hoyRk5KNiIN+eHV1eX+EiY2OjYmFgX16eHl7f4OHiouLiYaCf3x6eXp8f4KFh4iIh4WCgH57enp7fYCDhYaGhoWDgX9+fHt7fH6Ag4WFhYSCgIB/fnt7e31/goSFhISDgYB/fn18fH1+gIKEhISEg4GAgH9+fXx9fn+BgoODg4OCgYCAf359fX1+f4GCg4ODg4KBgIB/fn19fX5/gIGCg4ODgoKBgH9/fn19fX5/gIGCgoKCgoGBgH9/fn5+fn5/gIGBgoKCgoGBgIB/f35+fn5/gIGBgoKCgoGBgIB/f35+fn5/f4CBgYKCgoKBgYCAf39+fn5+f4CAgYGBgoKBgYGAf39/fn5+fn+AgIGBgYGBgYGAgH9/f39+fn5/gICBgYGBgYGBgIB/f39/fn5+f4CAgYGBgYGBgYCAf39/f35+fn+AgICBgYGBgYGAgIB/f39/fn5/f4CAgIGBgYGBgICAf39/f39+fn+AgICBgYGBgYGAgIB/f39/f35/f4CAgIGBgYGBgICAf39/f39/fn+AgICAgYGBgYCAgIB/f39/f39/f4CAgICBgYGBgICAgH9/f39/f3+AgICAgYGBgYCAgIB/f39/f39/gICAgICBgYCAgICAgH9/f39/f3+AgICAgICBgYCAgIB/f39/f39/gICAgICAgYCAgICAgH9/f39/f3+AgICAgICAgICAgIB/');
              audio.volume = 0.5;
              audio.play().catch(() => {});
            } catch {}
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [isAdmin]);

  const fetchProperties = async () => {
    const { data } = await supabase.from('properties').select('*').order('created_at', { ascending: false });
    if (data) setProperties(data);
  };

  const fetchMessages = async () => {
    const { data } = await supabase.from('messages').select('*').order('created_at', { ascending: false });
    if (data) setMessages(data);
  };

  const fetchSettings = async () => {
    const { data } = await supabase.from('site_settings').select('*');
    if (data && data.length > 0) {
      const s: any = { ...defaultSettings };
      data.forEach((row: any) => {
        if (row.key in s) {
          s[row.key] = typeof row.value === 'string' ? row.value : (row.value as any)?.value || row.value;
        }
      });
      setSettings(s);
    }
  };

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      for (const [key, value] of Object.entries(settings)) {
        const { data: existing } = await supabase
          .from('site_settings')
          .select('id')
          .eq('key', key)
          .maybeSingle();

        if (existing) {
          await supabase.from('site_settings').update({ value: JSON.stringify(value) }).eq('key', key);
        } else {
          await supabase.from('site_settings').insert({ key, value: JSON.stringify(value) });
        }
      }
      toast({ title: 'Settings saved successfully!' });
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveProperty = async () => {
    if (!editing) return;
    const { id, ...rest } = editing;
    try {
      if (id) {
        const { error } = await supabase.from('properties').update(rest).eq('id', id);
        if (error) throw error;
        toast({ title: 'Property updated successfully' });
      } else {
        const { error } = await supabase.from('properties').insert(rest);
        if (error) throw error;
        toast({ title: 'Property added successfully' });
      }
      setEditing(null);
      fetchProperties();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  };

  const handleDeleteProperty = async (id: string) => {
    if (!confirm('Are you sure you want to delete this property?')) return;
    const { error } = await supabase.from('properties').delete().eq('id', id);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Property deleted' });
      fetchProperties();
    }
  };

  const toggleFeatured = async (id: string, current: boolean) => {
    await supabase.from('properties').update({ featured: !current }).eq('id', id);
    fetchProperties();
  };

  const togglePublished = async (id: string, current: boolean) => {
    await supabase.from('properties').update({ published: !current }).eq('id', id);
    fetchProperties();
  };

  const handleDeleteMessage = async (id: string) => {
    await supabase.from('messages').delete().eq('id', id);
    fetchMessages();
  };

  const markAsRead = async (id: string) => {
    await supabase.from('messages').update({ read: true }).eq('id', id);
    fetchMessages();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0] || !editing) return;
    setUploading(true);
    const file = e.target.files[0];
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}.${fileExt}`;
    const { error } = await supabase.storage.from('property-images').upload(fileName, file);
    if (error) {
      toast({ title: 'Upload failed', description: error.message, variant: 'destructive' });
    } else {
      const { data: urlData } = supabase.storage.from('property-images').getPublicUrl(fileName);
      setEditing({ ...editing, images: [...editing.images, urlData.publicUrl] });
      toast({ title: 'Image uploaded' });
    }
    setUploading(false);
  };

  const addImageUrl = () => {
    if (!imageUrl || !editing) return;
    setEditing({ ...editing, images: [...editing.images, imageUrl] });
    setImageUrl('');
  };

  const removeImage = (index: number) => {
    if (!editing) return;
    setEditing({ ...editing, images: editing.images.filter((_, i) => i !== index) });
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-primary"><p className="text-gold text-xl">Loading...</p></div>;

  const unreadMessages = messages.filter(m => !m.read).length;
  const publishedProperties = properties.filter(p => p.published).length;
  const featuredProperties = properties.filter(p => p.featured).length;
  const countries = new Set(properties.map(p => p.country)).size;

  if (loading) {
    return (
      <div className="min-h-screen bg-primary flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold"></div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-primary flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="font-display text-3xl font-bold text-gold">MR.AN7</h1>
            <p className="text-primary-foreground/60 mt-2">Admin Panel</p>
          </div>
          <form onSubmit={handleAdminLogin} className="bg-card rounded-2xl p-8 shadow-2xl space-y-5">
            <div className="relative">
              <Mail className="absolute start-3 top-3.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="email"
                placeholder="Email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
                className="ps-10 h-12"
              />
            </div>
            <div className="relative">
              <svg xmlns="http://www.w3.org/2000/svg" className="absolute start-3 top-3.5 h-4 w-4 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              <Input
                type="password"
                placeholder="Password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
                className="ps-10 h-12"
              />
            </div>
            <Button type="submit" disabled={loginLoading} className="w-full h-12 bg-gold hover:bg-gold/90 text-primary font-semibold rounded-full">
              {loginLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
          <div className="text-center mt-6">
            <Button variant="ghost" onClick={() => navigate('/')} className="text-primary-foreground/60 hover:text-gold">
              ← Back to Site
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="bg-primary text-primary-foreground p-4 flex items-center justify-between sticky top-0 z-50 shadow-lg">
        <div className="flex items-center gap-3">
          <h1 className="font-display text-xl font-bold text-gold">MR.AN7</h1>
          <Badge variant="outline" className="text-gold border-gold">Admin Panel</Badge>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-primary-foreground/50 hidden sm:inline">{user?.email}</span>
          
          {/* Notification Bell */}
          <div className="relative">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowNotifications(!showNotifications)}
              className="text-primary-foreground/70 hover:text-gold relative"
            >
              <Bell className="h-4 w-4" />
              {notifications.length > 0 && (
                <span className="absolute -top-1 -end-1 bg-destructive text-destructive-foreground text-[10px] rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {notifications.length}
                </span>
              )}
            </Button>
            {showNotifications && (
              <div className="absolute end-0 top-full mt-2 w-80 bg-card border rounded-xl shadow-2xl z-50 overflow-hidden">
                <div className="flex items-center justify-between p-3 border-b bg-muted/50">
                  <span className="text-sm font-semibold">Notifications</span>
                  {notifications.length > 0 && (
                    <Button variant="ghost" size="sm" className="text-xs h-7" onClick={() => setNotifications([])}>
                      Clear all
                    </Button>
                  )}
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="text-muted-foreground text-sm p-4 text-center">No new notifications</p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className="px-4 py-3 border-b last:border-0 hover:bg-muted/50 cursor-pointer"
                        onClick={() => {
                          setActiveTab('messages');
                          setShowNotifications(false);
                        }}
                      >
                        <p className="text-sm font-medium">📩 New message from {n.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {n.time.toLocaleTimeString()}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <Button variant="ghost" size="sm" onClick={() => navigate('/')} className="text-primary-foreground/70 hover:text-gold">
            <Globe className="h-4 w-4 me-1" /> View Site
          </Button>
          <Button variant="ghost" size="sm" onClick={signOut} className="text-primary-foreground/70 hover:text-destructive">
            <LogOut className="h-4 w-4 me-1" /> Logout
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6 flex-wrap h-auto gap-1">
            <TabsTrigger value="dashboard"><BarChart3 className="h-4 w-4 me-1" /> Dashboard</TabsTrigger>
            <TabsTrigger value="properties"><Building2 className="h-4 w-4 me-1" /> Properties</TabsTrigger>
            <TabsTrigger value="messages" className="relative">
              <MessageSquare className="h-4 w-4 me-1" /> Messages
              {unreadMessages > 0 && (
                <span className="absolute -top-1 -end-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{unreadMessages}</span>
              )}
            </TabsTrigger>
            <TabsTrigger value="settings"><Settings className="h-4 w-4 me-1" /> Settings</TabsTrigger>
            <TabsTrigger value="payments"><Wallet className="h-4 w-4 me-1" /> Payments</TabsTrigger>
            <TabsTrigger value="bookings"><CalendarDays className="h-4 w-4 me-1" /> Bookings</TabsTrigger>
            <TabsTrigger value="partnerships"><Users className="h-4 w-4 me-1" /> Partnerships</TabsTrigger>
            <TabsTrigger value="videos"><Video className="h-4 w-4 me-1" /> Videos</TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <Card className="bg-gradient-to-br from-gold/10 to-gold/5 border-gold/20">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gold/20 flex items-center justify-center">
                    <Building2 className="h-6 w-6 text-gold" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{properties.length}</p>
                    <p className="text-muted-foreground text-sm">Total Properties</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-500/20">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                    <MessageSquare className="h-6 w-6 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{messages.length}</p>
                    <p className="text-muted-foreground text-sm">Messages ({unreadMessages} new)</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
                    <Eye className="h-6 w-6 text-green-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{publishedProperties}</p>
                    <p className="text-muted-foreground text-sm">Published</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-purple-500/10 to-purple-500/5 border-purple-500/20">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center">
                    <Globe className="h-6 w-6 text-purple-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{countries}</p>
                    <p className="text-muted-foreground text-sm">Countries</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Messages */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MessageSquare className="h-5 w-5" /> Recent Messages
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {messages.slice(0, 5).map((m) => (
                    <div key={m.id} className={`p-3 rounded-lg mb-2 ${m.read ? 'bg-muted/30' : 'bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800'}`}>
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-sm">{m.name}</span>
                        {!m.read && <Badge className="bg-blue-500 text-xs">New</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{m.message}</p>
                    </div>
                  ))}
                  {messages.length === 0 && <p className="text-muted-foreground text-sm">No messages yet.</p>}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Star className="h-5 w-5" /> Featured Properties
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {properties.filter(p => p.featured).slice(0, 5).map((p) => (
                    <div key={p.id} className="flex items-center gap-3 p-2 rounded-lg mb-2 hover:bg-muted/50">
                      {p.images?.[0] ? (
                        <img src={p.images[0]} alt="" className="w-12 h-10 rounded object-cover" />
                      ) : (
                        <div className="w-12 h-10 bg-muted rounded flex items-center justify-center"><Image className="h-4 w-4" /></div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{p.title_en}</p>
                        <p className="text-xs text-muted-foreground">{p.price}</p>
                      </div>
                    </div>
                  ))}
                  {featuredProperties === 0 && <p className="text-muted-foreground text-sm">No featured properties.</p>}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Properties Tab */}
          <TabsContent value="properties">
            {editing ? (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    {editing.id ? 'Edit Property' : 'Add Property'}
                    <Button variant="ghost" size="icon" onClick={() => setEditing(null)}>
                      <X className="h-5 w-5" />
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-1 block">Type</label>
                      <select value={editing.type} onChange={(e) => setEditing({ ...editing, type: e.target.value })} className="w-full h-10 rounded-md border border-input bg-background px-3">
                        <option value="villa">Villa</option>
                        <option value="apartment">Apartment</option>
                        <option value="house">House</option>
                        <option value="land">Land</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">Price Display</label>
                      <Input value={editing.price} onChange={(e) => setEditing({ ...editing, price: e.target.value })} placeholder="$2,500,000" />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">Price (Number for sorting)</label>
                      <Input type="number" value={editing.price_number ?? ''} onChange={(e) => setEditing({ ...editing, price_number: e.target.value ? Number(e.target.value) : null })} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(['en', 'ar', 'ru', 'de'] as const).map((lang) => (
                      <div key={lang}>
                        <label className="text-sm font-medium mb-1 block">
                          Title ({lang === 'en' ? 'English *' : lang === 'ar' ? 'Arabic' : lang === 'ru' ? 'Russian' : 'German'})
                        </label>
                        <Input
                          value={(editing as any)[`title_${lang}`]}
                          onChange={(e) => setEditing({ ...editing, [`title_${lang}`]: e.target.value })}
                          dir={lang === 'ar' ? 'rtl' : 'ltr'}
                          required={lang === 'en'}
                        />
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(['en', 'ar', 'ru', 'de'] as const).map((lang) => (
                      <div key={lang}>
                        <label className="text-sm font-medium mb-1 block">
                          Description ({lang === 'en' ? 'English' : lang === 'ar' ? 'Arabic' : lang === 'ru' ? 'Russian' : 'German'})
                        </label>
                        <Textarea
                          value={(editing as any)[`description_${lang}`]}
                          onChange={(e) => setEditing({ ...editing, [`description_${lang}`]: e.target.value })}
                          dir={lang === 'ar' ? 'rtl' : 'ltr'}
                          rows={3}
                        />
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-1 block">Location *</label>
                      <Input value={editing.location} onChange={(e) => setEditing({ ...editing, location: e.target.value })} />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">Country *</label>
                      <Input value={editing.country} onChange={(e) => setEditing({ ...editing, country: e.target.value })} />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">Beds</label>
                      <Input type="number" value={editing.beds ?? ''} onChange={(e) => setEditing({ ...editing, beds: e.target.value ? Number(e.target.value) : null })} />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">Baths</label>
                      <Input type="number" value={editing.baths ?? ''} onChange={(e) => setEditing({ ...editing, baths: e.target.value ? Number(e.target.value) : null })} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-1 block">Area (m²) *</label>
                      <Input type="number" value={editing.area} onChange={(e) => setEditing({ ...editing, area: Number(e.target.value) })} />
                    </div>
                    <div className="flex items-end gap-6">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={editing.featured} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} className="rounded" />
                        <span className="text-sm">Featured</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={editing.published} onChange={(e) => setEditing({ ...editing, published: e.target.checked })} className="rounded" />
                        <span className="text-sm">Published</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Images</label>
                    <div className="flex gap-2 mb-3">
                      <Input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                    </div>
                    <div className="flex gap-2 mb-3">
                      <Input placeholder="Or paste image URL" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
                      <Button type="button" variant="outline" onClick={addImageUrl}><Plus className="h-4 w-4" /></Button>
                    </div>
                    <div className="flex gap-3 flex-wrap">
                      {editing.images.map((img, i) => (
                        <div key={i} className="relative w-24 h-24 rounded-lg overflow-hidden group">
                          <img src={img} alt="" className="w-full h-full object-cover" />
                          <button onClick={() => removeImage(i)} className="absolute top-1 end-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button onClick={handleSaveProperty} className="bg-gold hover:bg-gold-dark text-primary">
                      <Save className="h-4 w-4 me-1" /> Save Property
                    </Button>
                    <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold">Properties ({properties.length})</h2>
                  <Button onClick={() => setEditing({ ...emptyForm })} className="bg-gold hover:bg-gold-dark text-primary">
                    <Plus className="h-4 w-4 me-1" /> Add Property
                  </Button>
                </div>
                <Card>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Image</TableHead>
                        <TableHead>Title</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Country</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {properties.map((p) => (
                        <TableRow key={p.id}>
                          <TableCell>
                            {p.images?.[0] ? (
                              <img src={p.images[0]} alt="" className="w-16 h-12 rounded object-cover" />
                            ) : (
                              <div className="w-16 h-12 bg-muted rounded flex items-center justify-center">
                                <Image className="h-5 w-5 text-muted-foreground" />
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="font-medium max-w-[200px] truncate">{p.title_en}</TableCell>
                          <TableCell><Badge variant="secondary">{p.type}</Badge></TableCell>
                          <TableCell>{p.price}</TableCell>
                          <TableCell>{p.country}</TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              {p.featured && <Badge className="bg-gold/20 text-gold border-gold text-xs">★</Badge>}
                              <Badge variant={p.published ? 'default' : 'secondary'} className="text-xs">{p.published ? 'Live' : 'Draft'}</Badge>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button variant="ghost" size="icon" onClick={() => setEditing({
                                id: p.id, type: p.type, price: p.price, price_number: p.price_number,
                                title_en: p.title_en || '', title_ar: p.title_ar || '', title_ru: p.title_ru || '', title_de: p.title_de || '',
                                description_en: p.description_en || '', description_ar: p.description_ar || '', description_ru: p.description_ru || '', description_de: p.description_de || '',
                                location: p.location, country: p.country, beds: p.beds, baths: p.baths, area: p.area,
                                images: p.images || [], featured: p.featured ?? false, published: p.published ?? true,
                              })}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => toggleFeatured(p.id, p.featured ?? false)}>
                                {p.featured ? <StarOff className="h-4 w-4" /> : <Star className="h-4 w-4" />}
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => togglePublished(p.id, p.published ?? true)}>
                                {p.published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => handleDeleteProperty(p.id)} className="text-destructive">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                      {properties.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">No properties yet.</TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </Card>
              </>
            )}
          </TabsContent>

          {/* Messages Tab */}
          <TabsContent value="messages">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Messages ({messages.length})</h2>
              <Button variant="outline" size="sm" onClick={fetchMessages}><RefreshCw className="h-4 w-4 me-1" /> Refresh</Button>
            </div>
            <div className="space-y-4">
              {messages.map((m) => (
                <Card key={m.id} className={m.read ? 'opacity-60' : 'border-blue-200 dark:border-blue-800'}>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-semibold">{m.name}</h4>
                          {!m.read && <Badge className="bg-blue-500">New</Badge>}
                        </div>
                        <p className="text-sm text-muted-foreground mb-1">
                          <Mail className="inline h-3 w-3 me-1" />{m.email}
                          {m.phone && <span className="ms-3"><Phone className="inline h-3 w-3 me-1" />{m.phone}</span>}
                        </p>
                        {m.subject && <p className="text-sm font-medium mb-1">{m.subject}</p>}
                        <p className="text-foreground mt-2">{m.message}</p>
                        <p className="text-xs text-muted-foreground mt-3">{new Date(m.created_at).toLocaleString()}</p>
                      </div>
                      <div className="flex gap-1 ms-4 flex-shrink-0">
                        {!m.read && (
                          <Button variant="outline" size="sm" onClick={() => markAsRead(m.id)}>
                            <Eye className="h-4 w-4 me-1" /> Mark Read
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteMessage(m.id)} className="text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {messages.length === 0 && (
                <Card><CardContent className="p-12 text-center text-muted-foreground">No messages yet.</CardContent></Card>
              )}
            </div>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <div className="space-y-6">
              {/* Contact Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Phone className="h-5 w-5" /> Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Primary Phone</Label>
                      <Input value={settings.phone_primary} onChange={(e) => setSettings({ ...settings, phone_primary: e.target.value })} placeholder="+1 (555) 123-4567" />
                    </div>
                    <div>
                      <Label>Secondary Phone</Label>
                      <Input value={settings.phone_secondary} onChange={(e) => setSettings({ ...settings, phone_secondary: e.target.value })} placeholder="Optional" />
                    </div>
                    <div>
                      <Label>WhatsApp Number</Label>
                      <Input value={settings.whatsapp} onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })} placeholder="+15551234567" />
                    </div>
                    <div>
                      <Label>Telegram</Label>
                      <Input value={settings.telegram} onChange={(e) => setSettings({ ...settings, telegram: e.target.value })} placeholder="@username" />
                    </div>
                    <div>
                      <Label>Primary Email</Label>
                      <Input value={settings.email_primary} onChange={(e) => setSettings({ ...settings, email_primary: e.target.value })} placeholder="info@mran7.com" />
                    </div>
                    <div>
                      <Label>Secondary Email</Label>
                      <Input value={settings.email_secondary} onChange={(e) => setSettings({ ...settings, email_secondary: e.target.value })} placeholder="Optional" />
                    </div>
                  </div>
                  <div>
                    <Label>Address</Label>
                    <Textarea value={settings.address} onChange={(e) => setSettings({ ...settings, address: e.target.value })} rows={2} />
                  </div>
                  <div>
                    <Label>Working Hours</Label>
                    <Input value={settings.working_hours} onChange={(e) => setSettings({ ...settings, working_hours: e.target.value })} />
                  </div>
                </CardContent>
              </Card>

              {/* Social Media */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Globe className="h-5 w-5" /> Social Media Links</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[
                      { key: 'facebook', label: 'Facebook' },
                      { key: 'instagram', label: 'Instagram' },
                      { key: 'twitter', label: 'Twitter / X' },
                      { key: 'linkedin', label: 'LinkedIn' },
                      { key: 'youtube', label: 'YouTube' },
                      { key: 'tiktok', label: 'TikTok' },
                    ].map(({ key, label }) => (
                      <div key={key}>
                        <Label>{label}</Label>
                        <Input
                          value={(settings as any)[key]}
                          onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
                          placeholder={`${label} URL`}
                        />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Payment & Business */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><CreditCard className="h-5 w-5" /> Payment & Business</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Accepted Payment Methods</Label>
                      <Textarea
                        value={settings.payment_methods}
                        onChange={(e) => setSettings({ ...settings, payment_methods: e.target.value })}
                        placeholder="Bank Transfer, Wire Transfer, Crypto, etc."
                        rows={3}
                      />
                    </div>
                    <div>
                      <Label>Default Currency</Label>
                      <Input value={settings.currency} onChange={(e) => setSettings({ ...settings, currency: e.target.value })} placeholder="USD" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Site Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Settings className="h-5 w-5" /> Site Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Site Title</Label>
                    <Input value={settings.site_title} onChange={(e) => setSettings({ ...settings, site_title: e.target.value })} />
                  </div>
                  <div>
                    <Label>Site Description</Label>
                    <Textarea value={settings.site_description} onChange={(e) => setSettings({ ...settings, site_description: e.target.value })} rows={2} />
                  </div>
                </CardContent>
              </Card>

              <Button onClick={handleSaveSettings} disabled={savingSettings} className="bg-gold hover:bg-gold-dark text-primary" size="lg">
                <Save className="h-4 w-4 me-2" /> {savingSettings ? 'Saving...' : 'Save All Settings'}
              </Button>
            </div>
          </TabsContent>

          {/* Payments Tab */}
          <TabsContent value="payments">
            <PaymentMethodsManager />
          </TabsContent>

          {/* Bookings Tab */}
          <TabsContent value="bookings">
            <BookingsManager />
          </TabsContent>

          {/* Partnerships Tab */}
          <TabsContent value="partnerships">
            <PartnershipManager />
          </TabsContent>

          {/* Videos Tab */}
          <TabsContent value="videos">
            <VideosManager />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Admin;
