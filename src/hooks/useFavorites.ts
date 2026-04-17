import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useFavorites = () => {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user?.id || null);
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUserId(session?.user?.id || null);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId) { setFavorites([]); return; }
    setLoading(true);
    supabase
      .from('favorites')
      .select('property_id')
      .eq('user_id', userId)
      .then(({ data }) => {
        setFavorites(data?.map(r => r.property_id) || []);
        setLoading(false);
      });
  }, [userId]);

  const toggleFavorite = useCallback(async (propertyId: string) => {
    if (!userId) return false;
    const isFav = favorites.includes(propertyId);
    if (isFav) {
      setFavorites(prev => prev.filter(id => id !== propertyId));
      await supabase.from('favorites').delete().eq('user_id', userId).eq('property_id', propertyId);
    } else {
      setFavorites(prev => [...prev, propertyId]);
      await supabase.from('favorites').insert({ user_id: userId, property_id: propertyId });
    }
    return true;
  }, [userId, favorites]);

  const isFavorite = useCallback((propertyId: string) => favorites.includes(propertyId), [favorites]);

  return { favorites, toggleFavorite, isFavorite, isLoggedIn: !!userId, loading };
};
