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
import { Plus, Trash2, Edit, Save, X, Video, Star, StarOff, Eye, EyeOff, Play, Image } from 'lucide-react';

const categoryOptions = [
  { value: 'tour', label: 'جولة عقارية' },
  { value: 'aerial', label: 'تصوير جوي' },
  { value: 'interior', label: 'تصميم داخلي' },
  { value: 'construction', label: 'مراحل البناء' },
  { value: 'neighborhood', label: 'الحي والمنطقة' },
  { value: 'testimonial', label: 'آراء العملاء' },
  { value: 'promo', label: 'ترويجي' },
  { value: 'other', label: 'أخرى' },
];

interface VideoForm {
  id?: string;
  title_en: string;
  title_ar: string;
  title_ru: string;
  title_de: string;
  description_en: string;
  description_ar: string;
  description_ru: string;
  description_de: string;
  video_url: string;
  thumbnail_url: string;
  property_id: string | null;
  category: string;
  duration: string;
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
}

const emptyForm: VideoForm = {
  title_en: '', title_ar: '', title_ru: '', title_de: '',
  description_en: '', description_ar: '', description_ru: '', description_de: '',
  video_url: '', thumbnail_url: '', property_id: null, category: 'tour',
  duration: '', is_featured: false, is_published: true, sort_order: 0,
};

const VideosManager = () => {
  const { toast } = useToast();
  const [videos, setVideos] = useState<any[]>([]);
  const [properties, setProperties] = useState<any[]>([]);
  const [editing, setEditing] = useState<VideoForm | null>(null);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    fetchVideos();
    fetchProperties();
  }, []);

  const fetchVideos = async () => {
    const { data } = await supabase.from('property_videos').select('*').order('sort_order');
    if (data) setVideos(data);
  };

  const fetchProperties = async () => {
    const { data } = await supabase.from('properties').select('id, title_en, title_ar').order('created_at', { ascending: false });
    if (data) setProperties(data);
  };

  const handleSave = async () => {
    if (!editing || !editing.title_en.trim() || !editing.video_url.trim()) {
      toast({ title: 'خطأ', description: 'يرجى إدخال العنوان ورابط الفيديو', variant: 'destructive' });
      return;
    }
    const { id, ...rest } = editing;
    const payload = {
      ...rest,
      property_id: rest.property_id || null,
      thumbnail_url: rest.thumbnail_url || null,
      duration: rest.duration || null,
      description_en: rest.description_en || null,
      description_ar: rest.description_ar || null,
      description_ru: rest.description_ru || null,
      description_de: rest.description_de || null,
      title_ar: rest.title_ar || null,
      title_ru: rest.title_ru || null,
      title_de: rest.title_de || null,
    };
    try {
      if (id) {
        const { error } = await supabase.from('property_videos').update(payload).eq('id', id);
        if (error) throw error;
        toast({ title: '✅ تم تحديث الفيديو' });
      } else {
        const { error } = await supabase.from('property_videos').insert(payload);
        if (error) throw error;
        toast({ title: '✅ تم إضافة الفيديو' });
      }
      setEditing(null);
      fetchVideos();
    } catch (err: any) {
      toast({ title: 'خطأ', description: err.message, variant: 'destructive' });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل تريد حذف هذا الفيديو؟')) return;
    await supabase.from('property_videos').delete().eq('id', id);
    fetchVideos();
    toast({ title: 'تم الحذف' });
  };

  const toggleFeatured = async (id: string, current: boolean) => {
    await supabase.from('property_videos').update({ is_featured: !current }).eq('id', id);
    fetchVideos();
  };

  const togglePublished = async (id: string, current: boolean) => {
    await supabase.from('property_videos').update({ is_published: !current }).eq('id', id);
    fetchVideos();
  };

  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0] || !editing) return;
    setUploading(true);
    const file = e.target.files[0];
    const fileName = `thumb-${Date.now()}.${file.name.split('.').pop()}`;
    const { error } = await supabase.storage.from('property-images').upload(fileName, file);
    if (!error) {
      const { data: urlData } = supabase.storage.from('property-images').getPublicUrl(fileName);
      setEditing({ ...editing, thumbnail_url: urlData.publicUrl });
      toast({ title: '✅ تم رفع الصورة المصغرة' });
    } else {
      toast({ title: 'خطأ في الرفع', description: error.message, variant: 'destructive' });
    }
    setUploading(false);
  };

  // Extract YouTube/Vimeo thumbnail
  const extractThumbnail = (url: string) => {
    // YouTube
    const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]+)/);
    if (ytMatch) return `https://img.youtube.com/vi/${ytMatch[1]}/maxresdefault.jpg`;
    return null;
  };

  const autoThumbnail = () => {
    if (!editing) return;
    const thumb = extractThumbnail(editing.video_url);
    if (thumb) {
      setEditing({ ...editing, thumbnail_url: thumb });
      toast({ title: '✅ تم استخراج الصورة المصغرة تلقائياً' });
    } else {
      toast({ title: 'تنبيه', description: 'لم يتم التعرف على رابط YouTube', variant: 'destructive' });
    }
  };

  // Convert YouTube URL to embed format
  const getEmbedUrl = (url: string) => {
    const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]+)/);
    if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
    const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
    if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
    return url;
  };

  // ─── Edit Form ───
  if (editing) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-lg">
            {editing.id ? '✏️ تعديل الفيديو' : '➕ إضافة فيديو جديد'}
            <Button variant="ghost" size="icon" onClick={() => setEditing(null)}><X className="h-5 w-5" /></Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Video URL */}
          <div>
            <Label className="text-sm font-medium">رابط الفيديو * (YouTube, Vimeo, أو رابط مباشر)</Label>
            <Input value={editing.video_url} onChange={e => setEditing({ ...editing, video_url: e.target.value })} placeholder="https://www.youtube.com/watch?v=..." className="mt-1" dir="ltr" />
            {editing.video_url && (
              <div className="mt-2 rounded-lg overflow-hidden border aspect-video max-w-md">
                <iframe src={getEmbedUrl(editing.video_url)} className="w-full h-full" allowFullScreen allow="autoplay; encrypted-media" />
              </div>
            )}
          </div>

          {/* Titles */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <Label className="text-sm">العنوان (إنجليزي) *</Label>
              <Input value={editing.title_en} onChange={e => setEditing({ ...editing, title_en: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label className="text-sm">العنوان (عربي)</Label>
              <Input value={editing.title_ar} onChange={e => setEditing({ ...editing, title_ar: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label className="text-sm">العنوان (روسي)</Label>
              <Input value={editing.title_ru} onChange={e => setEditing({ ...editing, title_ru: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label className="text-sm">العنوان (ألماني)</Label>
              <Input value={editing.title_de} onChange={e => setEditing({ ...editing, title_de: e.target.value })} className="mt-1" />
            </div>
          </div>

          {/* Description */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <Label className="text-sm">الوصف (إنجليزي)</Label>
              <Textarea value={editing.description_en} onChange={e => setEditing({ ...editing, description_en: e.target.value })} rows={2} className="mt-1" />
            </div>
            <div>
              <Label className="text-sm">الوصف (عربي)</Label>
              <Textarea value={editing.description_ar} onChange={e => setEditing({ ...editing, description_ar: e.target.value })} rows={2} className="mt-1" />
            </div>
          </div>

          {/* Category, Property, Duration */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <Label className="text-sm">الفئة</Label>
              <select value={editing.category} onChange={e => setEditing({ ...editing, category: e.target.value })} className="w-full h-10 mt-1 rounded-md border border-input bg-background px-3 text-sm">
                {categoryOptions.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <Label className="text-sm">العقار المرتبط (اختياري)</Label>
              <select value={editing.property_id || ''} onChange={e => setEditing({ ...editing, property_id: e.target.value || null })} className="w-full h-10 mt-1 rounded-md border border-input bg-background px-3 text-sm">
                <option value="">بدون ربط</option>
                {properties.map(p => <option key={p.id} value={p.id}>{p.title_ar || p.title_en}</option>)}
              </select>
            </div>
            <div>
              <Label className="text-sm">المدة</Label>
              <Input value={editing.duration} onChange={e => setEditing({ ...editing, duration: e.target.value })} placeholder="3:45" className="mt-1" dir="ltr" />
            </div>
          </div>

          {/* Thumbnail */}
          <div>
            <Label className="text-sm font-medium">الصورة المصغرة</Label>
            <div className="flex gap-2 items-center mt-1">
              <Input type="file" accept="image/*" onChange={handleThumbnailUpload} disabled={uploading} className="flex-1" />
              <Button type="button" variant="outline" size="sm" onClick={autoThumbnail} disabled={!editing.video_url}>
                <Image className="h-4 w-4 me-1" /> استخراج تلقائي
              </Button>
            </div>
            {editing.thumbnail_url && (
              <div className="mt-2 relative inline-block">
                <img src={editing.thumbnail_url} alt="" className="w-40 h-24 object-cover rounded-lg border" />
                <button onClick={() => setEditing({ ...editing, thumbnail_url: '' })} className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1"><X className="h-3 w-3" /></button>
              </div>
            )}
          </div>

          {/* Sort, Featured, Published */}
          <div className="flex items-center gap-6 flex-wrap">
            <div className="flex items-center gap-2">
              <Label className="text-sm">الترتيب:</Label>
              <Input type="number" value={editing.sort_order} onChange={e => setEditing({ ...editing, sort_order: Number(e.target.value) })} className="w-20" />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <Switch checked={editing.is_featured} onCheckedChange={v => setEditing({ ...editing, is_featured: v })} />
              <span className="text-sm">مميز</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <Switch checked={editing.is_published} onCheckedChange={v => setEditing({ ...editing, is_published: v })} />
              <span className="text-sm">منشور</span>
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
        <h2 className="text-xl font-semibold">🎬 فيديوهات العقارات ({videos.length})</h2>
        <Button onClick={() => setEditing({ ...emptyForm })} className="bg-gold hover:bg-gold/90 text-primary">
          <Plus className="h-4 w-4 me-1" /> إضافة فيديو
        </Button>
      </div>

      {videos.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <Video className="h-10 w-10 mx-auto mb-3 opacity-50" />
            <p className="text-lg font-medium mb-1">لا توجد فيديوهات بعد</p>
            <p className="text-sm">أضف فيديوهات لعرض جولات العقارات والمزيد</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {videos.map(v => (
            <Card key={v.id} className={`transition-opacity ${!v.is_published ? 'opacity-60' : ''}`}>
              <CardContent className="p-4 flex items-center gap-4">
                {/* Thumbnail */}
                <div className="w-28 h-16 rounded-lg overflow-hidden bg-muted flex-shrink-0 relative group cursor-pointer"
                  onClick={() => setPreviewUrl(v.video_url)}>
                  {v.thumbnail_url ? (
                    <img src={v.thumbnail_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center"><Video className="h-6 w-6 text-muted-foreground" /></div>
                  )}
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Play className="h-6 w-6 text-white" />
                  </div>
                  {v.duration && <span className="absolute bottom-1 right-1 bg-black/70 text-white text-[10px] px-1 rounded">{v.duration}</span>}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium truncate">{v.title_ar || v.title_en}</span>
                    {v.is_featured && <Badge className="bg-gold/20 text-gold text-xs">مميز</Badge>}
                    <Badge variant="outline" className="text-xs">{categoryOptions.find(c => c.value === v.category)?.label || v.category}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">{v.description_ar || v.description_en || 'بدون وصف'}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">👁 {v.views_count} مشاهدة</p>
                </div>

                {/* Controls */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  <Button variant="ghost" size="icon" onClick={() => toggleFeatured(v.id, v.is_featured)} title={v.is_featured ? 'إزالة التمييز' : 'تمييز'}>
                    {v.is_featured ? <Star className="h-4 w-4 text-gold fill-gold" /> : <StarOff className="h-4 w-4" />}
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => togglePublished(v.id, v.is_published)} title={v.is_published ? 'إخفاء' : 'نشر'}>
                    {v.is_published ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => setEditing({
                    ...v,
                    title_ar: v.title_ar || '',
                    title_ru: v.title_ru || '',
                    title_de: v.title_de || '',
                    description_en: v.description_en || '',
                    description_ar: v.description_ar || '',
                    description_ru: v.description_ru || '',
                    description_de: v.description_de || '',
                    thumbnail_url: v.thumbnail_url || '',
                    duration: v.duration || '',
                  })}><Edit className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(v.id)} className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Video Preview Modal */}
      {previewUrl && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setPreviewUrl(null)}>
          <div className="relative w-full max-w-4xl aspect-video" onClick={e => e.stopPropagation()}>
            <Button variant="ghost" size="icon" className="absolute -top-10 right-0 text-white hover:text-gold" onClick={() => setPreviewUrl(null)}>
              <X className="h-6 w-6" />
            </Button>
            <iframe src={getEmbedUrl(previewUrl) + '?autoplay=1'} className="w-full h-full rounded-xl" allowFullScreen allow="autoplay; encrypted-media" />
          </div>
        </div>
      )}
    </div>
  );
};

export default VideosManager;
