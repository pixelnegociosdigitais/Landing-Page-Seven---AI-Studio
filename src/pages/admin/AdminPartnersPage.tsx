import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from '../../components/BrandLogo';
import { listPartners, savePartner, removePartner, type Partner } from '../../services/partnerService';
import { uploadImage, deleteImage } from '../../services/mediaService';

const empty = { name: '', order: 0, active: true };
const field = 'w-full rounded-lg border border-white/15 bg-[#0D0F14] px-3 py-2 text-white';
const button = 'rounded-lg border border-white/15 px-4 py-2 text-sm disabled:opacity-50';
export default function AdminPartnersPage() {
  const [items,setItems] = useState<Partner[]>([]);
  const [editing,setEditing] = useState<Partner|null>(null);
  const [open,setOpen] = useState(false);
  const [form,setForm] = useState(empty);
  const [file,setFile] = useState<File|null>(null);
  const [preview,setPreview] = useState('');
  const [busy,setBusy] = useState(false);
  const [loading,setLoading] = useState(true);
  const [message,setMessage] = useState('');
  async function refresh() {
    setLoading(true);
    try { setItems(await listPartners()); }
    catch { setMessage('Não foi possível carregar os parceiros. Tente novamente.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { void refresh(); }, []);
  useEffect(() => {
    if (!file) { setPreview(''); return; }
    const url = URL.createObjectURL(file); setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  function start(p: Partner|null) {
    setEditing(p); setForm(p ? {name:p.name,order:p.order,active:p.active} : {...empty,order:Math.min(9999,Math.max(0,...items.map(x=>x.order))+1)});
    setFile(null); setMessage(''); setOpen(true);
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!file && !editing) { setMessage('Selecione uma logomarca.'); return; }
    setBusy(true); setMessage('');
    let uploaded = '';
    try {
      if (file) uploaded = (await uploadImage('partners',file)).url;
      await savePartner({...form,logoUrl:uploaded || editing?.logoUrl || ''},editing?.id);
      setOpen(false); setFile(null); setMessage('Parceiro salvo com sucesso.');
      if (uploaded && editing?.logoUrl && editing.logoUrl !== uploaded) {
        try { await deleteImage(editing.logoUrl); } catch { setMessage('Parceiro salvo. A imagem antiga não pôde ser removida.'); }
      }
      await refresh();
    } catch(error) {
      // Do not delete a new image on an ambiguous Firestore write failure.
      setMessage(error instanceof Error ? error.message : 'Falha ao salvar parceiro.');
    } finally { setBusy(false); }
  }
  async function remove(p:Partner) {
    if (busy || !window.confirm('Excluir este parceiro definitivamente?')) return;
    setBusy(true); setMessage('');
    try {
      await removePartner(p.id);
      setMessage('Parceiro excluído.');
      try { await deleteImage(p.logoUrl); } catch { setMessage('Parceiro excluído. A imagem não pôde ser removida.'); }
      await refresh();
    } catch { setMessage('Não foi possível excluir o parceiro.'); }
    finally { setBusy(false); }
  }
  return <div className="seven-admin min-h-screen bg-[#0D0F14] text-[#F7F8FA]">
    <header className="border-b border-[var(--border-subtle)] bg-[var(--surface-secondary)] p-4">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
        <BrandLogo variant="negative" className="max-h-10 w-auto max-w-[220px]" />
        <Link to="/admin" className={button}>Voltar ao painel</Link>
      </div>
    </header>
    <main className="max-w-5xl mx-auto p-4 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4"><h1 className="text-2xl font-semibold">Gerenciamento de parceiros</h1>
      {!open && <button disabled={busy||loading} onClick={()=>start(null)} className="rounded-lg bg-[var(--brand-cyan)] text-[#0D0F14] px-4 py-2 font-semibold">Novo parceiro</button>}</div>
      {message && <p role="status" className="rounded-lg border border-white/15 p-3">{message}</p>}
      {open ? <form onSubmit={submit} className="space-y-5 rounded-xl border border-white/10 bg-[var(--surface-secondary)] p-5">
        <h2 className="text-lg font-semibold">{editing?'Editar parceiro':'Novo parceiro'}</h2>
        <fieldset disabled={busy} className="space-y-4">
          <label className="block space-y-2"><span>Nome do parceiro (opcional)</span><input className={field} maxLength={120} value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>
          <label className="block space-y-2"><span>Logomarca — JPG, PNG ou WebP, até 5 MB</span><input type="file" accept="image/jpeg,image/png,image/webp" className={field} onChange={e=>setFile(e.target.files?.[0]||null)} /></label>
          {(preview||editing?.logoUrl) && <div className="w-48 h-28 bg-white rounded-lg p-3"><img src={preview||editing?.logoUrl} alt="Prévia da logomarca" className="w-full h-full object-contain"/></div>}
          <label className="block space-y-2"><span>Ordem de exibição</span><input type="number" min={0} max={9999} step={1} required className={field} value={form.order} onChange={e=>setForm({...form,order:e.target.valueAsNumber})}/></label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.active} onChange={e=>setForm({...form,active:e.target.checked})}/> Exibir na página inicial</label>
          <div className="flex gap-3"><button type="submit" className="rounded-lg bg-[var(--brand-cyan)] text-[#0D0F14] px-4 py-2 font-semibold">{busy?'Salvando…':'Salvar'}</button><button type="button" className={button} onClick={()=>{setOpen(false);setFile(null);setMessage('');}}>Cancelar</button></div>
        </fieldset>
      </form> : <>
        <button className={button} disabled={loading||busy} onClick={()=>void refresh()}>Atualizar lista</button>
        {loading ? <p role="status">Carregando…</p> : !items.length ? <p>Nenhum parceiro cadastrado.</p> : <div className="space-y-3">
          {items.map(p=><div key={p.id} className="flex flex-wrap items-center gap-4 rounded-xl border border-white/10 bg-[var(--surface-secondary)] p-4">
            <div className="w-28 h-16 bg-white rounded-md p-2"><img src={p.logoUrl} alt={p.name||'Logomarca'} className="w-full h-full object-contain"/></div>
            <div className="flex-1 min-w-32 break-words"><p className="font-semibold">{p.name||'Sem nome'}</p><p className="text-sm text-[var(--text-secondary)]">Ordem: {p.order} · {p.active?'Ativo':'Inativo'}</p></div>
            <button disabled={busy} className={button} onClick={()=>start(p)}>Editar</button><button disabled={busy} className={button+' text-red-400'} onClick={()=>void remove(p)}>Excluir</button>
          </div>)}
        </div>}
      </>}
    </main>
  </div>;
}
