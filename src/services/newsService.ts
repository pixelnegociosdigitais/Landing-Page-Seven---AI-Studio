import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp, Timestamp, updateDoc, where } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

export type NewsBlock = { type: 'paragraph' | 'heading'; text: string } | { type: 'image'; url: string; caption: string };
export type NewsStatus = 'draft' | 'published';
export interface NewsInput { title: string; summary: string; coverUrl: string; blocks: NewsBlock[]; status: NewsStatus }
export interface News extends NewsInput { id: string; publishedAt: Timestamp | null; updatedAt: Timestamp | null }
const ref = collection(db, 'news');
export const validNewsImage = (url: string) => /^\/uploads\/news\/[a-f0-9]{32}\.webp$/.test(url);
function decode(id: string, x: Record<string, unknown>): News {
  const blocks: NewsBlock[] = [];
  if (Array.isArray(x.blocks)) for (const b of x.blocks) {
    if (!b || typeof b !== 'object') continue;
    if ((b.type === 'paragraph' || b.type === 'heading') && typeof b.text === 'string') blocks.push({type:b.type,text:b.text});
    if (b.type === 'image' && typeof b.url === 'string' && validNewsImage(b.url)) blocks.push({type:'image',url:b.url,caption:typeof b.caption==='string'?b.caption:''});
  }
  return {id,title:typeof x.title==='string'?x.title:'',summary:typeof x.summary==='string'?x.summary:'',coverUrl:typeof x.coverUrl==='string'&&validNewsImage(x.coverUrl)?x.coverUrl:'',blocks,status:x.status==='published'?'published':'draft',publishedAt:x.publishedAt instanceof Timestamp?x.publishedAt:null,updatedAt:x.updatedAt instanceof Timestamp?x.updatedAt:null};
}
export async function listNews(publicOnly = false): Promise<News[]> {
  const snapshot = await getDocs(publicOnly ? query(ref,where('status','==','published')) : ref);
  return snapshot.docs.map(d=>decode(d.id,d.data())).sort((a,b)=>((publicOnly?b.publishedAt:b.updatedAt)?.toMillis()??0)-((publicOnly?a.publishedAt:a.updatedAt)?.toMillis()??0));
}
export async function getPublishedNews(id: string): Promise<News|null> {
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(id)) return null;
  const snap = await getDoc(doc(ref,id));
  if (!snap.exists() || snap.data().status!=='published') return null;
  return decode(snap.id,snap.data());
}
export function validateNews(input: NewsInput): void {
  if (!input.title.trim() || input.title.length>180 || input.summary.length>500 || input.blocks.length>80 || !['draft','published'].includes(input.status)) throw new Error('Revise o título, resumo e conteúdo.');
  if (input.coverUrl && !validNewsImage(input.coverUrl)) throw new Error('Imagem de capa inválida.');
  for (const b of input.blocks) {
    if (b.type==='image') { if (!validNewsImage(b.url)||b.caption.length>300) throw new Error('Revise as imagens e legendas.'); }
    else if (!['paragraph','heading'].includes(b.type)||!b.text.trim()||b.text.length>12000) throw new Error('Revise os blocos de texto.');
  }
  if (input.blocks.reduce((total,b)=>total+(b.type==='image'?b.caption.length:b.text.length),0)>60000) throw new Error('Conteúdo acima do limite.');
  if (input.status==='published' && (!input.summary.trim() || !input.blocks.some(b=>b.type==='paragraph'&&b.text.trim()))) throw new Error('Para publicar, informe um resumo e pelo menos um parágrafo.');
}
export async function saveNews(input: NewsInput, previous?: News|null): Promise<void> {
  validateNews(input);
  const uid=auth.currentUser?.uid;
  if (!uid) throw new Error('Sessão expirada.');
  const data={...input,title:input.title.trim(),summary:input.summary.trim(),updatedAt:serverTimestamp(),updatedByUid:uid,publishedAt:input.status==='published'?(previous?.status==='published'&&previous.publishedAt?previous.publishedAt:serverTimestamp()):null};
  if(previous) await updateDoc(doc(ref,previous.id),data);
  else await addDoc(ref,{...data,createdAt:serverTimestamp(),createdByUid:uid});
}
export async function removeNews(id:string):Promise<void>{await deleteDoc(doc(ref,id));}
export function newsImages(n:NewsInput):string[]{return [...new Set([n.coverUrl,...n.blocks.flatMap(b=>b.type==='image'?[b.url]:[])].filter(Boolean))];}
export function newsDate(n:News):string{return n.publishedAt?new Intl.DateTimeFormat('pt-BR',{dateStyle:'long',timeZone:'America/Sao_Paulo'}).format(n.publishedAt.toDate()):'';}
