# 💄 Bonite-se: Redirecionando

Página de contato da **Oi, Bonita!** (Quatiguá). Quem clica no link do Instagram vê uma página decorada por ~3,5 segundos, o clique é contado e a pessoa vai para o WhatsApp com a mensagem pronta.

- `/` → página de redirecionamento (conta o clique e abre o WhatsApp)
- `/admin` → painel com gráficos, tabela, download da planilha e envio por e-mail
- Hospedagem: **Vercel (Hobby, grátis)**
- Dados: **repositório privado no GitHub**, tudo **criptografado (AES-256-GCM) e em chunks**
- E-mail: **Gmail (grátis)** + gráficos do QuickChart (grátis)

---

## Passo a passo

### 1. Criar o repositório de dados (privado)
1. GitHub → **New repository** → nome `bonite-se-data` (ou outro).
2. Marque **Private**.
3. Marque **Add a README file** (o repositório não pode ficar vazio).
4. Você pode usar o conteúdo da pasta `bonite-se-data/` deste zip como README.

### 2. Criar o token do GitHub
1. GitHub → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. **Repository access** → *Only select repositories* → escolha só o `bonite-se-data`.
3. **Permissions → Repository permissions → Contents: Read and write** (Metadata: Read-only liga sozinho).
4. Escolha a validade (se expirar, o site para de gravar; anote a data para renovar).
5. Copie o token (começa com `github_pat_`). Ele vai em `GH_TOKEN`.

### 3. Gerar a frase secreta (`VAULT_SECRET`)
No terminal:
```bash
openssl rand -base64 48
```
Guarde essa frase em um gerenciador de senhas. **Sem ela os dados não abrem, e se você trocar por outra, os dados antigos ficam ilegíveis.** Nunca coloque no GitHub.

### 4. Senha de app do Gmail
1. Conta Google → **Segurança** → ative a **Verificação em duas etapas**.
2. Abra https://myaccount.google.com/apppasswords e crie uma senha de app (nome: Bonite-se).
3. Copie as 16 letras. Vão em `GMAIL_APP_PASSWORD`.

### 5. Subir o site no GitHub
Crie outro repositório (ex.: `bonite-se`) com o conteúdo da pasta `bonite-se/` deste zip (sem a pasta `bonite-se-data`).

### 6. Publicar na Vercel
1. https://vercel.com/new → importe o repositório `bonite-se`.
2. Em **Environment Variables**, cadastre todas:

| Variável | O que é |
|---|---|
| `ADMIN_PASSWORD` | Senha do painel `/admin` |
| `VAULT_SECRET` | Frase secreta do passo 3 |
| `GH_TOKEN` | Token do passo 2 |
| `GH_REPO` | `seu-usuario/bonite-se-data` |
| `GH_BRANCH` | `main` (ou o nome da branch do repositório de dados) |
| `GMAIL_USER` | Seu Gmail |
| `GMAIL_APP_PASSWORD` | Senha de app do passo 4 |
| `REPORT_TO` | E-mail que recebe o relatório |
| `CRON_SECRET` | Qualquer texto longo (a Vercel usa para autenticar os agendamentos) |

3. Clique em **Deploy**.
4. (Opcional) **Settings → Domains** para usar um domínio próprio.

### 7. Testar
1. Abra `https://SEU-SITE.vercel.app/?p=teste` → deve redirecionar para o WhatsApp.
2. Abra `/admin`, entre com a `ADMIN_PASSWORD` → deve aparecer 1 clique em "teste".
3. Clique em **Enviar por e-mail** e confira a caixa de entrada (e o spam).

---

## Como usar

**Link por publicação:** acrescente `?p=nome` ao link, sem espaços.
```
https://SEU-SITE.vercel.app/?p=reels-batom
https://SEU-SITE.vercel.app/?p=bio
https://SEU-SITE.vercel.app/?p=stories-promo
```
Sem `?p=`, o clique é registrado como `direto`.

**Painel (`/admin`):** total e total do mês, gráficos por mês, dia, publicação, horário e aparelho, últimos 100 cliques, **Baixar planilha** (CSV, abre no Excel e no Google Planilhas) e **Resumo da semana** e **Relatório completo** por e-mail (gráficos coloridos no corpo + planilha .xlsx decorada, com gráficos, em anexo).

**Agendamentos automáticos** (`vercel.json`, só rodam no deploy de produção):
- Todo dia às 06:00 UTC (03:00 em Brasília): junta cliques soltos em chunks de 100.
- Todo **domingo às 23:00 UTC (20:00 em Brasília)**: envia por e-mail o **resumo da semana** (últimos 7 dias, comparação com a semana anterior, gráficos e planilha .xlsx decorada em anexo). Para mudar o dia/horário, edite `vercel.json` (formato cron, horário em UTC).

Para rodar na mão:
```bash
curl -H "x-pass: SUA_ADMIN_PASSWORD" https://SEU-SITE.vercel.app/api/compact
curl -X POST -H "x-pass: SUA_ADMIN_PASSWORD" "https://SEU-SITE.vercel.app/api/report?semana=1"
```

**Rodar local:** copie `.env.example` para `.env.local`, preencha e rode `npm install && npm run dev`.

---

## Mantendo o Next.js atualizado
- O projeto usa `next@15.5.29` e `react@^19.2.1` (versões com as correções de segurança publicadas até novembro de 2026, incluindo a CVE-2025-66478 / React2Shell). A Vercel bloqueia o deploy de versões vulneráveis.
- Se a Vercel avisar de nova vulnerabilidade, troque o número em `package.json` pela versão corrigida da linha 15.5 (veja https://nextjs.org/blog/security), apague o `package-lock.json` se existir, faça commit e a Vercel refaz o deploy.
- Se alguma versão vulnerável chegou a ficar no ar, troque todas as variáveis de ambiente (senhas e tokens) depois de atualizar.

## Como os dados são protegidos
- Cada clique vira **um arquivo** em `d/r/` do repositório de dados, criptografado com **AES-256-GCM**. A chave é derivada da `VAULT_SECRET` com **scrypt**.
- Nomes aleatórios, tamanho fixo de 256 bytes por clique. Nada no nome ou no tamanho revela conteúdo.
- O caminho do arquivo é autenticado junto com o conteúdo: mexer ou trocar um chunk de lugar faz a leitura falhar.
- Todo dia os cliques soltos são reunidos em chunks de 100 (`d/s/`), num único commit.
- A `VAULT_SECRET` só existe na Vercel. O repositório de dados sozinho é só lixo aleatório.

## Limites e cuidados
- Nada é infinito. Os limites gratuitos da Vercel e do GitHub são muito acima do uso de uma loja, mas existem: o GitHub aceita cerca de 500 gravações por hora; acima disso alguns cliques podem não ser contados.
- Data e hora dos commits do repositório de dados ficam visíveis para quem tiver acesso a ele (não o conteúdo). Mantenha **privado**.
- O token do GitHub expira conforme a validade escolhida. Renove antes.
- A logo usa `https://cdn.files.joaoricardo.space/oibonita.enc` diretamente. Se o CDN devolver o arquivo ainda criptografado, a imagem não aparece.
- Cliques de robôs (pré-visualização do Instagram, etc.) são ignorados.

## Mensagens de erro
Quando algo falha, as rotas respondem (e o painel mostra num aviso vermelho) a **etapa** que falhou, a **mensagem original** e uma **dica**. Etapas possíveis no relatório: conferir variáveis de ambiente, ler dados no GitHub, gerar gráficos, montar a planilha, enviar e-mail pelo Gmail. O detalhe completo também fica em **Vercel → Logs**.

## Problemas comuns
| Sintoma | Causa provável |
|---|---|
| Painel vazio | `GH_REPO`, `GH_BRANCH` ou `GH_TOKEN` errados; repositório de dados sem commit inicial |
| "Senha incorreta" | `ADMIN_PASSWORD` diferente da cadastrada na Vercel (faça redeploy após mudar variáveis) |
| E-mail não chega | Senha de app errada, verificação em duas etapas desligada, ou caiu no spam |
| Dados não abrem após mudança | `VAULT_SECRET` foi trocada |
| Logo não aparece | CDN devolvendo o arquivo criptografado |
