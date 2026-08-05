import React, { useState, FormEvent, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import BrandLogo from '../../components/BrandLogo';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login, user, isAdmin, loading } = useAdminAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user && isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [user, isAdmin, loading, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMsg('Por favor, preencha o e-mail e a senha.');
      return;
    }

    setIsSubmitting(true);

    try {
      await login(trimmedEmail, password);
      navigate('/admin', { replace: true });
    } catch (err: unknown) {
      if (err instanceof Error && err.message === 'Acesso não autorizado para esta conta.') {
        setErrorMsg('Acesso não autorizado para esta conta.');
      } else {
        setErrorMsg('Não foi possível entrar. Verifique o e-mail e a senha.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0F14] text-[#F7F8FA] flex items-center justify-center p-4 sm:p-6 antialiased">
      <div className="w-full max-w-md">
        {/* Header / Logo */}
        <div className="text-center mb-8">
          <div className="inline-block mb-6 p-2 rounded-xl bg-white/5 border border-white/10">
            <BrandLogo variant="negative" className="h-10 w-auto" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white mb-2">
            Painel Administrativo
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Acesso exclusivo para gestores autorizados
          </p>
        </div>

        {/* Card */}
        <div className="bg-[var(--surface-secondary)] border border-[var(--border-subtle)] rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-md">
          {errorMsg && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 text-red-400 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                E-mail
              </label>
              <div className="relative">
                <Mail className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu.email@exemplo.com"
                  disabled={isSubmitting}
                  className="w-full pl-11 pr-4 py-3 bg-[var(--surface-primary)] border border-[var(--border-subtle)] focus:border-[var(--brand-cyan)] focus:ring-1 focus:ring-[var(--brand-cyan)] rounded-xl text-sm text-white placeholder-[var(--text-tertiary)] outline-none transition-all disabled:opacity-50"
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                Senha
              </label>
              <div className="relative">
                <Lock className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]" />
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={isSubmitting}
                  className="w-full pl-11 pr-4 py-3 bg-[var(--surface-primary)] border border-[var(--border-subtle)] focus:border-[var(--brand-cyan)] focus:ring-1 focus:ring-[var(--brand-cyan)] rounded-xl text-sm text-white placeholder-[var(--text-tertiary)] outline-none transition-all disabled:opacity-50"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-6 bg-[var(--brand-cyan)] hover:bg-[#32c9f5] text-[#0D0F14] font-medium rounded-xl text-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-[var(--brand-cyan)]/10 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Entrando...</span>
                </>
              ) : (
                <>
                  <span>Entrar no painel</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>

        <div className="mt-8 text-center text-xs text-[var(--text-tertiary)]">
          &copy; {new Date().getFullYear()} +Seven. Todos os direitos reservados.
        </div>
      </div>
    </div>
  );
}
