import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/i18n/LanguageContext';
import { Lock, Mail, User, ArrowLeft } from 'lucide-react';
import Header from '@/components/Header';

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useLanguage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast({ title: t('auth.loginSuccess') });
        navigate('/');
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name } },
        });
        if (error) throw error;
        toast({ title: t('auth.signupSuccess') });
        navigate('/');
      }
    } catch (err: any) {
      toast({ title: t('auth.error'), description: err.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-20 flex items-center justify-center min-h-screen px-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="font-display text-3xl font-bold text-foreground">
              {isLogin ? t('auth.login') : t('auth.signup')}
            </h1>
            <p className="text-muted-foreground mt-2">
              {isLogin ? t('auth.loginSubtitle') : t('auth.signupSubtitle')}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="bg-card rounded-2xl p-8 shadow-xl border space-y-5">
            {!isLogin && (
              <div className="relative">
                <User className="absolute start-3 top-3.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t('auth.name')}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required={!isLogin}
                  className="ps-10 h-12"
                />
              </div>
            )}
            <div className="relative">
              <Mail className="absolute start-3 top-3.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="email"
                placeholder={t('auth.email')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="ps-10 h-12"
              />
            </div>
            <div className="relative">
              <Lock className="absolute start-3 top-3.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="password"
                placeholder={t('auth.password')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="ps-10 h-12"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-gold hover:bg-gold-dark text-primary font-semibold rounded-full"
            >
              {loading ? '...' : isLogin ? t('auth.loginBtn') : t('auth.signupBtn')}
            </Button>

            <p className="text-center text-sm text-muted-foreground">
              {isLogin ? t('auth.noAccount') : t('auth.hasAccount')}{' '}
              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="text-gold hover:underline font-medium"
              >
                {isLogin ? t('auth.signupLink') : t('auth.loginLink')}
              </button>
            </p>
          </form>

          <div className="text-center mt-6">
            <Button variant="ghost" onClick={() => navigate('/')} className="text-muted-foreground">
              <ArrowLeft className="h-4 w-4 me-1" /> {t('auth.backHome')}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Auth;
