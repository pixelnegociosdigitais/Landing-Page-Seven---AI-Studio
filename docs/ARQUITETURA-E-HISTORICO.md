# Arquitetura, funcionalidades e histórico — +Seven

Registro em 07/12/2026. Base técnica inspecionada: main após PR #2, commit d7569fd7472ab0319794d353682921988da4e826. A homologação visual foi confirmada pelo responsável do projeto.

## 1. Arquitetura e responsabilidades

- Frontend SPA: React 19, React Router 7, Vite 6, TypeScript 5.8, Tailwind CSS 4, Motion e Lucide. Versões conforme package.json, intervalos semver; não equivalem necessariamente às versões exatas instaladas.
- Interface em português brasileiro, identidade +Seven, superfícies escuras, ciano, Manrope e Inter. CSS global em src/styles/global.css, tipografia em src/styles/typography.css e integração em src/index.css.
- Firebase JS SDK 12: Authentication por e-mail/senha, Firestore para conteúdo estruturado. Inicialização em src/lib/firebase.ts, configuração em firebase-applet-config.json; banco nomeado conforme firebase.json. Projeto gen-lang-client-0643317588; banco ai-studio-seven-4df3246a-6e90-48cf-a351-c1f1cd8c0406. Plano Spark informado no histórico.
- Hostinger: hospedagem do build estático, PHP para mídia (PHP 8.3 informado no histórico), URLs relativas de mesma origem. Sem Firebase Storage para esses módulos.
- GitHub: fonte de verdade do código. main é a referência de produção. Deploy via GitHub Actions, mediante acionamento explícito.
- Hostinger serve /api e /uploads como arquivos reais; public/.htaccess encaminha rotas SPA sem arquivo/diretório correspondente a index.html. Vite copia public para dist.
- E-mail institucional: contato@maisseven.com.br hospedado na Hostinger, encaminhamento ao Gmail e envio pelo Gmail via SMTP Hostinger configurados e testados em agosto de 2026. Não faz parte do workflow de deploy.

## 2. Mapa funcional

| Rota | Finalidade |
| --- | --- |
| / | Home, últimas três notícias publicadas e parceiros ativos |
| /solucoes | Soluções institucionais |
| /sobre | Sobre a +Seven |
| /conteudos | Conteúdos públicos |
| /noticias | Listagem pública de notícias |
| /noticias/:id | Notícia individual publicada |
| /contato | Contato |
| /politica-de-privacidade | Política de privacidade |
| /admin/login | Autenticação |
| /admin | Painel de quatro módulos |
| /admin/conteudos | Gestão de conteúdos |
| /admin/categorias | Gestão de categorias |
| /admin/noticias | Gestão de notícias |
| /admin/parceiros | Gestão de parceiros |

src/App.tsx define rotas e carregamento lazy, com layout público, cabeçalho, rodapé, WhatsApp, metadados e títulos. Rotas administrativas protegidas por ProtectedAdminRoute e AdminAuthContext.

## 3. Firestore e autorização

Fonte normativa: firestore.rules. Não substituir regras existentes inadvertidamente.

| Coleção | Leitura pública | Administração |
| --- | --- | --- |
| contents | status published | CRUD por administradores |
| contentCategories | active true | criação e mudança de active; nome/slug imutáveis após criação; exclusão definitiva bloqueada |
| news | status published | CRUD, rascunho/publicação |
| partners | active true | CRUD, ordenação e visibilidade |

Demais coleções bloqueadas. Consultas públicas precisam filtrar status/active, pois regras não são filtros de resultados. Administradores são dois UIDs autorizados, mantidos em src/lib/adminAccess.ts, firestore.rules e public/api/common.php. Ao mudar o conjunto autorizado, coordenar as três camadas. Não copiar UIDs de outro cliente.

News: title (1–180), summary (até 500), coverUrl opcional, blocks (até 80), status draft/published, publishedAt, createdAt, updatedAt, createdByUid, updatedByUid. Blocos paragraph/heading com text ou image com url/caption. Serviço cliente exige resumo e pelo menos um parágrafo para publicar, texto por bloco até 12000, legenda até 300, total textual até 60000. Firestore valida lista e limites gerais; não replica integralmente todas as validações individuais de blocos. Timestamp de publicação preservado ao editar publicada; despublicação limpa timestamp, republicação gera novo. Ordenação pública por publishedAt e admin por updatedAt, no cliente.

Partners: name opcional até 120, logoUrl obrigatório, order inteiro 0–9999, active booleano e campos de auditoria. Ordem crescente, desempate nome/id. Nome oculto na home se vazio. Seção não exibida quando não há parceiros ativos.

## 4. Notícias e parceiros — mapa de arquivos

- src/services/newsService.ts: consultas, validação, CRUD, datas pt-BR (America/Sao_Paulo), extração de URLs.
- src/pages/admin/AdminNewsPage.tsx: editor por blocos ordenáveis, capa, legendas, rascunho, publicação, despublicação, edição e exclusão. Limpeza de mídia após salvar; em gravação ambígua preserva arquivos para não quebrar referências.
- src/components/NewsSection.tsx: cards compartilhados e últimas três notícias na home.
- src/pages/NewsPage.tsx e NewsDetailPage.tsx: listagem/detalhe; estados de carregamento, vazio e erro.
- src/services/partnerService.ts e src/pages/admin/AdminPartnersPage.tsx: cadastro, edição, exclusão, ordem, ativo/inativo, prévia de logo.
- src/components/PartnersSection.tsx: seção pública com logos e nomes opcionais.
- src/services/mediaService.ts: envio multipart e remoção JSON usando Firebase ID token.

## 5. API e armazenamento de mídia

public/api/common.php exige POST e Bearer token. Valida token via Google Identity Toolkit accounts:lookup, conta ativa, projeto/emissor, UID, validade e revogação; depois aplica allowlist administrativa. Não há service account privada no frontend. API responde JSON, sem exibir exceções PHP. public/api/.htaccess bloqueia acesso direto a common.php e encaminha Authorization.

public/api/upload.php aceita JPG, PNG, WebP; valida MIME real e decodificação, limita dimensões de entrada a 12000 por eixo e 24 milhões de pixels. Corrige orientação EXIF JPEG quando disponível, redimensiona sem ampliar, preserva transparência e converte WebP. Notícias: até 10 MiB, saída até 1600x2400, qualidade 85. Parceiros: até 5 MiB, saída até 600x900, qualidade 92. Nomes aleatórios de 32 caracteres hexadecimais; caminhos /uploads/news/ e /uploads/partners/. public/api/delete.php aceita apenas URLs previstas e impede exclusão de symlinks.

public/uploads/.htaccess desabilita listagem e restringe acesso a nomes WebP válidos. As imagens possuem URLs públicas inclusive se associadas a rascunhos; não usar para conteúdo confidencial. Firestore e filesystem não são transacionais entre si; falha de limpeza pode deixar órfãos, e remoção deve respeitar referências. Não há coleta automática de órfãos documentada.

## 6. Histórico de entregas

- Agosto/2026: administração Firebase, conteúdo dinâmico no Firestore substituindo dados estáticos antigos, preservando hero, busca, filtros, materiais, newsletter e modal. Domínio de produção ativo; imagens e CRUD de conteúdos confirmados pelo responsável em 06/08. E-mail institucional validado em 11/08.
- 07/12/2026: PR #1 (feat/news-partners) adicionou notícias, parceiros, API de mídia e regras Firestore, preservando módulos anteriores. Regras compiladas e publicadas no banco nomeado pelo responsável. Build e PHP aprovados em Actions; primeira instalação manual via ZIP. Home, notícias, login/admin, cadastro de parceiro com logo e publicação de notícia com imagens confirmados em produção. Merge: 2e4f6c7cfe1cdbc75e2ebdd668f4dd69323bb396.
- 07/12/2026: PR #2 (fix/visual-hostinger) corrigiu tipografia global prevalecendo sobre Tailwind com CSS escopado seven-admin e seven-news-card. Painel ampliado, grade 2x2 a partir de md, módulos com ícones e botões uniformes, resumo de notícias limitado visualmente a quatro linhas, título proporcional. Sem mudanças na API ou Firebase. Workflow publish-hostinger.yml introduzido. Merge: d7569fd7472ab0319794d353682921988da4e826.
- 07/12/2026: SSH ativado e autenticado por chave ED25519. Secret inicialmente com formato inválido, corrigido. Execução #2 validou conexão após reexecução; #3 teste sem publicação; #4 publicou com backup e teste HTTP bem-sucedidos. Responsável confirmou todos os seis itens de homologação visual: home (notícias/parceiros), painel, notícias públicas, admin notícias, admin parceiros, responsividade.

## 7. Evidências

- [PR #1](https://github.com/pixelnegociosdigitais/Landing-Page-Seven---AI-Studio/pull/1)
- [PR #2](https://github.com/pixelnegociosdigitais/Landing-Page-Seven---AI-Studio/pull/2)
- [Validação inicial PR #1](https://github.com/pixelnegociosdigitais/Landing-Page-Seven---AI-Studio/actions/runs/47861448131)
- [Validação PR #2](https://github.com/pixelnegociosdigitais/Landing-Page-Seven---AI-Studio/actions/runs/47889104257)
- [Primeira publicação SSH homologada](https://github.com/pixelnegociosdigitais/Landing-Page-Seven---AI-Studio/actions/runs/47893995399)

Limites da homologação: não há evidência individual neste registro de todos os cenários negativos, de edição/exclusão/despublicação de notícias e parceiros ou de teste de recuperação real. CI executa tsc, build, sintaxe PHP e verificação HTTP da home, não testes E2E abrangentes. Registros de agosto provêm do histórico do projeto, não de auditoria integral de todos os commits históricos.

## 8. Diretrizes para manutenção

Preservar funcionalidades homologadas; alterações pequenas e isoladas; não misturar redesign com infraestrutura; não editar dist como fonte; não reabrir decisões sem razão técnica. Atualizar este histórico a cada entrega relevante, com data, PR, commit, testes e decisão de publicação.
