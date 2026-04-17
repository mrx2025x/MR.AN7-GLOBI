import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Bed, Bath, Maximize, Eye, Search, SlidersHorizontal, X, MapPin, ChevronDown, Heart } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { useFavorites } from '@/hooks/useFavorites';
import { useToast } from '@/hooks/use-toast';

const PropertiesPage = () => {
  const { t, language } = useLanguage();
  const [properties, setProperties] = useState<any[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const { toggleFavorite, isFavorite, isLoggedIn } = useFavorites();
  const { toast } = useToast();

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [countryFilter, setCountryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 50000000]);
  const [areaRange, setAreaRange] = useState<[number, number]>([0, 100000]);

  useEffect(() => {
    supabase
      .from('properties')
      .select('*')
      .eq('published', true)
      .order('created_at', { ascending: false })
      .then(({ data }) => { if (data) setProperties(data); });
  }, []);

  // Derive unique countries from data
  const countries = useMemo(() => {
    const set = new Set(properties.map(p => p.country));
    return Array.from(set).sort();
  }, [properties]);

  // Derive price / area bounds
  const maxPrice = useMemo(() => Math.max(...properties.map(p => p.price_number || 0), 1), [properties]);
  const maxArea = useMemo(() => Math.max(...properties.map(p => p.area || 0), 1), [properties]);

  const getTitle = (p: any) => p[`title_${language}`] || p.title_en;

  const typeLabels: Record<string, string> = {
    villa: t('properties.villa'),
    apartment: t('properties.apartment'),
    land: t('properties.land'),
    house: t('properties.house'),
  };

  const typeFilters = [
    { key: 'all', label: t('properties.filter.all') },
    { key: 'villa', label: t('properties.filter.villa') },
    { key: 'apartment', label: t('properties.filter.apartment') },
    { key: 'land', label: t('properties.filter.land') },
    { key: 'house', label: t('properties.filter.house') },
  ];

  // Apply all filters
  const filtered = useMemo(() => {
    let result = [...properties];

    // Type
    if (typeFilter !== 'all') result = result.filter(p => p.type === typeFilter);

    // Country
    if (countryFilter !== 'all') result = result.filter(p => p.country === countryFilter);

    // Price
    result = result.filter(p => {
      const pn = p.price_number || 0;
      return pn >= priceRange[0] && pn <= priceRange[1];
    });

    // Area
    result = result.filter(p => {
      return p.area >= areaRange[0] && p.area <= areaRange[1];
    });

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p =>
        getTitle(p).toLowerCase().includes(q) ||
        p.location?.toLowerCase().includes(q) ||
        p.country?.toLowerCase().includes(q)
      );
    }

    // Sort
    switch (sortBy) {
      case 'price-asc':
        result.sort((a, b) => (a.price_number || 0) - (b.price_number || 0));
        break;
      case 'price-desc':
        result.sort((a, b) => (b.price_number || 0) - (a.price_number || 0));
        break;
      case 'area-desc':
        result.sort((a, b) => (b.area || 0) - (a.area || 0));
        break;
      case 'newest':
      default:
        result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }

    return result;
  }, [properties, typeFilter, countryFilter, priceRange, areaRange, searchQuery, sortBy, language]);

  const activeFilterCount = [
    typeFilter !== 'all',
    countryFilter !== 'all',
    priceRange[0] > 0 || priceRange[1] < maxPrice,
    areaRange[0] > 0 || areaRange[1] < maxArea,
  ].filter(Boolean).length;

  const resetFilters = () => {
    setTypeFilter('all');
    setCountryFilter('all');
    setPriceRange([0, maxPrice]);
    setAreaRange([0, maxArea]);
    setSearchQuery('');
    setSortBy('newest');
  };

  const formatPrice = (val: number) => {
    if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `$${(val / 1000).toFixed(0)}K`;
    return `$${val}`;
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-20">
        {/* Hero banner */}
        <section className="relative h-64 md:h-80 overflow-hidden">
          <img src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1920&q=80" alt="Properties" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-primary/80" />
          <div className="absolute inset-0 flex items-center justify-center text-center">
            <div>
              <h1 className="font-display text-4xl md:text-6xl font-bold text-primary-foreground mb-3">{t('properties.title')}</h1>
              <p className="text-primary-foreground/70 text-lg">{t('properties.subtitle')}</p>
            </div>
          </div>
        </section>

        <div className="container mx-auto px-4 py-8">
          {/* Search bar + filter toggle */}
          <div className="flex flex-col md:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="absolute start-3 top-3 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder={t('search.placeholder')}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="ps-10 h-11 bg-card border-border"
              />
            </div>
            <div className="flex gap-3">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[180px] h-11 bg-card border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">{t('search.sort.newest')}</SelectItem>
                  <SelectItem value="price-asc">{t('search.sort.priceAsc')}</SelectItem>
                  <SelectItem value="price-desc">{t('search.sort.priceDesc')}</SelectItem>
                  <SelectItem value="area-desc">{t('search.sort.areaDesc')}</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant={showFilters ? 'default' : 'outline'}
                onClick={() => setShowFilters(!showFilters)}
                className={showFilters ? 'bg-gold text-primary hover:bg-gold-dark' : 'border-border'}
              >
                <SlidersHorizontal className="h-4 w-4 me-2" />
                {t('search.filters')}
                {activeFilterCount > 0 && (
                  <span className="ms-1.5 bg-primary text-primary-foreground text-xs rounded-full px-1.5 py-0.5 leading-none">
                    {activeFilterCount}
                  </span>
                )}
              </Button>
            </div>
          </div>

          {/* Advanced filters panel */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden mb-8"
              >
                <div className="bg-card border border-border rounded-2xl p-6 space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-semibold text-lg text-card-foreground">{t('search.advancedFilters')}</h3>
                    <Button variant="ghost" size="sm" onClick={resetFilters} className="text-muted-foreground hover:text-card-foreground gap-1">
                      <X className="h-3.5 w-3.5" /> {t('search.reset')}
                    </Button>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Type */}
                    <div>
                      <label className="text-sm font-medium text-card-foreground mb-2 block">{t('search.type')}</label>
                      <Select value={typeFilter} onValueChange={setTypeFilter}>
                        <SelectTrigger className="bg-background border-border">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {typeFilters.map(f => (
                            <SelectItem key={f.key} value={f.key}>{f.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Country */}
                    <div>
                      <label className="text-sm font-medium text-card-foreground mb-2 block">{t('search.country')}</label>
                      <Select value={countryFilter} onValueChange={setCountryFilter}>
                        <SelectTrigger className="bg-background border-border">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">{t('properties.filter.all')}</SelectItem>
                          {countries.map(c => (
                            <SelectItem key={c} value={c}>{c}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Price range */}
                    <div>
                      <label className="text-sm font-medium text-card-foreground mb-2 block">
                        {t('search.price')}: {formatPrice(priceRange[0])} – {formatPrice(priceRange[1])}
                      </label>
                      <Slider
                        min={0}
                        max={maxPrice}
                        step={50000}
                        value={priceRange}
                        onValueChange={(v) => setPriceRange(v as [number, number])}
                        className="mt-3"
                      />
                    </div>

                    {/* Area range */}
                    <div>
                      <label className="text-sm font-medium text-card-foreground mb-2 block">
                        {t('search.area')}: {areaRange[0].toLocaleString()} – {areaRange[1].toLocaleString()} {t('properties.area')}
                      </label>
                      <Slider
                        min={0}
                        max={maxArea}
                        step={50}
                        value={areaRange}
                        onValueChange={(v) => setAreaRange(v as [number, number])}
                        className="mt-3"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Results count */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-muted-foreground text-sm">
              {t('search.results').replace('{count}', String(filtered.length))}
            </p>
          </div>

          {/* Property grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((prop, i) => (
              <motion.div
                key={prop.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-card rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow group"
              >
                <div className="relative h-56 overflow-hidden">
                  <img src={prop.images?.[0] || '/placeholder.svg'} alt={getTitle(prop)} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" loading="lazy" />
                  <div className="absolute top-3 start-3 bg-gold text-primary text-xs font-bold px-3 py-1 rounded-full">{typeLabels[prop.type]}</div>
                  <div className="absolute bottom-3 end-3 bg-primary/80 backdrop-blur text-primary-foreground text-sm font-bold px-3 py-1 rounded-full">{prop.price}</div>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      if (!isLoggedIn) { toast({ title: t('favorites.loginRequired'), variant: 'destructive' }); return; }
                      toggleFavorite(prop.id);
                    }}
                    className="absolute top-3 end-3 bg-primary/60 backdrop-blur rounded-full p-2 hover:bg-primary transition-colors"
                  >
                    <Heart className={`h-4 w-4 ${isFavorite(prop.id) ? 'fill-red-500 text-red-500' : 'text-white'}`} />
                  </button>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-lg font-semibold text-card-foreground mb-1">{getTitle(prop)}</h3>
                  <p className="text-xs text-muted-foreground mb-3 flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {prop.location}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      {prop.beds && <span className="flex items-center gap-1"><Bed className="h-4 w-4" /> {prop.beds}</span>}
                      {prop.baths && <span className="flex items-center gap-1"><Bath className="h-4 w-4" /> {prop.baths}</span>}
                      <span className="flex items-center gap-1"><Maximize className="h-4 w-4" /> {prop.area} {t('properties.area')}</span>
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

          {/* Empty state */}
          {filtered.length === 0 && (
            <div className="text-center py-20">
              <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-display text-xl font-semibold text-card-foreground mb-2">{t('search.noResults')}</h3>
              <p className="text-muted-foreground mb-4">{t('search.noResultsDesc')}</p>
              <Button onClick={resetFilters} className="bg-gold text-primary hover:bg-gold-dark">
                {t('search.reset')}
              </Button>
            </div>
          )}
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default PropertiesPage;
