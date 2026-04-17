import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface SiteSettings {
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
  telegram: string;
  payment_methods: string;
  currency: string;
  site_title: string;
  site_description: string;
  working_hours: string;
}

const defaults: SiteSettings = {
  phone_primary: '+1 (555) 123-4567',
  phone_secondary: '',
  whatsapp: '+15551234567',
  email_primary: 'info@mran7.com',
  email_secondary: '',
  address: 'International Business Center',
  facebook: '', instagram: '', twitter: '', linkedin: '', youtube: '', tiktok: '',
  telegram: '',
  payment_methods: 'Bank Transfer, Wire Transfer, Crypto',
  currency: 'USD',
  site_title: 'MR.AN7 Global Real Estate',
  site_description: 'Premium properties and land investments worldwide',
  working_hours: '9:00 AM - 6:00 PM (Mon-Sat)',
};

export const useSiteSettings = () => {
  const [settings, setSettings] = useState<SiteSettings>(defaults);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('site_settings').select('*').then(({ data }) => {
      if (data && data.length > 0) {
        const s: any = { ...defaults };
        data.forEach((row: any) => {
          if (row.key in s) {
            s[row.key] = typeof row.value === 'string' ? row.value : (row.value as any)?.value || row.value;
          }
        });
        setSettings(s);
      }
      setLoading(false);
    });
  }, []);

  return { settings, loading };
};
