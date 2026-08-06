import React, { useState, useEffect, useCallback, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, AlertCircle, Save, X, RefreshCw, Tag } from 'lucide-react';
import { ContentItem, ContentInput, ContentCategory, ContentStatus } from '../../types/content';
import { ContentCategoryItem } from '../../types/contentCategory';
import { listActiveContentCategories } from '../../services/contentCategoryService';

interface ContentFormProps {
  initialData?: ContentItem | null;
  onSave: (input: ContentInput) => Promise<void>;
  onCancel: () => void;
  isSaving: boolean;
}

export default function ContentForm({
  initialData,
  onSave,
  onCancel,
  isSaving,
}: ContentFormProps) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [category, setCategory] = useState<ContentCategory>(
    initialData?.category || ''
  );
  const [description, setDescription] = useState(initialData?.description || '');
  const [content, setContent] = useState(initialData?.content || '');
  const [readTime, setReadTime] = useState(initialData?.readTime || '5 min de leitura');
  const [status, setStatus] = useState<ContentStatus>(initialData?.status || 'draft');
  const [featured, setFeatured] = useState(initialData?.featured || false);

  const [categories, setCategories] = useState<ContentCategoryItem[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    setIsLoadingCategories(true);
    setCategoriesError(null);
    try {
      const activeList = await listActiveContentCategories();
      setCategories(activeList);
    } catch (err) {
      console.error('Erro ao carregar categorias ativas:', err);
      setCategoriesError('Não foi possível carregar as categorias.');
    } finally {
      setIsLoadingCategories(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Determine if initialData.category is an inactive category that should be preserved in options during editing
  const isInitialCategoryInactive =
    Boolean(initialData?.category) &&
    !isLoadingCategories &&
    !categoriesError &&
    !categories.some((c) => c.name === initialData?.category);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (isLoadingCategories) {
      setErrorMessage('Aguarde o carregamento das categorias.');
      return;
    }

    if (categoriesError) {
      setErrorMessage('Não foi possível carregar as categorias.');
      return;
    }

    const trimmedCategory = category.trim();
    if (!trimmedCategory) {
      setErrorMessage('Selecione uma categoria válida.');
      return;
    }

    // Category validation: must be an active category OR the existing initialData category
    const isActiveVal = categories.some((c) => c.name === trimmedCategory);
    const isInitialVal = initialData?.category === trimmedCategory;
    if (!isActiveVal && !isInitialVal) {
      setErrorMessage('Selecione uma categoria válida.');
      return;
    }

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const trimmedContent = content.trim();
    const trimmedReadTime = readTime.trim();

    if (trimmedTitle.length < 5 || trimmedTitle.length > 120) {
      setErrorMessage('O título deve ter entre 5 e 120 caracteres.');
      return;
    }

    if (trimmedDescription.length < 20 || trimmedDescription.length > 300) {
      setErrorMessage('A descrição deve ter entre 20 e 300 caracteres.');
      return;
    }

    if (trimmedContent.length < 20 || trimmedContent.length > 10000) {
      setErrorMessage('O conteúdo completo deve ter entre 20 e 10.000 caracteres.');
      return;
    }

    if (!trimmedReadTime || trimmedReadTime.length > 40) {
      setErrorMessage('Informe um tempo de leitura válido (máximo 40 caracteres).');
      return;
    }

    const input: ContentInput = {
      title: trimmedTitle,
      category: trimmedCategory,
      description: trimmedDescription,
      content: trimmedContent,
      readTime: trimmedReadTime,
      status,
      featured,
    };

    try {
      await onSave(input);
    } catch (err) {
      if (err instanceof Error && err.message) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Ocorreu um erro ao salvar o conteúdo. Tente novamente.');
      }
    }
  };

  return (
    <div className="bg-[var(--surface-secondary)] border border-[var(--border-subtle)] rounded-2xl p-6 sm:p-8 shadow-2xl">
      <div className="flex items-center justify-between pb-6 mb-6 border-b border-[var(--border-subtle)]">
        <h2 className="text-xl font-semibold text-white tracking-tight">
          {initialData ? 'Editar Conteúdo' : 'Novo Conteúdo'}
        </h2>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="text-[var(--text-tertiary)] hover:text-white transition-colors p-2 rounded-lg hover:bg-white/5"
          title="Cancelar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {errorMessage && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 text-red-400 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Título */}
        <div>
          <label
            htmlFor="content-title"
            className="block text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-2"
          >
            Título * <span className="text-xs lowercase text-[var(--text-tertiary)]">(5 a 120 caracteres)</span>
          </label>
          <input
            id="content-title"
            type="text"
            required
            minLength={5}
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: Guia Prático de Liderança Estratégica"
            disabled={isSaving}
            className="w-full px-4 py-3 bg-[var(--surface-primary)] border border-[var(--border-subtle)] focus:border-[var(--brand-cyan)] focus:ring-1 focus:ring-[var(--brand-cyan)] rounded-xl text-sm text-white placeholder-[var(--text-tertiary)] outline-none transition-all disabled:opacity-50"
          />
        </div>

        {/* Categoria & Tempo de leitura */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="content-category"
              className="block text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-2"
            >
              Categoria *
            </label>

            {isLoadingCategories ? (
              <select
                id="content-category"
                disabled
                className="w-full px-4 py-3 bg-[var(--surface-primary)] border border-[var(--border-subtle)] rounded-xl text-sm text-[var(--text-tertiary)] outline-none opacity-60 cursor-not-allowed"
              >
                <option value="">Carregando categorias...</option>
              </select>
            ) : categoriesError ? (
              <div className="space-y-2">
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center justify-between text-xs text-red-300">
                  <span>{categoriesError}</span>
                  <button
                    type="button"
                    onClick={fetchCategories}
                    className="px-2.5 py-1 bg-red-500/20 hover:bg-red-500/30 text-white rounded-lg transition-colors flex items-center gap-1 text-xs font-medium shrink-0 ml-2"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Tentar novamente</span>
                  </button>
                </div>
                <select
                  id="content-category"
                  disabled
                  className="w-full px-4 py-3 bg-[var(--surface-primary)] border border-[var(--border-subtle)] rounded-xl text-sm text-[var(--text-tertiary)] outline-none opacity-60 cursor-not-allowed"
                >
                  <option value="">Erro ao carregar categorias</option>
                </select>
              </div>
            ) : categories.length === 0 && !isInitialCategoryInactive ? (
              <div className="space-y-2">
                <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl space-y-1.5 text-xs text-amber-200">
                  <p className="font-semibold text-amber-300">Nenhuma categoria ativa disponível.</p>
                  <p className="text-[11px] text-amber-200/80">
                    Cadastre ou ative uma categoria antes de criar um conteúdo.
                  </p>
                  <Link
                    to="/admin/categorias"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--brand-cyan)] hover:underline pt-0.5"
                  >
                    <Tag className="w-3 h-3" />
                    <span>Gerenciar categorias</span>
                  </Link>
                </div>
                <select
                  id="content-category"
                  disabled
                  className="w-full px-4 py-3 bg-[var(--surface-primary)] border border-[var(--border-subtle)] rounded-xl text-sm text-[var(--text-tertiary)] outline-none opacity-60 cursor-not-allowed"
                >
                  <option value="">Nenhuma categoria disponível</option>
                </select>
              </div>
            ) : (
              <select
                id="content-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={isSaving}
                required
                className="w-full px-4 py-3 bg-[var(--surface-primary)] border border-[var(--border-subtle)] focus:border-[var(--brand-cyan)] focus:ring-1 focus:ring-[var(--brand-cyan)] rounded-xl text-sm text-white outline-none transition-all disabled:opacity-50"
              >
                {!category && <option value="">Selecione uma categoria</option>}

                {/* Inactive initial category option for editing */}
                {isInitialCategoryInactive && (
                  <option value={initialData!.category}>
                    {initialData!.category} (inativa)
                  </option>
                )}

                {/* Active categories list */}
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label
              htmlFor="content-readtime"
              className="block text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-2"
            >
              Tempo de Leitura *
            </label>
            <input
              id="content-readtime"
              type="text"
              required
              maxLength={40}
              value={readTime}
              onChange={(e) => setReadTime(e.target.value)}
              placeholder="Ex: 5 min de leitura"
              disabled={isSaving}
              className="w-full px-4 py-3 bg-[var(--surface-primary)] border border-[var(--border-subtle)] focus:border-[var(--brand-cyan)] focus:ring-1 focus:ring-[var(--brand-cyan)] rounded-xl text-sm text-white placeholder-[var(--text-tertiary)] outline-none transition-all disabled:opacity-50"
            />
          </div>
        </div>

        {/* Descrição */}
        <div>
          <label
            htmlFor="content-description"
            className="block text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-2"
          >
            Descrição (Resumo) * <span className="text-xs lowercase text-[var(--text-tertiary)]">(20 a 300 caracteres)</span>
          </label>
          <textarea
            id="content-description"
            required
            minLength={20}
            maxLength={300}
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Resumo objetivo que aparecerá nos cards da listagem..."
            disabled={isSaving}
            className="w-full px-4 py-3 bg-[var(--surface-primary)] border border-[var(--border-subtle)] focus:border-[var(--brand-cyan)] focus:ring-1 focus:ring-[var(--brand-cyan)] rounded-xl text-sm text-white placeholder-[var(--text-tertiary)] outline-none transition-all disabled:opacity-50 resize-y"
          />
        </div>

        {/* Conteúdo Completo */}
        <div>
          <label
            htmlFor="content-full"
            className="block text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-2"
          >
            Conteúdo Completo (Texto Simples) * <span className="text-xs lowercase text-[var(--text-tertiary)]">(20 a 10.000 caracteres)</span>
          </label>
          <textarea
            id="content-full"
            required
            minLength={20}
            maxLength={10000}
            rows={10}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Escreva aqui o artigo ou publicação completa..."
            disabled={isSaving}
            className="w-full px-4 py-3 bg-[var(--surface-primary)] border border-[var(--border-subtle)] focus:border-[var(--brand-cyan)] focus:ring-1 focus:ring-[var(--brand-cyan)] rounded-xl text-sm text-white placeholder-[var(--text-tertiary)] outline-none transition-all disabled:opacity-50 resize-y whitespace-pre-wrap font-sans"
          />
        </div>

        {/* Status & Destaque */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center pt-2">
          <div>
            <label
              htmlFor="content-status"
              className="block text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-2"
            >
              Status de Publicação *
            </label>
            <select
              id="content-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as ContentStatus)}
              disabled={isSaving}
              className="w-full px-4 py-3 bg-[var(--surface-primary)] border border-[var(--border-subtle)] focus:border-[var(--brand-cyan)] focus:ring-1 focus:ring-[var(--brand-cyan)] rounded-xl text-sm text-white outline-none transition-all disabled:opacity-50"
            >
              <option value="draft">Rascunho</option>
              <option value="published">Publicado</option>
            </select>
          </div>

          <div className="flex items-center gap-3 pt-6 sm:pt-4">
            <input
              id="content-featured"
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              disabled={isSaving}
              className="w-5 h-5 rounded bg-[var(--surface-primary)] border-[var(--border-subtle)] text-[var(--brand-cyan)] focus:ring-[var(--brand-cyan)] accent-[var(--brand-cyan)] cursor-pointer"
            />
            <label
              htmlFor="content-featured"
              className="text-sm font-medium text-white cursor-pointer select-none"
            >
              Destacar este conteúdo na página
            </label>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-6 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSaving}
            className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={
              isSaving ||
              isLoadingCategories ||
              Boolean(categoriesError) ||
              (categories.length === 0 && !isInitialCategoryInactive)
            }
            className="px-6 py-2.5 bg-[var(--brand-cyan)] hover:bg-[#32c9f5] text-[#0D0F14] font-semibold rounded-xl text-sm transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-[var(--brand-cyan)]/10"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Salvando...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Salvar conteúdo</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
