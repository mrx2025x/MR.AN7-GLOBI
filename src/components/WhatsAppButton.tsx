import { MessageCircle } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';

const WhatsAppButton = () => {
  const { t } = useLanguage();

  return (
    <a
      href="https://wa.me/15551234567?text=Hello%20MR.AN7"
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 end-6 z-50 flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-3 rounded-full shadow-lg hover:shadow-xl transition-all animate-float group"
      aria-label={t('contact.whatsapp')}
    >
      <MessageCircle className="h-6 w-6" />
      <span className="hidden sm:inline text-sm font-medium">{t('contact.whatsapp')}</span>
    </a>
  );
};

export default WhatsAppButton;
