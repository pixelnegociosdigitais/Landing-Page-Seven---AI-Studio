import { useNavigate, Link } from 'react-router-dom';
import { LogOut, ShieldCheck, FileText, Tag, ArrowRight, Handshake, Newspaper } from 'lucide-react';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import BrandLogo from '../../components/BrandLogo';

export default function AdminDashboardPage() {
  const { user, logout } = useAdminAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="seven-admin min-h-screen bg-[#0D0F14] text-[#F7F8FA] flex flex-col antialiased">
      {/* Admin Header */}
      <header className="border-b border-[var(--border-subtle)] bg-[var(--surface-secondary)] px-4 sm:px-8 py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <BrandLogo variant="negative" className="max-h-8 sm:max-h-9 lg:max-h-10 w-auto max-w-[180px] sm:max-w-[240px] lg:max-w-[280px]" />
            <div className="hidden sm:block h-5 w-px bg-white/10" />
            <span className="hidden sm:inline-block text-xs uppercase tracking-widest text-[var(--brand-cyan)] font-semibold">
              Painel Administrativo
            </span>
          </div>

          <div className="flex items-center gap-4">
            {user?.email && (
              <span className="text-xs text-[var(--text-secondary)] font-mono bg-white/5 px-3 py-1.5 rounded-lg border border-white/10">
                {user.email}
              </span>
            )}
            <button
              onClick={handleLogout}
              className="px-3.5 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg text-xs font-medium transition-colors flex items-center gap-2"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 sm:p-8 flex items-center justify-center">
        <div className="w-full max-w-4xl bg-[var(--surface-secondary)] border border-[var(--border-subtle)] rounded-2xl p-4 sm:p-8 text-center space-y-6 shadow-xl">
          <div className="w-12 h-12 rounded-2xl bg-[var(--brand-cyan)]/10 text-[var(--brand-cyan)] flex items-center justify-center mx-auto border border-[var(--brand-cyan)]/20">
            <ShieldCheck className="w-6 h-6" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-semibold text-white tracking-tight">
              Painel Administrativo
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Sessão autenticada e autorizada para gestão do sistema +Seven.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { title: 'Gerenciamento de Conteúdos', description: 'Crie, edite, publique e exclua os materiais.', to: '/admin/conteudos', label: 'Gerenciar conteúdos', Icon: FileText },
              { title: 'Gerenciamento de Categorias', description: 'Cadastre, ative e desative as categorias de conteúdos.', to: '/admin/categorias', label: 'Gerenciar categorias', Icon: Tag },
              { title: 'Gerenciamento de Parceiros', description: 'Cadastre e organize as logomarcas dos parceiros da +Seven.', to: '/admin/parceiros', label: 'Gerenciar parceiros', Icon: Handshake },
              { title: 'Gerenciamento de Notícias', description: 'Crie, edite e publique notícias com textos e imagens.', to: '/admin/noticias', label: 'Gerenciar notícias', Icon: Newspaper },
            ].map(({title, description, to, label, Icon}) => (
              <div key={to} className="p-5 rounded-2xl bg-white/[0.02] border border-white/10 text-left flex flex-col gap-4 hover:border-[var(--brand-cyan)]/40 transition-colors">
                <div className="flex items-start gap-3 flex-1">
                  <div className="shrink-0 p-2.5 rounded-xl bg-[var(--brand-cyan)]/10 text-[var(--brand-cyan)]"><Icon className="w-5 h-5" /></div>
                  <div className="min-w-0 space-y-1"><h2>{title}</h2><p className="seven-module-description">{description}</p></div>
                </div>
                <Link to={to} className="w-full py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold rounded-xl text-sm transition-colors flex items-center justify-center gap-2">
                  {label}<ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Admin Footer */}
      <footer className="border-t border-[var(--border-subtle)] py-4 text-center text-xs text-[var(--text-tertiary)]">
        +Seven &copy; {new Date().getFullYear()} — Painel Administrativo
      </footer>
    </div>
  );
}
