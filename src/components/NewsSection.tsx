import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listNews, newsDate, type News } from '../services/newsService';
import { Container, Section, SectionHeading } from './ui';
import AnimatedSection from './AnimatedSection';

export function NewsCards({items}:{items:News[]}) {
  return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    {items.map(n=><article key={n.id} className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-secondary)] flex flex-col">
      {n.coverUrl && <img src={n.coverUrl} alt="" loading="lazy" decoding="async" className="w-full aspect-video object-cover"/>}
      <div className="p-6 space-y-3 flex-1 flex flex-col">
        <p className="text-xs text-[var(--brand-cyan)]">{newsDate(n)}</p>
        <h2 className="text-xl font-semibold text-white break-words">{n.title}</h2>
        <p className="text-[var(--text-secondary)] break-words flex-1">{n.summary}</p>
        <Link to={'/noticias/'+n.id} className="text-[var(--brand-cyan)] font-semibold hover:underline" aria-label={'Ler notícia: '+n.title}>Ler notícia →</Link>
      </div>
    </article>)}
  </div>;
}
export default function NewsSection(){
  const [items,setItems]=useState<News[]>([]);
  useEffect(()=>{let active=true;listNews(true).then(data=>{if(active)setItems(data.slice(0,3));}).catch(e=>console.error('Notícias:',e));return()=>{active=false;};},[]);
  if(!items.length)return null;
  return <AnimatedSection><Section spacing="compact" className="border-t border-[var(--border-subtle)]"><Container size="xl">
    <SectionHeading eyebrow="ACOMPANHE" title="Últimas notícias" align="center" level={2} className="mb-10"/>
    <NewsCards items={items}/>
    <div className="text-center mt-8"><Link to="/noticias" className="inline-block rounded-xl border border-[var(--brand-cyan)] px-5 py-3 text-[var(--brand-cyan)] font-semibold">Ver todas as notícias</Link></div>
  </Container></Section></AnimatedSection>;
}
