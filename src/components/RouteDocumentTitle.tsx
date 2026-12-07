import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const TITLE_MAP: Record<string, string> = {
  '/': '+Seven | Orientações Educacionais e Empresariais',
  '/solucoes': 'Soluções | +Seven',
  '/sobre': 'Sobre | +Seven',
  '/conteudos': 'Conteúdos | +Seven',
  '/contato': 'Contato | +Seven',
  '/admin/login': 'Login Administrativo | +Seven',
  '/admin': 'Painel Administrativo | +Seven',
  '/admin/conteudos': 'Gerenciamento de Conteúdos | +Seven',
  '/noticias': 'Notícias | +Seven',
  '/admin/noticias': 'Gerenciamento de Notícias | +Seven',
  '/admin/parceiros': 'Gerenciamento de Parceiros | +Seven',
  '/admin/categorias': 'Gerenciamento de Categorias | +Seven',
  '/politica-de-privacidade': 'Política de Privacidade | +Seven',
};

const FALLBACK_TITLE = 'Página não encontrada | +Seven';

export default function RouteDocumentTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    const title = TITLE_MAP[pathname] || (pathname.startsWith('/noticias/') ? 'Notícias | +Seven' : FALLBACK_TITLE);
    document.title = title;
  }, [pathname]);

  return null;
}
