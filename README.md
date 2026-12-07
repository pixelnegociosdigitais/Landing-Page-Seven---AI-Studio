# +Seven — Portal institucional e gestão de conteúdo

**Produção:** https://maisseven.com.br  
**Responsável pelo desenvolvimento:** Pixel Negócios Digitais  
**Referência homologada:** 07/12/2026 — commit `d7569fd7472ab0319794d353682921988da4e826`.

Portal React/Vite com administração de conteúdos, categorias, notícias e parceiros. Firebase Authentication e Cloud Firestore para autenticação e dados; Hostinger para hospedagem e armazenamento de imagens. Publicação controlada via GitHub Actions e SSH.

## Documentação

- [Arquitetura, funcionalidades e histórico](docs/ARQUITETURA-E-HISTORICO.md)
- [Manual operacional: publicação, SSH, segurança e recuperação](docs/OPERACAO-HOSTINGER.md)
- [Modelo reutilizável para StrategicPlan e outros projetos Pixel](docs/MODELO-DEPLOY-PIXEL.md)

## Desenvolvimento

Requisitos: Node.js 22 (versão usada no CI), npm. PHP com cURL, Fileinfo e GD/WebP no ambiente de mídia.
    
    npm install
    npm run dev
    npm run lint
    npm run build
    npm run preview

Se houver package-lock.json, preferir npm ci. O servidor Vite de desenvolvimento não executa os endpoints PHP por si só.

## Publicação

Abrir PR, validar e integrar a main. Em Actions > Publish Seven to Hostinger > Run workflow, selecionar main. Opção publish desmarcada testa a conexão; marcada publica após build e backup. Ver o manual antes de operar.

Não editar diretamente a produção nem sobrescrever uploads. Não colocar senhas, chaves privadas ou tokens no repositório. Mudanças em Firestore exigem procedimento separado.

Documentação de referência: não representa nova publicação nem alteração funcional.
