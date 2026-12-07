import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from '../../components/BrandLogo';
import { listNews, saveNews, removeNews, newsImages, newsDate, validateNews, type News, type NewsInput, type NewsBlock, type NewsStatus } from '../../services/newsService';
import { uploadImage, deleteImage } from '../../services/mediaService';

type EditorBlock = { key:number; block:NewsBlock };
const field='w-full rounded-lg border border-white/15 bg-[#0D0F14] px-3 py-2 text-white';
const secondary='rounded-lg border border-white/15 px-4 py-2 text-sm disabled:opacity-50';
const primary='rounded-lg bg-[var(--brand-cyan)] text-[#0D0F14] px-4 py-2 font-semibold disabled:opacity-50';
const initial={title:'',summary:'',coverUrl:''};
export default function AdminNewsPage(){
  const [items,setItems]=useState<News[]>([]);
  const [editing,setEditing]=useState<News|null>(null);
  const [open,setOpen]=useState(false);
  const [form,setForm]=useState(initial);
  const [blocks,setBlocks]=useState<EditorBlock[]>([]);
  const [busy,setBusy]=useState(false);
  const [loading,setLoading]=useState(true);
  const [message,setMessage]=useState('');
  const nextKey=useRef(0);
  const staged=useRef(new Set<string>());
  const uncertain=useRef(false);
  async function refresh(){
    setLoading(true);
    try{setItems(await listNews());}catch{setMessage('Não foi possível carregar as notícias.');}finally{setLoading(false);}
  }
  useEffect(()=>{void refresh();},[]);
  function start(n:News|null){
    setEditing(n);setForm(n?{title:n.title,summary:n.summary,coverUrl:n.coverUrl}:initial);
    setBlocks((n?.blocks||[{type:'paragraph',text:''} as NewsBlock]).map(block=>({key:++nextKey.current,block})));
    staged.current.clear();uncertain.current=false;setMessage('');setOpen(true);
  }
  function addText(type:'paragraph'|'heading'){
    setBlocks(prev=>prev.length<80?[...prev,{key:++nextKey.current,block:{type,text:''}}]:prev);
  }
  function move(i:number,delta:number){
    setBlocks(prev=>{const target=i+delta;if(target<0||target>=prev.length)return prev;const copy=[...prev];[copy[i],copy[target]]=[copy[target],copy[i]];return copy;});
  }
  function change(key:number,block:NewsBlock){setBlocks(prev=>prev.map(x=>x.key===key?{...x,block}:x));}
  async function upload(file:File|undefined,cover:boolean){
    if(!file||busy)return;
    if(!cover&&blocks.length>=80){setMessage('Limite de 80 blocos.');return;}
    setBusy(true);setMessage('');
    try{
      const {url}=await uploadImage('news',file);
      staged.current.add(url);
      if(cover)setForm(prev=>({...prev,coverUrl:url}));
      else setBlocks(prev=>[...prev,{key:++nextKey.current,block:{type:'image',url,caption:''}}]);
    }catch(e){setMessage(e instanceof Error?e.message:'Falha ao enviar imagem.');}finally{setBusy(false);}
  }
  async function cleanup(urls:string[]):Promise<boolean>{
    const results=await Promise.allSettled([...new Set(urls)].map(url=>deleteImage(url)));
    return results.every(r=>r.status==='fulfilled');
  }
  async function cancel(){
    if(busy)return;
    setBusy(true);
    try{
      const ok=uncertain.current||await cleanup([...staged.current]);
      setOpen(false);staged.current.clear();setMessage(ok?'':'Algumas imagens temporárias não puderam ser removidas.');
    }finally{setBusy(false);}
  }
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(busy)return;
    const submitter=(e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement|null;
    const status:NewsStatus=submitter?.value==='published'?'published':'draft';
    const input:NewsInput={...form,status,blocks:blocks.map(x=>x.block).filter(b=>b.type==='image'||b.text.trim()!=='')};
    try{validateNews(input);}catch(e){setMessage(e instanceof Error?e.message:'Dados inválidos.');return;}
    setBusy(true);setMessage('');
    try{
      uncertain.current=true;
      await saveNews(input,editing);
      const keep=new Set(newsImages(input));
      const unused=[...staged.current,...(editing?newsImages(editing):[])].filter(url=>!keep.has(url));
      const ok=await cleanup(unused);
      staged.current.clear();uncertain.current=false;setOpen(false);
      setMessage((status==='published'?'Notícia publicada.':'Rascunho salvo.')+(ok?'':' Algumas imagens antigas não puderam ser removidas.'));
      await refresh();
    }catch(e){setMessage(e instanceof Error?e.message:'Não foi possível salvar a notícia.');}
    finally{setBusy(false);}
  }
  async function remove(n:News){
    if(busy||!window.confirm('Excluir definitivamente esta notícia?'))return;
    setBusy(true);setMessage('');
    try{await removeNews(n.id);const ok=await cleanup(newsImages(n));setMessage(ok?'Notícia excluída.':'Notícia excluída. Algumas imagens não puderam ser removidas.');await refresh();}
    catch{setMessage('Não foi possível excluir a notícia.');}finally{setBusy(false);}
  }
  return <div className="seven-admin min-h-screen bg-[#0D0F14] text-[#F7F8FA]">
    <header className="border-b border-[var(--border-subtle)] bg-[var(--surface-secondary)] p-4"><div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4"><BrandLogo variant="negative" className="max-h-10 w-auto max-w-[220px]"/><Link to="/admin" className={secondary}>Voltar ao painel</Link></div></header>
    <main className="max-w-5xl mx-auto p-4 sm:p-8 space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4"><h1 className="text-2xl font-semibold">Gerenciamento de notícias</h1>{!open&&<button disabled={busy||loading} className={primary} onClick={()=>start(null)}>Nova notícia</button>}</div>
      {message&&<p role="status" className="rounded-lg border border-white/15 p-3">{message}</p>}
      {open?<form onSubmit={submit} className="space-y-5 rounded-xl border border-white/10 bg-[var(--surface-secondary)] p-5">
        <h2 className="text-lg font-semibold">{editing?'Editar notícia':'Nova notícia'}</h2>
        <fieldset disabled={busy} className="space-y-5">
          <label className="block space-y-2"><span>Título</span><input required maxLength={180} value={form.title} className={field} onChange={e=>setForm({...form,title:e.target.value})}/></label>
          <label className="block space-y-2"><span>Resumo</span><textarea rows={3} maxLength={500} value={form.summary} className={field} onChange={e=>setForm({...form,summary:e.target.value})}/></label>
          <label className="block space-y-2"><span>Imagem de capa (opcional, JPG, PNG ou WebP, até 10 MB)</span><input type="file" accept="image/jpeg,image/png,image/webp" className={field} onChange={e=>{void upload(e.target.files?.[0],true);e.target.value='';}}/></label>
          {form.coverUrl&&<div className="space-y-2"><img src={form.coverUrl} alt="Prévia da capa" className="max-h-64 max-w-full rounded-xl object-contain"/><button type="button" className={secondary} onClick={()=>setForm({...form,coverUrl:''})}>Remover capa</button></div>}
          <div className="space-y-3"><h3 className="font-semibold">Corpo da notícia</h3><p className="text-sm text-[var(--text-secondary)]">Adicione parágrafos, subtítulos e imagens; use as setas para organizar a sequência.</p>
            {blocks.map(({key,block},i)=><div key={key} className="rounded-lg border border-white/10 p-3 space-y-3">
              <div className="flex flex-wrap items-center gap-2"><span className="flex-1 text-sm font-semibold">{i+1}. {block.type==='image'?'Imagem':block.type==='heading'?'Subtítulo':'Parágrafo'}</span>
                <button type="button" className={secondary} disabled={i===0} aria-label={'Subir bloco '+(i+1)} onClick={()=>move(i,-1)}>↑</button>
                <button type="button" className={secondary} disabled={i===blocks.length-1} aria-label={'Descer bloco '+(i+1)} onClick={()=>move(i,1)}>↓</button>
                <button type="button" className={secondary+' text-red-400'} onClick={()=>setBlocks(prev=>prev.filter(x=>x.key!==key))}>Remover</button>
              </div>
              {block.type==='image'?<><img src={block.url} alt={block.caption||'Prévia da imagem'} className="max-w-full max-h-64 rounded-lg object-contain"/><label className="block space-y-2"><span>Legenda (opcional)</span><input className={field} maxLength={300} value={block.caption} onChange={e=>change(key,{...block,caption:e.target.value})}/></label></>:<textarea aria-label={'Texto do bloco '+(i+1)} className={field} rows={block.type==='heading'?2:5} maxLength={12000} value={block.text} onChange={e=>change(key,{...block,text:e.target.value})}/>}
            </div>)}
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className={secondary} disabled={blocks.length>=80} onClick={()=>addText('paragraph')}>+ Parágrafo</button>
              <button type="button" className={secondary} disabled={blocks.length>=80} onClick={()=>addText('heading')}>+ Subtítulo</button>
              <label className="block space-y-1"><span className="text-sm">+ Imagem</span><input type="file" disabled={blocks.length>=80} accept="image/jpeg,image/png,image/webp" className={field} onChange={e=>{void upload(e.target.files?.[0],false);e.target.value='';}}/></label>
            </div>
          </div>
          <div className="flex flex-wrap gap-3"><button type="submit" value="published" className={primary}>{editing?.status==='published'?'Atualizar publicação':'Publicar notícia'}</button><button type="submit" value="draft" className={secondary}>{editing?.status==='published'?'Despublicar e salvar rascunho':'Salvar rascunho'}</button><button type="button" className={secondary} onClick={()=>void cancel()}>Cancelar</button></div>
        </fieldset>
        {busy&&<p role="status">Processando…</p>}
      </form>:<>
        <button className={secondary} disabled={loading||busy} onClick={()=>void refresh()}>Atualizar lista</button>
        {loading?<p role="status">Carregando…</p>:!items.length?<p>Nenhuma notícia cadastrada.</p>:<div className="space-y-3">{items.map(n=><div key={n.id} className="flex flex-wrap items-center gap-4 rounded-xl border border-white/10 bg-[var(--surface-secondary)] p-4">
          {n.coverUrl&&<img src={n.coverUrl} alt="" className="w-28 h-20 object-cover rounded-lg"/>}
          <div className="flex-1 min-w-32 break-words"><p className="font-semibold">{n.title}</p><p className="text-sm text-[var(--text-secondary)]">{n.status==='published'?'Publicada · '+newsDate(n):'Rascunho'}</p></div>
          {n.status==='published'&&<Link to={'/noticias/'+n.id} className={secondary}>Visualizar</Link>}
          <button disabled={busy} className={secondary} onClick={()=>start(n)}>Editar</button><button disabled={busy} className={secondary+' text-red-400'} onClick={()=>void remove(n)}>Excluir</button>
        </div>)}</div>}
      </>}
    </main>
  </div>;
}
