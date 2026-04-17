import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/i18n/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Play, X, Eye, Clock, Star, Film } from 'lucide-react';

const categoryOptions = [
  { value: 'all', label_en: 'All', label_ar: 'الكل' },
  { value: 'tour', label_en: 'Property Tours', label_ar: 'جولات عقارية' },
  { value: 'aerial', label_en: 'Aerial Views', label_ar: 'تصوير جوي' },
  { value: 'interior', label_en: 'Interior Design', label_ar: 'تصميم داخلي' },
  { value: 'construction', label_en: 'Construction', label_ar: 'مراحل البناء' },
  { value: 'neighborhood', label_en: 'Neighborhood', label_ar: 'الحي والمنطقة' },
  { value: 'testimonial', label_en: 'Testimonials', label_ar: 'آراء العملاء' },
  { value: 'promo', label_en: 'Promotional', label_ar: 'ترويجي' },
];

const getEmbedUrl = (url: string) => {
  const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]+)/);
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  return url;
};

const Videos = () => {
  const { t, language } = useLanguage();
  const [videos, setVideos] = useState<any[]>([]);
  const [filter, setFilter] = useState('all');
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);

  useEffect(() => {
    supabase.from('property_videos').select('*').eq('is_published', true).order('sort_order')
      .then(({ data }) => { if (data) setVideos(data); });
  }, []);

  const filtered = filter === 'all' ? videos : videos.filter(v => v.category === filter);
  const featured = videos.filter(v => v.is_featured);

  const getTitle = (v: any) => {
    const map: Record<string, string> = { ar: v.title_ar, en: v.title_en, ru: v.title_ru, de: v.title_de };
    return map[language] || v.title_en;
  };
  const getDesc = (v: any) => {
    const map: Record<string, string> = { ar: v.description_ar, en: v.description_en, ru: v.description_ru, de: v.description_de };
    return map[language] || v.description_en || '';
  };

  const incrementViews = async (id: string, current: number) => {
    await supabase.from('property_videos').update({ views_count: current + 1 }).eq('id', id);
  };

  const handlePlay = (video: any) => {
    setPlayingUrl(video.video_url);
    incrementViews(video.id, video.views_count);
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-20">
        {/* Hero */}
        <section className="relative h-64 md:h-80 overflow-hidden bg-primary">
          <div className="absolute inset-0 bg-gradient-to-b from-primary via-primary/90 to-primary" />
          <div className="absolute inset-0 flex items-center justify-center text-center">
            <div>
              <Film className="h-12 w-12 text-gold mx-auto mb-4" />
              <h1 className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mb-3">
                {t('videos.title')}
              </h1>
              <p className="text-primary-foreground/70 text-lg max-w-xl mx-auto">{t('videos.subtitle')}</p>
            </div>
          </div>
        </section>

        <div className="container mx-auto px-4 py-10 max-w-6xl">
          {/* Category Filter */}
          <div className="flex flex-wrap gap-2 mb-8 justify-center">
            {categoryOptions.map(cat => (
              <Button
                key={cat.value}
                variant={filter === cat.value ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter(cat.value)}
                className={filter === cat.value ? 'bg-gold hover:bg-gold/90 text-primary' : ''}
              >
                {language === 'ar' ? cat.label_ar : cat.label_en}
              </Button>
            ))}
          </div>

          {/* Featured Video */}
          {filter === 'all' && featured.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-10"
            >
              <div className="relative rounded-2xl overflow-hidden group cursor-pointer shadow-2xl"
                onClick={() => handlePlay(featured[0])}>
                <div className="aspect-video bg-muted">
                  {featured[0].thumbnail_url ? (
                    <img src={featured[0].thumbnail_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
                      <Film className="h-20 w-20 text-gold/30" />
                    </div>
                  )}
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-20 h-20 rounded-full bg-gold/90 flex items-center justify-center group-hover:scale-110 transition-transform shadow-xl">
                    <Play className="h-8 w-8 text-primary ms-1" />
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-gold text-primary"><Star className="h-3 w-3 me-1" /> {t('videos.featured')}</Badge>
                    {featured[0].duration && <Badge variant="secondary"><Clock className="h-3 w-3 me-1" /> {featured[0].duration}</Badge>}
                  </div>
                  <h2 className="text-white text-2xl md:text-3xl font-bold">{getTitle(featured[0])}</h2>
                  {getDesc(featured[0]) && <p className="text-white/70 mt-1 line-clamp-2">{getDesc(featured[0])}</p>}
                </div>
              </div>
            </motion.div>
          )}

          {/* Video Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filtered.map((v, i) => (
                <motion.div
                  key={v.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Card className="overflow-hidden group cursor-pointer hover:shadow-xl transition-all" onClick={() => handlePlay(v)}>
                    <div className="relative aspect-video bg-muted">
                      {v.thumbnail_url ? (
                        <img src={v.thumbnail_url} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-muted to-muted-foreground/10 flex items-center justify-center">
                          <Film className="h-10 w-10 text-muted-foreground/30" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                        <div className="w-14 h-14 rounded-full bg-gold/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity scale-75 group-hover:scale-100 shadow-lg">
                          <Play className="h-6 w-6 text-primary ms-0.5" />
                        </div>
                      </div>
                      {v.duration && <span className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-0.5 rounded">{v.duration}</span>}
                      {v.is_featured && (
                        <span className="absolute top-2 left-2 bg-gold text-primary text-xs px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                          <Star className="h-3 w-3" /> {t('videos.featured')}
                        </span>
                      )}
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-foreground line-clamp-1">{getTitle(v)}</h3>
                      {getDesc(v) && <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{getDesc(v)}</p>}
                      <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Eye className="h-3 w-3" /> {v.views_count}</span>
                        <Badge variant="outline" className="text-[10px]">
                          {categoryOptions.find(c => c.value === v.category)?.['label_' + (language === 'ar' ? 'ar' : 'en') as 'label_ar' | 'label_en'] || v.category}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-20">
              <Film className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-display text-xl font-semibold text-foreground mb-2">{t('videos.noVideos')}</h3>
              <p className="text-muted-foreground">{t('videos.noVideosDesc')}</p>
            </div>
          )}
        </div>
      </main>

      {/* Video Player Modal */}
      <AnimatePresence>
        {playingUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
            onClick={() => setPlayingUrl(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-5xl aspect-video"
              onClick={e => e.stopPropagation()}
            >
              <Button variant="ghost" size="icon" className="absolute -top-12 right-0 text-white hover:text-gold" onClick={() => setPlayingUrl(null)}>
                <X className="h-7 w-7" />
              </Button>
              <iframe
                src={getEmbedUrl(playingUrl) + '?autoplay=1'}
                className="w-full h-full rounded-xl"
                allowFullScreen
                allow="autoplay; encrypted-media"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default Videos;
