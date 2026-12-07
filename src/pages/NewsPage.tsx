import { useEffect, useState } from 'react';
import { NewsCards } from '../components/NewsSection';
import { listNews, type News } from '../services/newsService';
import { Container, Section, SectionHeading } from '../components/ui';
export default function NewsPage(){
  const [items,setItems]=useState<News[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState(false);
  const [retry,setRetry]=useState(0);
  useEffect(()=>{let active=true;setLoading(true);setError(false);listNews(true).then(x=>{if(active)setItems(x);}).catch(()=>{if(active)setError(true);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[retry]);
  return <div className="min-h-screen pt-24 pb-12 bg-[var(--background-primary)]"><Section><Container size="xl">
    <SectionHeading eyebrow="INFORMAÇÃO E CONEXÃO" title="Notícias" description="Acompanhe as novidades, ações e acontecimentos da +Seven." align="center" level={1} className="mb-12"/>
    {loading?<p role="status">Carregando notícias…</p>:error?<div role="alert">Não foi possível carregar as notícias. <button className="underline text-[var(--brand-cyan)]" onClick={()=>setRetry(x=>x+1)}>Tentar novamente</button></div>:items.length?<NewsCards items={items}/>:<p className="text-center text-[var(--text-secondary)]">Nenhuma notícia publicada no momento.</p>}
  </Container></Section></div>;
}
