import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { useSiteSettings } from '@/hooks/useSiteSettings';

const Footer = () => {
  const { t } = useLanguage();
  const { settings } = useSiteSettings();

  const socials = [
    { key: 'facebook', label: 'F', url: settings.facebook },
    { key: 'instagram', label: 'I', url: settings.instagram },
    { key: 'twitter', label: 'X', url: settings.twitter },
    { key: 'linkedin', label: 'L', url: settings.linkedin },
    { key: 'youtube', label: 'Y', url: settings.youtube },
    { key: 'tiktok', label: 'T', url: settings.tiktok },
  ].filter(s => s.url);

  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-1">
            <h3 className="font-display text-3xl font-bold text-gradient-gold mb-4">MR.AN7</h3>
            <p className="text-primary-foreground/70 text-sm leading-relaxed">{t('footer.desc')}</p>
          </div>

          <div>
            <h4 className="font-display text-lg font-semibold text-gold mb-4">{t('footer.links')}</h4>
            <ul className="space-y-2">
              <li><Link to="/" className="text-sm text-primary-foreground/70 hover:text-gold transition-colors">{t('nav.home')}</Link></li>
              <li><Link to="/properties" className="text-sm text-primary-foreground/70 hover:text-gold transition-colors">{t('nav.properties')}</Link></li>
              <li><Link to="/about" className="text-sm text-primary-foreground/70 hover:text-gold transition-colors">{t('nav.about')}</Link></li>
              <li><Link to="/contact" className="text-sm text-primary-foreground/70 hover:text-gold transition-colors">{t('nav.contact')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-lg font-semibold text-gold mb-4">{t('footer.contact')}</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-sm text-primary-foreground/70">
                <Mail className="h-4 w-4 text-gold" /> {settings.email_primary}
              </li>
              <li className="flex items-center gap-2 text-sm text-primary-foreground/70">
                <Phone className="h-4 w-4 text-gold" /> {settings.phone_primary}
              </li>
              <li className="flex items-start gap-2 text-sm text-primary-foreground/70">
                <MapPin className="h-4 w-4 text-gold mt-0.5" /> {settings.address}
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-lg font-semibold text-gold mb-4">{t('footer.follow')}</h4>
            <div className="flex gap-3">
              {socials.length > 0 ? socials.map((s) => (
                <a
                  key={s.key}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full border border-gold/30 flex items-center justify-center text-xs text-gold hover:bg-gold hover:text-primary transition-all"
                >
                  {s.label}
                </a>
              )) : (
                ['F', 'I', 'X', 'L'].map((l) => (
                  <span key={l} className="w-10 h-10 rounded-full border border-gold/30 flex items-center justify-center text-xs text-gold/40">{l}</span>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-gold/20 mt-12 pt-8 text-center">
          <p className="text-sm text-primary-foreground/50">
            © {new Date().getFullYear()} MR.AN7. {t('footer.rights')}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
