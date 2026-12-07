import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  FileText,
  LogOut,
  Plus,
  Tag,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  X,
  Power,
} from 'lucide-react';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import BrandLogo from '../../components/BrandLogo';
import { ContentCategoryItem } from '../../types/contentCategory';
import {
  listAdminCategories,
  createContentCategory,
  toggleContentCategoryActive,
} from '../../services/contentCategoryService';
import { generateCategorySlug } from '../../lib/categorySlug';

export default function AdminCategoriesPage() {
  const { user, logout } = useAdminAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState<ContentCategoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Form modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [categoryName, setCategoryName] = useState('');
  const [categoryActive, setCategoryActive] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Toggle active confirmation modal state
  const [deactivatingCategory, setDeactivatingCategory] = useState<ContentCategoryItem | null>(null);
  const [isToggling, setIsToggling] = useState(false);

  const fetchCategories = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await listAdminCategories();
      setCategories(data);
    } catch (err) {
      console.error('Erro ao carregar categorias:', err);
      setLoadError('Não foi possível carregar as categorias. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const handleOpenForm = () => {
    setCategoryName('');
    setCategoryActive(true);
    setFormError(null);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    if (isSaving) return;
    setIsFormOpen(false);
    setCategoryName('');
    setFormError(null);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmed = categoryName.trim().replace(/\s+/g, ' ');
    if (!trimmed) {
      setFormError('Nome da categoria é obrigatório.');
      return;
    }

    if (trimmed.length < 2 || trimmed.length > 60) {
      setFormError('O nome deve possuir entre 2 e 60 caracteres.');
      return;
    }

    const slug = generateCategorySlug(trimmed);
    if (slug.length < 2 || slug.length > 80) {
      setFormError('Não foi possível gerar um identificador válido para esta categoria.');
      return;
    }

    if (!user?.uid) {
      setFormError('Sessão expirada. Faça login novamente.');
      return;
    }

    setIsSaving(true);
    try {
      await createContentCategory(
        { name: trimmed, active: categoryActive },
        user.uid
      );
      setIsFormOpen(false);
      setCategoryName('');
      await fetchCategories();
    } catch (err: unknown) {
      if (err instanceof Error && err.message) {
        setFormError(err.message);
      } else {
        setFormError('Não foi possível salvar a categoria. Tente novamente.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDeactivate = async () => {
    if (!deactivatingCategory || !user?.uid) return;

    setIsToggling(true);
    try {
      await toggleContentCategoryActive(deactivatingCategory, false, user.uid);
      setDeactivatingCategory(null);
      await fetchCategories();
    } catch (err) {
      console.error('Erro ao desativar categoria:', err);
      alert('Não foi possível desativar a categoria. Tente novamente.');
    } finally {
      setIsToggling(false);
    }
  };

  const handleActivateCategory = async (category: ContentCategoryItem) => {
    if (!user?.uid) return;
    setIsLoading(true);
    try {
      await toggleContentCategoryActive(category, true, user.uid);
      await fetchCategories();
    } catch (err) {
      console.error('Erro ao ativar categoria:', err);
      alert('Não foi possível ativar a categoria. Tente novamente.');
      setIsLoading(false);
    }
  };

  const slugPreview = categoryName.trim() ? generateCategorySlug(categoryName) : '';

  return (
    <div className="seven-admin min-h-screen bg-[#0D0F14] text-[#F7F8FA] flex flex-col antialiased">
      {/* Header */}
      <header className="border-b border-[var(--border-subtle)] bg-[var(--surface-secondary)] px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap sm:flex-nowrap items-center justify-between gap-4">
          <div className="flex items-center shrink-0">
            <BrandLogo variant="negative" className="max-h-8 sm:max-h-9 lg:max-h-10 w-auto max-w-[180px] sm:max-w-[240px] lg:max-w-[280px]" />
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              to="/admin"
              className="h-10 px-3.5 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Painel</span>
            </Link>

            <Link
              to="/admin/conteudos"
              className="h-10 px-3.5 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <FileText className="w-4 h-4 text-[var(--brand-cyan)]" />
              <span>Conteúdos</span>
            </Link>

            <button
              onClick={handleLogout}
              className="h-10 px-3.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-xl text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <LogOut className="w-4 h-4" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 sm:p-8 space-y-6">
        {/* Title Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[var(--surface-secondary)] border border-[var(--border-subtle)] rounded-2xl p-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[var(--brand-cyan)]">
              <Tag className="w-4 h-4" />
              <span>Taxonomia e Organização</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Gerenciamento de Categorias
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              Cadastre e gerencie as categorias utilizadas para a organização dos conteúdos da +Seven.
            </p>
          </div>

          <button
            onClick={handleOpenForm}
            className="h-11 px-4 bg-[var(--brand-cyan)] hover:bg-[#32c9f5] text-[#0D0F14] rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 shadow-md shadow-[var(--brand-cyan)]/10 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nova categoria</span>
          </button>
        </div>

        {/* Categories List or State Views */}
        {isLoading ? (
          <div className="bg-[var(--surface-secondary)] border border-[var(--border-subtle)] rounded-2xl p-12 text-center space-y-4">
            <RefreshCw className="w-8 h-8 text-[var(--brand-cyan)] animate-spin mx-auto" />
            <p className="text-sm text-[var(--text-secondary)]">Carregando categorias...</p>
          </div>
        ) : loadError ? (
          <div className="bg-[var(--surface-secondary)] border border-red-500/30 rounded-2xl p-8 text-center space-y-4">
            <AlertCircle className="w-10 h-10 text-red-400 mx-auto" />
            <p className="text-sm text-red-200">{loadError}</p>
            <button
              onClick={fetchCategories}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-medium transition-colors inline-flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Tentar novamente</span>
            </button>
          </div>
        ) : categories.length === 0 ? (
          <div className="bg-[var(--surface-secondary)] border border-[var(--border-subtle)] rounded-2xl p-12 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-[var(--text-tertiary)]">
              <Tag className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-white">
                Nenhuma categoria cadastrada.
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Cadastre a primeira categoria usando o botão “Nova categoria”.
              </p>
            </div>
            <button
              onClick={handleOpenForm}
              className="mt-2 px-4 py-2 bg-[var(--brand-cyan)] hover:bg-[#32c9f5] text-[#0D0F14] rounded-xl text-xs font-semibold transition-all inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Nova categoria</span>
            </button>
          </div>
        ) : (
          <div className="bg-[var(--surface-secondary)] border border-[var(--border-subtle)] rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.02] text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
                    <th className="py-3.5 px-4 sm:px-6">Nome da Categoria</th>
                    <th className="py-3.5 px-4 sm:px-6">Identificador (slug)</th>
                    <th className="py-3.5 px-4 sm:px-6">Status</th>
                    <th className="py-3.5 px-4 sm:px-6 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-sm">
                  {categories.map((cat) => (
                    <tr key={cat.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-4 px-4 sm:px-6 font-semibold text-white">
                        {cat.name}
                      </td>
                      <td className="py-4 px-4 sm:px-6 font-mono text-xs text-[var(--brand-cyan)]">
                        {cat.slug}
                      </td>
                      <td className="py-4 px-4 sm:px-6">
                        {cat.active ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Ativa</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/5 text-[var(--text-tertiary)] border border-white/10">
                            <Power className="w-3.5 h-3.5" />
                            <span>Inativa</span>
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4 sm:px-6 text-right">
                        {cat.active ? (
                          <button
                            onClick={() => setDeactivatingCategory(cat)}
                            className="px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 rounded-lg text-xs font-medium transition-colors"
                          >
                            Desativar
                          </button>
                        ) : (
                          <button
                            onClick={() => handleActivateCategory(cat)}
                            className="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-lg text-xs font-medium transition-colors"
                          >
                            Ativar
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Modal Nova Categoria */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#12151C] border border-[var(--border-subtle)] rounded-2xl max-w-lg w-full p-6 space-y-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <Tag className="w-5 h-5 text-[var(--brand-cyan)]" />
                <h2 className="text-lg font-bold text-white">Nova Categoria</h2>
              </div>
              <button
                onClick={handleCloseForm}
                disabled={isSaving}
                className="text-[var(--text-tertiary)] hover:text-white transition-colors p-1 rounded-lg hover:bg-white/5 disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-5">
              {formError && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-2 text-xs text-red-300">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
                  Nome da categoria <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={categoryName}
                  onChange={(e) => {
                    setCategoryName(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="Ex: Gestão Pública"
                  maxLength={60}
                  disabled={isSaving}
                  autoFocus
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-[var(--text-tertiary)] focus:outline-none focus:border-[var(--brand-cyan)] transition-colors text-sm"
                />
                <p className="text-[11px] text-[var(--text-tertiary)]">
                  Mínimo de 2 e máximo de 60 caracteres.
                </p>
              </div>

              {/* Slug Preview */}
              <div className="space-y-1.5 p-3 rounded-xl bg-white/[0.02] border border-white/5">
                <span className="block text-[11px] font-medium text-[var(--text-tertiary)] uppercase tracking-wider">
                  Identificador gerado (slug):
                </span>
                <span className="block font-mono text-xs text-[var(--brand-cyan)] break-all min-h-[1.25rem]">
                  {slugPreview || '—'}
                </span>
              </div>

              {/* Checkbox Active */}
              <label className="flex items-center gap-3 cursor-pointer group select-none">
                <input
                  type="checkbox"
                  checked={categoryActive}
                  onChange={(e) => setCategoryActive(e.target.checked)}
                  disabled={isSaving}
                  className="w-4 h-4 rounded border-white/20 bg-white/5 text-[var(--brand-cyan)] focus:ring-0 focus:ring-offset-0 cursor-pointer accent-[var(--brand-cyan)]"
                />
                <span className="text-xs sm:text-sm text-white font-medium group-hover:text-[var(--brand-cyan)] transition-colors">
                  Categoria ativa (disponível para associação)
                </span>
              </label>

              {/* Buttons */}
              <div className="flex items-center justify-end gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={handleCloseForm}
                  disabled={isSaving}
                  className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl text-xs font-medium transition-colors disabled:opacity-50"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 bg-[var(--brand-cyan)] hover:bg-[#32c9f5] text-[#0D0F14] rounded-xl text-xs font-semibold transition-all shadow-md shadow-[var(--brand-cyan)]/10 disabled:opacity-50 flex items-center gap-2"
                >
                  {isSaving ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Salvando...</span>
                    </>
                  ) : (
                    <span>Salvar categoria</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Deactivation */}
      {deactivatingCategory && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#12151C] border border-[var(--border-subtle)] rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150">
            <div className="space-y-2">
              <h3 className="text-base font-bold text-white">
                Desativar a categoria “{deactivatingCategory.name}”?
              </h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Os conteúdos existentes que utilizam essa categoria não serão excluídos, mas ela deixará de aparecer para novos cadastros depois da integração com o formulário.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => setDeactivatingCategory(null)}
                disabled={isToggling}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl text-xs font-medium transition-colors disabled:opacity-50"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={handleConfirmDeactivate}
                disabled={isToggling}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-xl text-xs transition-colors shadow-md disabled:opacity-50 flex items-center gap-2"
              >
                {isToggling ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Desativando...</span>
                  </>
                ) : (
                  <span>Desativar categoria</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-[var(--border-subtle)] py-4 text-center text-xs text-[var(--text-tertiary)]">
        +Seven &copy; {new Date().getFullYear()} — Painel Administrativo
      </footer>
    </div>
  );
}
