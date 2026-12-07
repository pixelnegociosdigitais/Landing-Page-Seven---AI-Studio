# Manual operacional — GitHub Actions + Hostinger

Modelo homologado em 07/12/2026. Fonte executável: [.github/workflows/publish-hostinger.yml](../.github/workflows/publish-hostinger.yml).

## 1. Fluxo normal de atualização

1. Alterar código em branch dedicada, abrir PR para main.
2. Aguardar validação verde: npm lint (tsc --noEmit), npm build, php -l para public/api, artifact seven-hostinger-build.
3. Revisar escopo e integrar main somente quando aprovado.
4. Abrir [Publish Seven to Hostinger](https://github.com/pixelnegociosdigitais/Landing-Page-Seven---AI-Studio/actions/workflows/publish-hostinger.yml).
5. Run workflow, branch main. Desmarcar publish para testar SSH/destino; marcar para publicar. Iniciar pelo botão verde.
6. Verificar jobs validate e hostinger, e especialmente Backup and publish: success (não skipped).
7. Conferir site e admin, Ctrl+F5, imagens e funcionalidades afetadas. Registrar resultado.

PRs apenas validam; merge não publica na Hostinger. A integração ChatGPT usada nesta entrega permite editar código, abrir/mesclar PR e consultar runs, mas não disparar um novo workflow_dispatch; operador aciona manualmente. Não usar Re-run all jobs para converter teste em publicação: reexecução preserva inputs.

## 2. Configuração inicial SSH (Windows PowerShell)

No hPanel: site > Avançado > Acesso SSH > Ativar. Obter host, porta, usuário e fingerprints oficiais. Não registrar valores de acesso em documentação pública.

    $keyPath = "$env:USERPROFILE\.ssh\seven_deploy"
    New-Item -ItemType Directory -Force "$env:USERPROFILE\.ssh" | Out-Null
    ssh-keygen -t ed25519 -C "seven-github-deploy" -f $keyPath

Não sobrescrever chave existente. Para este workflow sem agente, passphrase vazia; proteger arquivo privado local. Chave exclusiva do projeto. Cadastrar somente o arquivo .pub no hPanel (nome SEVEN-GITHUB-DEPLOY).

    Get-Content "$keyPath.pub" | Set-Clipboard

Usar os dados fornecidos pelo hPanel nos placeholders abaixo (sem os sinais de placeholder):

    ssh -i $keyPath -o IdentitiesOnly=yes -o StrictHostKeyChecking=ask -p PORTA USUARIO@HOST

Comparar fingerprint com painel antes de aceitar. Depois validar sem senha:

    ssh -i $keyPath -o IdentitiesOnly=yes -o BatchMode=yes -p PORTA USUARIO@HOST "pwd"
    ssh -i $keyPath -o IdentitiesOnly=yes -o BatchMode=yes -p PORTA USUARIO@HOST "ls -la ~/domains/maisseven.com.br/public_html"

Destino confirmado: $HOME/domains/maisseven.com.br/public_html. Raiz do site contém api, assets, uploads, .htaccess, index.html, robots.txt, sitemap.xml e marcador DO_NOT_UPLOAD_HERE.

## 3. Secrets no GitHub

Settings > Secrets and variables > Actions > New repository secret. Cadastrar individualmente:

| Nome | Valor |
| --- | --- |
| HOSTINGER_HOST | IP/hostname informado no hPanel |
| HOSTINGER_PORT | Porta SSH |
| HOSTINGER_USER | Usuário SSH |
| HOSTINGER_SSH_KEY | Chave privada OpenSSH completa, incluindo delimitadores BEGIN e END |
| HOSTINGER_KNOWN_HOSTS | Linhas conhecidas e verificadas do servidor |

Copiar a chave privada sem alterar formatação:

    $key = [System.IO.File]::ReadAllText("$env:USERPROFILE\.ssh\seven_deploy")
    $key = $key.Replace("`r`n", "`n").Trim() + "`n"
    Set-Clipboard -Value $key

Colar diretamente no secret, nunca em chat, issue, arquivo Git ou log. Para known_hosts, substituir HOST e PORTA pelos dados reais:

    ssh-keygen -F "[HOST]:PORTA" -f "$env:USERPROFILE\.ssh\known_hosts" | Where-Object { $_ -notmatch '^#' } | Set-Clipboard

Depois de colar, limpar clipboard. Não reutilizar chave entre clientes; se comprometida, revogar na Hostinger, gerar outra e atualizar secret. Verificar escopo do usuário SSH (pode ter acesso a outros sites da conta; chave dedicada não equivale a isolamento de permissões).

## 4. Workflow atual

Triggers: pull_request para main e workflow_dispatch com booleano publish (default false). Permissão contents: read. Concurrency serializa execuções manuais de produção. Checkout sem persistir credenciais. Ubuntu runner, Node 22, npm ci se lock presente, senão npm install. Artifact dist inclui arquivos ocultos, retenção 7 dias.

Job hostinger só executa em despacho manual da main após validate. Cria arquivos SSH temporários com modo 600, normaliza CRLF, usa IdentitiesOnly, BatchMode, StrictHostKeyChecking yes e timeout 20s. Confirma index.html, uploads, permissão de escrita e rsync/tar disponíveis.

Se publish marcado: exige dist/index.html, .htaccess, assets e api. Backup tar.gz no diretório privado $HOME/seven-backups, com timestamp UTC e run ID, exclui uploads e DO_NOT_UPLOAD_HERE. rsync -az --delay-updates sincroniza build sem uploads, marcador ou index.html; segunda operação publica index.html por último. Não usa --delete. curl verifica resposta HTTP da home; credenciais temporárias removidas em always.

Consequências: uploads e arquivos antigos preservados; versões antigas de assets podem acumular. Não é deploy integralmente atômico nem rollback automático. O backup não inclui Firestore nem uploads. A política de retenção dos backups no servidor não está automatizada. Mudanças na proteção uploads/.htaccess não serão distribuídas por este workflow, pois a pasta inteira está excluída: requer procedimento específico aprovado.

## 5. Recuperação manual

Caso site apresente regressão, suspender novas publicações. Para regressão puramente de frontend, preferir reverter o commit por PR, validar e publicar main novamente. Se precisar restaurar arquivos, confirmar backup correto e realizar via SSH com autorização.

Exemplo de inspeção no servidor (somente leitura):

    ls -lh "$HOME/seven-backups"
    tar -tzf "$HOME/seven-backups/NOME-DO-BACKUP.tar.gz"

Antes de restauração, criar backup adicional do estado atual fora da raiz pública, preservar uploads, e conferir conteúdo do tar. Exemplo de restauração sobreposta, após selecionar arquivo correto:

    cd "$HOME/domains/maisseven.com.br/public_html"
    tar --exclude=./uploads --exclude=./DO_NOT_UPLOAD_HERE -xzf "$HOME/seven-backups/NOME-DO-BACKUP.tar.gz"

Não usar em backup desconhecido; não apaga arquivos adicionados pela versão nova. Verificar home, rotas diretas, mídia e admin. Procedimento de restauração não foi exercitado em produção nesta entrega. Backup de Firestore e das imagens precisa de política independente.

## 6. Firestore: operação separada

firebase.json aponta para banco nomeado. firestore.rules contém regras. Para alterações autorizadas, autenticar Firebase CLI com conta correta e verificar projeto e banco antes de publicar. Na entrega PR #1, regras compiladas e publicadas no projeto gen-lang-client-0643317588, banco ai-studio-seven-4df3246a-6e90-48cf-a351-c1f1cd8c0406. Não executar deploy de regras a cada ajuste visual. Nunca trocar para banco default por conveniência.

## 7. Diagnóstico de incidentes registrados

- Host key verification failed: primeiro acesso com BatchMode impede confirmação; validar fingerprint oficial interativamente, não desabilitar verificação.
- Not allowed at this time / kex_exchange_identification: servidor encerrou antes da autenticação. Reativação SSH e nova tentativa resolveram nesta entrega; causa exata do bloqueio não identificada. Se persistir, suporte Hostinger, não regenerar chaves indiscriminadamente.
- error in libcrypto / Permission denied: chave privada do secret estava em formato inválido; corrigir conteúdo completo incluindo BEGIN/END e quebras de linha. Re-run failed jobs funcionou.
- Aviso Node.js 20 de actions/download-artifact@v4: não bloqueou execução (runner usou Node 24 para action). Atualizar actions em mudança separada e validada, sem confundir runtime da action com Node 22 do build.
- Imagens antigas/ausentes: verificar URL, arquivo, permissões, .htaccess e cache. Cache automático Hostinger estava desativado durante homologação; Ctrl+F5 para conferência.
- Status verde sem alteração: verificar input publish e conclusão de Backup and publish; skipped é teste, não publicação.

## 8. Melhorias futuras (não implementadas)

Retenção de backups e assets antigos com política aprovada; backup separado de mídia e dados; exercício de rollback; atualização das actions; lockfile/reprodutibilidade quando aplicável; smoke tests mais abrangentes; ambiente GitHub protegido e escopo de menor privilégio quando disponível. Não confundir sugestões com funcionalidades entregues.
