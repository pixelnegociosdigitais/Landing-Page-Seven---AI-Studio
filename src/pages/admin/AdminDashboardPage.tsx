import { useNavigate, Link } from 'react-router-dom';
import { LogOut, ShieldCheck, FileText, Tag, ArrowRight } from 'lucide-react';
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
    <div className="min-h-screen bg-[#0D0F14] text-[#F7F8FA] flex flex-col antialiased">
      {/* Admin Header */}
      <header className="border-b border-[var(--border-subtle)] bg-[var(--surface-secondary)] px-4 sm:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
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
        <div className="w-full max-w-xl bg-[var(--surface-secondary)] border border-[var(--border-subtle)] rounded-2xl p-8 text-center space-y-6 shadow-xl">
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

          {/* Quick Access Module Cards */}
          <div className="space-y-4">
            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/10 text-left space-y-4 hover:border-[var(--brand-cyan)]/40 transition-colors">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[var(--brand-cyan)]/10 text-[var(--brand-cyan)]">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Gerenciamento de Conteúdos
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Crie, edite, publique e exclua os materiais da coleção contents no Firestore.
                  </p>
                </div>
              </div>

              <Link
                to="/admin/conteudos"
                className="w-full py-3 px-4 bg-[var(--brand-cyan)] hover:bg-[#32c9f5] text-[#0D0F14] font-semibold rounded-xl text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-[var(--brand-cyan)]/10"
              >
                <span>Gerenciar conteúdos</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/10 text-left space-y-4 hover:border-[var(--brand-cyan)]/40 transition-colors">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[var(--brand-cyan)]/10 text-[var(--brand-cyan)]">
                  <Tag className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Gerenciamento de Categorias
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Cadastre, ative e desative as categorias de conteúdos no Firestore.
                  </p>
                </div>
              </div>

              <Link
                to="/admin/categorias"
                className="w-full py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold rounded-xl text-sm transition-all flex items-center justify-center gap-2"
              >
                <span>Gerenciar categorias</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/10 text-left space-y-4">
              <h2 className="text-base font-semibold text-white">Gerenciamento de Parceiros</h2>
              <p className="text-xs text-[var(--text-secondary)]">Cadastre e organize as logomarcas dos parceiros da +Seven.</p>
              <Link to="/admin/parceiros" className="w-full py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2">Gerenciar parceiros <ArrowRight className="w-4 h-4" /></Link>
            </div>
            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/10 text-left space-y-4">
              <h2 className="text-base font-semibold text-white">Gerenciamento de Notícias</h2>
              <p className="text-xs text-[var(--text-secondary)]">Crie, edite e publique notícias com textos e imagens.</p>
              <Link to="/admin/noticias" className="w-full py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2">Gerenciar notícias <ArrowRight className="w-4 h-4" /></Link>
            </div>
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
