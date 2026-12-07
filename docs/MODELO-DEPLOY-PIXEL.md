# Modelo Pixel — publicação controlada via GitHub Actions e Hostinger

**Referência aprovada: +Seven, 07/12/2026. Destino prioritário de reutilização: StrategicPlan Consultoria e Gestão de Projetos (strategicplanrs.com.br).** Este é um guia de replicação, não confirmação de instalação no segundo projeto.

## Princípio

ChatGPT/ambiente de desenvolvimento → branch GitHub → PR → validação → merge main → despacho manual → SSH validado → backup → transferência → smoke test → homologação.

O código é fonte de verdade no GitHub; arquivos persistentes de clientes não devem ser tratados como artefatos descartáveis. Separar validação e publicação, preservar o ambiente congelado e evitar retrabalho. Preferir o modelo simples homologado, não introduzir novas plataformas sem necessidade.

## Pré-requisitos a conferir por projeto

- Repositório e branch de produção corretos, build e diretório de saída reais.
- Tipo de aplicação: SPA estática, PHP ou outro; adaptar rewrite e comandos sem presumir equivalência à +Seven.
- Plano Hostinger com SSH, usuário, host, porta, fingerprints, permissões e ferramentas rsync/tar.
- Document root real do domínio, existência do arquivo inicial e diretórios persistentes.
- Banco, autenticação, variáveis e integrações próprias do cliente.
- Acesso GitHub com permissão de editar workflow e secrets; verificar proteção da main.
- Backup e disponibilidade de espaço. Não confundir backup de código com backup de dados.

## Receita de implantação

1. Ler código, documentação e configuração atuais do projeto de destino. Inventariar arquivos persistentes, .htaccess e rotas.
2. Ativar SSH no hPanel; gerar chave ED25519 exclusiva do projeto (por exemplo, strategicplan_deploy); cadastrar apenas a pública. Verificar fingerprint oficial e testar login sem senha.
3. Configurar cinco secrets próprios no repositório: HOSTINGER_HOST, HOSTINGER_PORT, HOSTINGER_USER, HOSTINGER_SSH_KEY, HOSTINGER_KNOWN_HOSTS. Não copiar valores da +Seven. Usar escopo mínimo possível.
4. Usar [workflow homologado](../.github/workflows/publish-hostinger.yml) como referência; adaptar nome, concurrency, paths, comando de build, artifact, alias SSH, backup, exclusões, validações e URL de smoke test. Não manter referências à +Seven em workflow de outro cliente.
5. Criar branch e PR. Validar sem expor credenciais. Integrar após aprovação.
6. Executar workflow_dispatch na main com publish=false. Confirmar SSH e destino. Executar novo despacho com publish=true somente após aprovação.
7. Conferir logs, backup, dados persistentes e interface pública/admin. Documentar data, commit, PR, run e escopo homologado.
8. Manter manual de recuperação e gestão de chaves. Operador dispara publicação quando conector não suporta dispatch.

## Regras obrigatórias

- Nunca colocar chave privada ou senha no GitHub em texto aberto, no chat ou nos logs.
- StrictHostKeyChecking yes com known_hosts previamente verificado; não confiar cegamente em ssh-keyscan.
- Nunca usar rsync --delete indiscriminadamente. Identificar e excluir uploads, mídia, arquivos de configuração e outros dados persistentes.
- Backup pré-publicação fora da raiz web. Em SPA com assets versionados, publicar index.html por último.
- Não alterar DNS, e-mail, Firebase, banco ou credenciais de outro cliente durante deploy visual.
- Não anunciar publicação concluída somente pelo status verde: confirmar etapa efetiva de publicação e smoke test.
- Registrar limitações: workflow de referência não implementa rollback automático, retenção de backup nem backup de mídia/banco. Adaptar caso a caso.
- Manter documentação versionada: README, arquitetura/histórico, manual operacional e evidências.

## Abertura de trabalho na StrategicPlan

Solicitar/reutilizar este documento como referência. Primeiro verificar repositório e hospedagem reais do projeto StrategicPlan, depois aplicar o modelo com seus próprios dados. Preservar identidade visual e funcionalidades existentes. A reutilização foi solicitada pelo responsável em 07/12/2026; nenhuma configuração no projeto StrategicPlan foi realizada nesta entrega.

Referência detalhada: [Manual operacional +Seven](OPERACAO-HOSTINGER.md).
