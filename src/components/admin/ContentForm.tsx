import React, { useState, FormEvent } from 'react';
import { Loader2, AlertCircle, Save, X } from 'lucide-react';
import { ContentItem, ContentInput, ContentCategory, ContentStatus } from '../../types/content';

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
    initialData?.category || 'EDUCAÇÃO'
  );
  const [description, setDescription] = useState(initialData?.description || '');
  const [content, setContent] = useState(initialData?.content || '');
  const [readTime, setReadTime] = useState(initialData?.readTime || '5 min de leitura');
  const [status, setStatus] = useState<ContentStatus>(initialData?.status || 'draft');
  const [featured, setFeatured] = useState(initialData?.featured || false);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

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
      category,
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
            <select
              id="content-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ContentCategory)}
              disabled={isSaving}
              className="w-full px-4 py-3 bg-[var(--surface-primary)] border border-[var(--border-subtle)] focus:border-[var(--brand-cyan)] focus:ring-1 focus:ring-[var(--brand-cyan)] rounded-xl text-sm text-white outline-none transition-all disabled:opacity-50"
            >
              <option value="EDUCAÇÃO">EDUCAÇÃO</option>
              <option value="EMPRESAS">EMPRESAS</option>
              <option value="FORMAÇÕES">FORMAÇÕES</option>
            </select>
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
            disabled={isSaving}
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
