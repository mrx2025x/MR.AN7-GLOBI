import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Bed, Bath, Maximize, MapPin, ArrowLeft, ArrowRight, ChevronLeft, Globe, Calendar, Home, MessageCircle, X, Eye, Heart } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import { Button } from '@/components/ui/button';
import { useFavorites } from '@/hooks/useFavorites';
import { useToast } from '@/hooks/use-toast';

const PropertyDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { t, language, dir } = useLanguage();
  const [property, setProperty] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [similar, setSimilar] = useState<any[]>([]);
  const { toggleFavorite, isFavorite, isLoggedIn } = useFavorites();
  const { toast } = useToast();

  useEffect(() => {
    if (!id) return;
    supabase
      .from('properties')
      .select('*')
      .eq('id', id)
      .single()
      .then(({ data }) => {
        setProperty(data);
        setLoading(false);
        if (data) {
          supabase
            .from('properties')
            .select('*')
            .eq('published', true)
            .eq('type', data.type)
            .neq('id', id)
            .limit(3)
            .then(({ data: s }) => { if (s) setSimilar(s); });
        }
      });
  }, [id]);

  const getField = (prefix: string) => {
    if (!property) return '';
    const key = `${prefix}_${language}`;
    return property[key] || property[`${prefix}_en`] || '';
  };

  const typeLabels: Record<string, string> = {
    villa: t('properties.villa'),
    apartment: t('properties.apartment'),
    land: t('properties.land'),
    house: t('properties.house'),
  };

  const images: string[] = property?.images?.length ? property.images : ['/placeholder.svg'];

  const nextImage = () => setActiveImage((prev) => (prev + 1) % images.length);
  const prevImage = () => setActiveImage((prev) => (prev - 1 + images.length) % images.length);

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="pt-20 flex items-center justify-center h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold" />
        </div>
        <Footer />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="pt-20 flex flex-col items-center justify-center h-[60vh] gap-4">
          <p className="text-xl text-muted-foreground">{t('detail.notFound')}</p>
          <Link to="/properties">
            <Button variant="outline"><ChevronLeft className="h-4 w-4 me-1" /> {t('detail.backToList')}</Button>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const whatsappMsg = encodeURIComponent(`${t('detail.whatsappMsg')} ${getField('title')} - ${property.price}`);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-20">
        {/* Breadcrumb */}
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-gold transition-colors">{t('nav.home')}</Link>
            <span>/</span>
            <Link to="/properties" className="hover:text-gold transition-colors">{t('nav.properties')}</Link>
            <span>/</span>
            <span className="text-foreground font-medium">{getField('title')}</span>
          </div>
        </div>

        {/* Image Gallery */}
        <section className="container mx-auto px-4 mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 rounded-2xl overflow-hidden">
            {/* Main Image */}
            <div className="lg:col-span-2 relative h-[300px] md:h-[450px] cursor-pointer group" onClick={() => { setLightboxOpen(true); }}>
              <img
                src={images[activeImage]}
                alt={getField('title')}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="absolute bottom-4 start-4 bg-gold text-primary text-sm font-bold px-4 py-1.5 rounded-full">
                {typeLabels[property.type]}
              </div>
              <div className="absolute bottom-4 end-4 bg-primary/80 backdrop-blur text-primary-foreground font-bold px-4 py-1.5 rounded-full text-lg">
                {property.price}
              </div>
              {images.length > 1 && (
                <>
                  <button onClick={(e) => { e.stopPropagation(); prevImage(); }} className="absolute start-3 top-1/2 -translate-y-1/2 bg-primary/60 backdrop-blur text-primary-foreground rounded-full p-2 hover:bg-primary transition-colors">
                    {dir === 'rtl' ? <ArrowRight className="h-5 w-5" /> : <ArrowLeft className="h-5 w-5" />}
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); nextImage(); }} className="absolute end-3 top-1/2 -translate-y-1/2 bg-primary/60 backdrop-blur text-primary-foreground rounded-full p-2 hover:bg-primary transition-colors">
                    {dir === 'rtl' ? <ArrowLeft className="h-5 w-5" /> : <ArrowRight className="h-5 w-5" />}
                  </button>
                </>
              )}
            </div>
            {/* Thumbnails grid */}
            <div className="hidden lg:grid grid-cols-2 gap-3">
              {images.slice(0, 4).map((img, i) => (
                <div
                  key={i}
                  className={`relative h-[216px] cursor-pointer overflow-hidden rounded-lg transition-all ${activeImage === i ? 'ring-3 ring-gold' : 'opacity-80 hover:opacity-100'}`}
                  onClick={() => setActiveImage(i)}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                  {i === 3 && images.length > 4 && (
                    <div className="absolute inset-0 bg-primary/60 flex items-center justify-center text-primary-foreground font-bold text-xl" onClick={(e) => { e.stopPropagation(); setLightboxOpen(true); }}>
                      +{images.length - 4} {t('detail.morePhotos')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
          {/* Mobile thumbnails */}
          <div className="flex lg:hidden gap-2 mt-3 overflow-x-auto pb-2">
            {images.map((img, i) => (
              <div
                key={i}
                className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden cursor-pointer transition-all ${activeImage === i ? 'ring-2 ring-gold' : 'opacity-60'}`}
                onClick={() => setActiveImage(i)}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </section>

        {/* Content */}
        <section className="container mx-auto px-4 pb-16">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Details */}
            <div className="lg:col-span-2 space-y-8">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">{getField('title')}</h1>
                <div className="flex items-center gap-2 text-muted-foreground mb-6">
                  <MapPin className="h-4 w-4 text-gold" />
                  <span>{property.location}, {property.country}</span>
                </div>
              </motion.div>

              {/* Quick Stats */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {property.beds != null && (
                  <div className="bg-card border border-border rounded-xl p-4 text-center">
                    <Bed className="h-6 w-6 mx-auto mb-2 text-gold" />
                    <p className="text-2xl font-bold text-foreground">{property.beds}</p>
                    <p className="text-xs text-muted-foreground">{t('properties.beds')}</p>
                  </div>
                )}
                {property.baths != null && (
                  <div className="bg-card border border-border rounded-xl p-4 text-center">
                    <Bath className="h-6 w-6 mx-auto mb-2 text-gold" />
                    <p className="text-2xl font-bold text-foreground">{property.baths}</p>
                    <p className="text-xs text-muted-foreground">{t('properties.baths')}</p>
                  </div>
                )}
                <div className="bg-card border border-border rounded-xl p-4 text-center">
                  <Maximize className="h-6 w-6 mx-auto mb-2 text-gold" />
                  <p className="text-2xl font-bold text-foreground">{property.area}</p>
                  <p className="text-xs text-muted-foreground">{t('properties.area')}</p>
                </div>
                <div className="bg-card border border-border rounded-xl p-4 text-center">
                  <Home className="h-6 w-6 mx-auto mb-2 text-gold" />
                  <p className="text-lg font-bold text-foreground">{typeLabels[property.type]}</p>
                  <p className="text-xs text-muted-foreground">{t('detail.propertyType')}</p>
                </div>
              </motion.div>

              {/* Description */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <h2 className="font-display text-xl font-bold text-foreground mb-4">{t('detail.description')}</h2>
                <div className="prose prose-lg max-w-none text-muted-foreground leading-relaxed">
                  <p>{getField('description') || t('detail.noDescription')}</p>
                </div>
              </motion.div>

              {/* Details Table */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <h2 className="font-display text-xl font-bold text-foreground mb-4">{t('detail.details')}</h2>
                <div className="bg-card border border-border rounded-xl overflow-hidden">
                  <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-border">
                    <div className="p-4 flex items-center gap-3">
                      <Globe className="h-5 w-5 text-gold" />
                      <div>
                        <p className="text-xs text-muted-foreground">{t('detail.country')}</p>
                        <p className="font-semibold text-foreground">{property.country}</p>
                      </div>
                    </div>
                    <div className="p-4 flex items-center gap-3">
                      <MapPin className="h-5 w-5 text-gold" />
                      <div>
                        <p className="text-xs text-muted-foreground">{t('detail.location')}</p>
                        <p className="font-semibold text-foreground">{property.location}</p>
                      </div>
                    </div>
                  </div>
                  <div className="border-t border-border grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-border">
                    <div className="p-4 flex items-center gap-3">
                      <Calendar className="h-5 w-5 text-gold" />
                      <div>
                        <p className="text-xs text-muted-foreground">{t('detail.listedOn')}</p>
                        <p className="font-semibold text-foreground">{new Date(property.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="p-4 flex items-center gap-3">
                      <Maximize className="h-5 w-5 text-gold" />
                      <div>
                        <p className="text-xs text-muted-foreground">{t('detail.totalArea')}</p>
                        <p className="font-semibold text-foreground">{property.area} {t('properties.area')}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-card border border-border rounded-xl p-6 sticky top-24">
                <div className="text-center mb-6">
                  <p className="text-sm text-muted-foreground mb-1">{t('detail.price')}</p>
                  <p className="text-3xl font-bold text-gold">{property.price}</p>
                </div>
                <div className="space-y-3">
                  <a
                    href={`https://wa.me/905000000000?text=${whatsappMsg}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full"
                  >
                    <Button className="w-full bg-green-600 hover:bg-green-700 text-white gap-2 text-base py-6">
                      <MessageCircle className="h-5 w-5" />
                      {t('detail.inquireWhatsapp')}
                    </Button>
                  </a>
                  <Link to="/contact" className="block">
                    <Button variant="outline" className="w-full border-gold text-gold hover:bg-gold hover:text-primary gap-2 py-6">
                      {t('detail.contactUs')}
                    </Button>
                  </Link>
                  <Button
                    onClick={() => {
                      if (!isLoggedIn) { toast({ title: t('favorites.loginRequired'), variant: 'destructive' }); return; }
                      toggleFavorite(property.id);
                    }}
                    variant="outline"
                    className={`w-full gap-2 py-6 ${isFavorite(property.id) ? 'border-red-500 text-red-500' : 'border-border text-muted-foreground'}`}
                  >
                    <Heart className={`h-5 w-5 ${isFavorite(property.id) ? 'fill-red-500' : ''}`} />
                    {isFavorite(property.id) ? t('favorites.remove') : t('favorites.add')}
                  </Button>
                </div>
                <div className="mt-6 pt-6 border-t border-border">
                  <Link to="/properties">
                    <Button variant="ghost" className="w-full gap-2 text-muted-foreground">
                      <ChevronLeft className="h-4 w-4" />
                      {t('detail.backToList')}
                    </Button>
                  </Link>
                </div>
              </motion.div>
            </div>
          </div>
        </section>
        {/* Similar Properties */}
        {similar.length > 0 && (
          <section className="container mx-auto px-4 pb-16">
            <h2 className="font-display text-2xl font-bold text-foreground mb-6">{t('detail.similar')}</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {similar.map((prop, i) => (
                <motion.div
                  key={prop.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-card rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow group"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img src={prop.images?.[0] || '/placeholder.svg'} alt={getField('title')} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" loading="lazy" />
                    <div className="absolute top-3 start-3 bg-gold text-primary text-xs font-bold px-3 py-1 rounded-full">{typeLabels[prop.type]}</div>
                    <div className="absolute bottom-3 end-3 bg-primary/80 backdrop-blur text-primary-foreground text-sm font-bold px-3 py-1 rounded-full">{prop.price}</div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-display text-lg font-semibold text-card-foreground mb-1">{prop[`title_${language}`] || prop.title_en}</h3>
                    <p className="text-xs text-muted-foreground mb-3">{prop.location}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 text-sm text-muted-foreground">
                        {prop.beds && <span className="flex items-center gap-1"><Bed className="h-4 w-4" /> {prop.beds}</span>}
                        {prop.baths && <span className="flex items-center gap-1"><Bath className="h-4 w-4" /> {prop.baths}</span>}
                        <span className="flex items-center gap-1"><Maximize className="h-4 w-4" /> {prop.area}</span>
                      </div>
                      <Link to={`/property/${prop.id}`}>
                        <Button size="sm" variant="outline" className="border-gold text-gold hover:bg-gold hover:text-primary gap-1">
                          <Eye className="h-3.5 w-3.5" /> {t('properties.details')}
                        </Button>
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
            onClick={() => setLightboxOpen(false)}
          >
            <button className="absolute top-4 end-4 text-white/80 hover:text-white z-50" onClick={() => setLightboxOpen(false)}>
              <X className="h-8 w-8" />
            </button>
            <button
              className="absolute start-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white p-2"
              onClick={(e) => { e.stopPropagation(); prevImage(); }}
            >
              {dir === 'rtl' ? <ArrowRight className="h-8 w-8" /> : <ArrowLeft className="h-8 w-8" />}
            </button>
            <img
              src={images[activeImage]}
              alt=""
              className="max-h-[85vh] max-w-[90vw] object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
            <button
              className="absolute end-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white p-2"
              onClick={(e) => { e.stopPropagation(); nextImage(); }}
            >
              {dir === 'rtl' ? <ArrowLeft className="h-8 w-8" /> : <ArrowRight className="h-8 w-8" />}
            </button>
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
              {images.map((_, i) => (
                <button
                  key={i}
                  className={`w-2.5 h-2.5 rounded-full transition-colors ${i === activeImage ? 'bg-gold' : 'bg-white/40'}`}
                  onClick={(e) => { e.stopPropagation(); setActiveImage(i); }}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default PropertyDetail;
