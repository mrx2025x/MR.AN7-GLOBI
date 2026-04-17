
CREATE TABLE public.property_videos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title_en TEXT NOT NULL,
  title_ar TEXT,
  title_ru TEXT,
  title_de TEXT,
  description_en TEXT,
  description_ar TEXT,
  description_ru TEXT,
  description_de TEXT,
  video_url TEXT NOT NULL,
  thumbnail_url TEXT,
  property_id UUID REFERENCES public.properties(id) ON DELETE SET NULL,
  category TEXT NOT NULL DEFAULT 'tour',
  duration TEXT,
  views_count INTEGER NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.property_videos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage videos"
ON public.property_videos FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Anyone can view published videos"
ON public.property_videos FOR SELECT
USING (is_published = true);

CREATE TRIGGER update_property_videos_updated_at
BEFORE UPDATE ON public.property_videos
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
