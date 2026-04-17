
-- Partnership properties table
CREATE TABLE public.partnership_properties (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title_en TEXT NOT NULL,
  title_ar TEXT,
  title_ru TEXT,
  title_de TEXT,
  description_en TEXT,
  description_ar TEXT,
  description_ru TEXT,
  description_de TEXT,
  type TEXT NOT NULL DEFAULT 'property',
  location TEXT NOT NULL,
  country TEXT NOT NULL,
  total_price NUMERIC NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  total_shares NUMERIC NOT NULL DEFAULT 100,
  available_shares NUMERIC NOT NULL DEFAULT 100,
  min_share_percent NUMERIC NOT NULL DEFAULT 5,
  max_share_percent NUMERIC NOT NULL DEFAULT 50,
  images TEXT[] DEFAULT '{}'::TEXT[],
  status TEXT NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.partnership_properties ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage partnership properties"
  ON public.partnership_properties FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Anyone can view open partnership properties"
  ON public.partnership_properties FOR SELECT
  USING (status = 'open');

-- Partnership applications table
CREATE TABLE public.partnership_applications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  property_id UUID NOT NULL REFERENCES public.partnership_properties(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  country TEXT NOT NULL,
  whatsapp_number TEXT NOT NULL,
  email TEXT NOT NULL,
  share_percent NUMERIC NOT NULL,
  investment_amount NUMERIC NOT NULL,
  id_document_url TEXT,
  signature_url TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.partnership_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage partnership applications"
  ON public.partnership_applications FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Anyone can submit a partnership application"
  ON public.partnership_applications FOR INSERT
  WITH CHECK (full_name IS NOT NULL AND email IS NOT NULL AND whatsapp_number IS NOT NULL AND share_percent > 0);

-- Triggers for updated_at
CREATE TRIGGER update_partnership_properties_updated_at
  BEFORE UPDATE ON public.partnership_properties
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_partnership_applications_updated_at
  BEFORE UPDATE ON public.partnership_applications
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Storage bucket for ID docs and signatures
INSERT INTO storage.buckets (id, name, public) VALUES ('partnership-docs', 'partnership-docs', true);

CREATE POLICY "Anyone can upload partnership docs"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'partnership-docs');

CREATE POLICY "Anyone can view partnership docs"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'partnership-docs');

CREATE POLICY "Admins can delete partnership docs"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'partnership-docs' AND public.has_role(auth.uid(), 'admin'));

-- Enable realtime for applications
ALTER PUBLICATION supabase_realtime ADD TABLE public.partnership_applications;
