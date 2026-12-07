import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Plus,
  LogOut,
  ArrowLeft,
  Edit2,
  Trash2,
  Star,
  RefreshCw,
  AlertCircle,
  FileText,
  CheckCircle2,
  Clock,
  Loader2,
  Tag,
} from 'lucide-react';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import BrandLogo from '../../components/BrandLogo';
import ContentForm from '../../components/admin/ContentForm';
import { ContentItem, ContentInput } from '../../types/content';
import {
  listAdminContents,
  createContent,
  updateContent,
  deleteContent,
} from '../../services/contentService';

export default function AdminContentsPage() {
  const { user, logout } = useAdminAuth();
  const navigate = useNavigate();

  const [contents, setContents] = useState<ContentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingContent, setEditingContent] = useState<ContentItem | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Delete modal state
  const [deletingContent, setDeletingContent] = useState<ContentItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const fetchContents = useCallback(async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const data = await listAdminContents();
      setContents(data);
    } catch (err) {
      setFetchError('Não foi possível carregar os conteúdos. Verifique sua conexão e tente novamente.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchContents();
  }, [fetchContents]);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const handleOpenCreateForm = () => {
    setEditingContent(null);
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (item: ContentItem) => {
    setEditingContent(item);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingContent(null);
  };

  const handleSaveContent = async (input: ContentInput) => {
    if (!user?.uid) {
      throw new Error('Sessão expirada. Faça login novamente.');
    }

    setIsSaving(true);
    try {
      if (editingContent) {
        await updateContent(editingContent.id, input, user.uid, editingContent);
      } else {
        await createContent(input, user.uid);
      }
      setIsFormOpen(false);
      setEditingContent(null);
      await fetchContents();
    } catch (err) {
      if (err instanceof Error) {
        throw err;
      }
      throw new Error('Falha ao salvar no Firestore. Tente novamente.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingContent) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteContent(deletingContent.id);
      setDeletingContent(null);
      await fetchContents();
    } catch (err) {
      setDeleteError('Ocorreu um erro ao excluir o conteúdo. Tente novamente.');
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDate = (item: ContentItem) => {
    if (!item.updatedAt) return 'Agora';
    try {
      return new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(item.updatedAt.toDate());
    } catch {
      return 'Data indisponível';
    }
  };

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
              to="/admin/categorias"
              className="h-10 px-3.5 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Tag className="w-4 h-4 text-[var(--brand-cyan)]" />
              <span>Categorias</span>
            </Link>

            {!isFormOpen && (
              <button
                onClick={handleOpenCreateForm}
                className="h-10 px-4 bg-[var(--brand-cyan)] hover:bg-[#32c9f5] text-[#0D0F14] rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 shadow-md shadow-[var(--brand-cyan)]/10 whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Novo conteúdo</span>
              </button>
            )}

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

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 sm:p-8">
        {isFormOpen ? (
          <ContentForm
            initialData={editingContent}
            onSave={handleSaveContent}
            onCancel={handleCloseForm}
            isSaving={isSaving}
          />
        ) : (
          <div className="space-y-6">
            {/* Top Title & Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[var(--surface-secondary)] border border-[var(--border-subtle)] rounded-2xl p-6">
              <div>
                <h1 className="text-2xl font-semibold text-white tracking-tight mb-1">
                  Conteúdos Cadastrados
                </h1>
                <p className="text-sm text-[var(--text-secondary)]">
                  Gerencie os artigos, materiais e formações da +Seven armazenados no Firestore.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={fetchContents}
                  disabled={isLoading}
                  className="px-3.5 py-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl text-xs font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
                  title="Atualizar lista"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                  <span>Atualizar</span>
                </button>

                <button
                  onClick={handleOpenCreateForm}
                  className="px-4 py-2 bg-[var(--brand-cyan)] hover:bg-[#32c9f5] text-[#0D0F14] rounded-xl text-xs font-semibold transition-all flex items-center gap-2 shadow-lg shadow-[var(--brand-cyan)]/10"
                >
                  <Plus className="w-4 h-4" />
                  <span>Novo conteúdo</span>
                </button>
              </div>
            </div>

            {/* Error view */}
            {fetchError && (
              <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 text-red-400">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-6 h-6 shrink-0" />
                  <span className="text-sm font-medium">{fetchError}</span>
                </div>
                <button
                  onClick={fetchContents}
                  className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-white rounded-xl text-xs font-semibold transition-colors flex items-center gap-2 shrink-0"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Tentar novamente</span>
                </button>
              </div>
            )}

            {/* Loading view */}
            {isLoading ? (
              <div className="p-12 text-center bg-[var(--surface-secondary)] border border-[var(--border-subtle)] rounded-2xl">
                <Loader2 className="w-8 h-8 text-[var(--brand-cyan)] animate-spin mx-auto mb-3" />
                <p className="text-sm text-[var(--text-secondary)]">Carregando conteúdos do Firestore...</p>
              </div>
            ) : contents.length === 0 ? (
              /* Empty state */
              <div className="p-12 text-center bg-[var(--surface-secondary)] border border-[var(--border-subtle)] rounded-2xl max-w-lg mx-auto space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-[var(--text-tertiary)]">
                  <FileText className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-semibold text-white">
                    Nenhum conteúdo cadastrado.
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)]">
                    Crie o primeiro conteúdo usando o botão “Novo conteúdo”.
                  </p>
                </div>
                <button
                  onClick={handleOpenCreateForm}
                  className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--brand-cyan)] hover:bg-[#32c9f5] text-[#0D0F14] font-semibold rounded-xl text-sm transition-all shadow-lg shadow-[var(--brand-cyan)]/10"
                >
                  <Plus className="w-4 h-4" />
                  <span>Novo conteúdo</span>
                </button>
              </div>
            ) : (
              /* List Table / Cards */
              <div className="bg-[var(--surface-secondary)] border border-[var(--border-subtle)] rounded-2xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border-subtle)] bg-white/[0.02] text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                        <th className="py-4 px-6">Título</th>
                        <th className="py-4 px-6">Categoria</th>
                        <th className="py-4 px-6">Status</th>
                        <th className="py-4 px-6">Destaque</th>
                        <th className="py-4 px-6">Última atualização</th>
                        <th className="py-4 px-6 text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
                      {contents.map((item) => (
                        <tr key={item.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="py-4 px-6 font-medium text-white max-w-xs truncate">
                            {item.title}
                          </td>
                          <td className="py-4 px-6">
                            <span className="px-2.5 py-1 bg-white/5 border border-white/10 rounded-lg text-xs font-medium text-[var(--text-secondary)]">
                              {item.category}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            {item.status === 'published' ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg text-xs font-medium">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Publicado
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-lg text-xs font-medium">
                                <Clock className="w-3.5 h-3.5" />
                                Rascunho
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-6">
                            {item.featured ? (
                              <span className="inline-flex items-center gap-1 text-xs text-[var(--brand-cyan)] font-medium">
                                <Star className="w-3.5 h-3.5 fill-[var(--brand-cyan)]" />
                                Sim
                              </span>
                            ) : (
                              <span className="text-xs text-[var(--text-tertiary)]">Não</span>
                            )}
                          </td>
                          <td className="py-4 px-6 text-xs text-[var(--text-secondary)] font-mono">
                            {formatDate(item)}
                          </td>
                          <td className="py-4 px-6 text-right space-x-2">
                            <button
                              onClick={() => handleOpenEditForm(item)}
                              className="p-2 text-[var(--text-secondary)] hover:text-white hover:bg-white/5 rounded-lg transition-colors inline-flex items-center"
                              title="Editar conteúdo"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeletingContent(item)}
                              className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors inline-flex items-center"
                              title="Excluir conteúdo"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Confirmation Modal for Delete */}
      {deletingContent && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--surface-secondary)] border border-[var(--border-subtle)] rounded-2xl p-6 max-w-md w-full space-y-5 shadow-2xl">
            <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center">
              <Trash2 className="w-5 h-5" />
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-white">
                Confirmar exclusão
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Tem certeza que deseja excluir o conteúdo <strong className="text-white">"{deletingContent.title}"</strong>? Esta ação não poderá ser desfeita.
              </p>
            </div>

            {deleteError && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{deleteError}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setDeletingContent(null)}
                disabled={isDeleting}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-medium transition-colors disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-xl text-xs transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Excluindo...</span>
                  </>
                ) : (
                  <span>Confirmar exclusão</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-[var(--border-subtle)] py-4 text-center text-xs text-[var(--text-tertiary)]">
        +Seven &copy; {new Date().getFullYear()} — Gerenciamento de Conteúdos
      </footer>
    </div>
  );
}
