import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getPublishedNews, newsDate, type News } from '../services/newsService';
import { Container, Section } from '../components/ui';

export default function NewsDetailPage(){
  const {id=''}=useParams();
  const [state,setState]=useState<{id:string;loading:boolean;item:News|null;error:boolean}>({id:'',loading:true,item:null,error:false});
  useEffect(()=>{let active=true;setState({id,loading:true,item:null,error:false});getPublishedNews(id).then(item=>{if(active)setState({id,loading:false,item,error:false});}).catch(e=>{if(active)setState({id,loading:false,item:null,error:e?.code!=='permission-denied'});});return()=>{active=false;};},[id]);
  const n=state.id===id?state.item:null;
  useEffect(()=>{
    if(!n)return;
    document.title=n.title+' | +Seven';
    for(const [selector,value] of [['meta[name="description"]',n.summary],['meta[name="robots"]','index,follow'],['meta[property="og:title"]',document.title],['meta[property="og:description"]',n.summary],['meta[property="og:type"]','article'],['meta[name="twitter:title"]',document.title],['meta[name="twitter:description"]',n.summary]]) document.querySelector(selector)?.setAttribute('content',value);
    if(n.coverUrl){const image=new URL(n.coverUrl,window.location.origin).href;document.querySelector('meta[property="og:image"]')?.setAttribute('content',image);document.querySelector('meta[name="twitter:image"]')?.setAttribute('content',image);for(const key of ['width','height'])document.querySelector('meta[property="og:image:'+key+'"]')?.removeAttribute('content');}
  },[n]);
  return <div className="min-h-screen pt-24 pb-12 bg-[var(--background-primary)]"><Section><Container size="xl"><div className="max-w-3xl mx-auto space-y-6">
    <Link to="/noticias" className="text-[var(--brand-cyan)] font-semibold">← Todas as notícias</Link>
    {state.id!==id||state.loading?<p role="status">Carregando notícia…</p>:!n?<h1 className="text-2xl font-semibold">{state.error?'Não foi possível carregar a notícia.':'Notícia não encontrada ou indisponível.'}</h1>:<article className="space-y-7 break-words">
      <header className="space-y-4"><p className="text-sm text-[var(--brand-cyan)]">{newsDate(n)}</p><h1 className="type-page-title text-white">{n.title}</h1><p className="type-body-large text-[var(--text-secondary)]">{n.summary}</p></header>
      {n.coverUrl&&<img src={n.coverUrl} alt="" className="w-full rounded-2xl object-contain"/>}
      {n.blocks.map((b,i)=>b.type==='image'?<figure key={i} className="space-y-2"><img src={b.url} alt={b.caption||'Imagem da notícia'} loading="lazy" className="max-w-full max-h-[800px] mx-auto rounded-xl object-contain"/>{b.caption&&<figcaption className="text-center text-sm text-[var(--text-secondary)]">{b.caption}</figcaption>}</figure>:b.type==='heading'?<h2 key={i} className="text-2xl font-semibold text-white whitespace-pre-wrap">{b.text}</h2>:<p key={i} className="type-body-large leading-relaxed whitespace-pre-wrap text-[var(--text-secondary)]">{b.text}</p>)}
    </article>}
  </div></Container></Section></div>;
}
