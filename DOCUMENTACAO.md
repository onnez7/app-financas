# Documentação Técnica — Plataforma de Agência Digital

**Versão:** 1.0  
**Autor:** Roni / Especificação inicial para desenvolvedores  
**Objetivo:** Definir toda a estrutura, regras de dados, páginas, funcionalidades e fluxos para que qualquer desenvolvedor possa implementar o sistema sem ambiguidades.

---

## 1. 🎯 Visão Geral do Sistema

A plataforma é um sistema completo de gestão para uma agência digital. Ela centraliza:
- Criação e gestão de projetos (ecommerce, vídeos, landing pages, conteúdo, copywriting)
- Time com diferentes funções e permissões
- Área do cliente
- Módulo financeiro (com AbacatePay)
- Comunicação interna e com cliente
- Kanban por tipo de projeto
- Armazenamento de arquivos
- Histórico detalhado de ações

O sistema deve ser modular, escalável e seguro.

---

## 2. 🧩 Modelagem de Dados (Banco de Dados)

**Banco recomendado:** PostgreSQL  
**ORM recomendado:** DrizzleORM

### 2.1. Tabela: `users`
Representa todos os usuários (owner, colaboradores e clientes).
- **Campos:**
  - `id` (uuid, pk)
  - `name` (string)
  - `email` (string, unique)
  - `password_hash` (string)
  - `role` (enum: `owner`, `designer`, `dev`, `editor`, `social`, `copy`, `suporte`, `financeiro`, `cliente`)
  - `avatar_url` (string)
  - `phone` (string)
  - `created_at` (timestamp)
  - `updated_at` (timestamp)
- **Regras:**
  - Roles definem permissões do sistema.
  - Usuário cliente tem acesso somente ao próprio projeto.

### 2.2. Tabela: `projects`
Representa cada projeto independente do tipo.
- **Campos:**
  - `id` (uuid, pk)
  - `client_id` (fk → users.id)
  - `type` (enum: `ecommerce`, `youtube_video`, `reels`, `landing_page`, `social_content`, `copywriting`)
  - `title` (string)
  - `description` (text)
  - `status` (enum: `new`, `in_progress`, `waiting_client`, `revision_requested`, `completed`, `cancelled`)
  - `deadline` (date)
  - `created_at` (timestamp)
  - `updated_at` (timestamp)

### 2.3. Tabela: `project_steps`
Representa as etapas/kanban de cada tipo de projeto.
- **Campos:**
  - `id` (uuid)
  - `project_id` (fk)
  - `name` (string)
  - `order` (integer)
  - `assigned_user_id` (fk → users.id)
  - `status` (enum: `pending`, `doing`, `done`)
  - `created_at`
  - `updated_at`

### 2.4. Tabela: `tasks`
Representa pequenas tarefas dentro de uma etapa.
- **Campos:**
  - `id`
  - `step_id` (fk → project_steps.id)
  - `title`
  - `description`
  - `assigned_user_id`
  - `status` (`pending`, `doing`, `done`)
  - `created_at`
  - `updated_at`

### 2.5. Tabela: `briefings`
Briefing enviado pelo cliente ou suporte.
- **Campos:**
  - `id`
  - `project_id`
  - `type` (igual ao tipo do projeto)
  - `data` (JSONB)
  - `approved` (boolean)
  - `approved_at`

### 2.6. Tabela: `comments`
Mensagens internas ou do suporte.
- **Campos:**
  - `id`
  - `project_id`
  - `user_id`
  - `message` (text)
  - `created_at`

### 2.7. Tabela: `files`
Todos os uploads.
- **Campos:**
  - `id`
  - `project_id`
  - `user_id`
  - `file_url`
  - `file_type`
  - `created_at`
- **Regras:**
  - Armazenamento externo (S3, Cloudflare R2, Supabase Storage).

### 2.8. Tabela: `notifications`
- **Campos:**
  - `id`
  - `user_id`
  - `project_id`
  - `type` (`assigned`, `comment`, `deadline_warning`, `client_revision`, `upload`)
  - `message`
  - `read` (boolean)
  - `created_at`

### 2.9. Tabela: `financial_records`
Módulo financeiro.
- **Campos:**
  - `id`
  - `project_id`
  - `amount`
  - `type` (`revenue`, `cost`)
  - `description`
  - `paid` (boolean)
  - `payment_gateway_id` (id do pagamento AbacatePay)
  - `created_at`

---

## 3. 🏛️ Estrutura de Permissões

| Módulo | Owner | Designer | Dev | Editor | Social | Copy | Suporte | Financeiro | Cliente |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Dashboard Geral** | ✔ | Ver seus | Ver seus | Ver seus | Ver seus | Ver seus | ✔ | Ver próprios | Ver seus |
| **Criar Projeto** | ✔ | ❌ | ❌ | ❌ | ❌ | ❌ | ✔ | ❌ | ❌ |
| **Editar Projeto** | ✔ | Apenas sua etapa | Apenas sua etapa | Apenas sua etapa | Apenas sua etapa | Apenas sua etapa | ✔ | ❌ | ❌ |
| **Financeiro** | ✔ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✔ | ❌ |
| **Área do Cliente** | ✔ | ❌ | ❌ | ❌ | ❌ | ❌ | ✔ | ❌ | ✔ |

**Regras gerais:**
- Somente Owner pode criar papéis novos.
- Suporte pode alterar informações do cliente.
- Cliente nunca vê valores internos.

---

## 4. 🧱 Arquitetura do Frontend

- **Framework recomendado:** Next.js 15 (Projeto atual usa v16)
- **Design system:** TailwindCSS + shadcn/ui
- **Estado global:** Zustand
- **Componentes complexos:**
  - Kanban: `@dnd-kit`
  - Charts: `Recharts` ou `Visx`
- **Tema e Design:**
  - Estética rica e moderna ("Premium").
  - Suporte a Dark Mode.
  - Cores vibrantes e harmoniosas.
  - Uso de Glassmorphism e animações sutis.
  - Interface responsiva e dinâmica.

---

## 5. 📱 Estrutura das Páginas (Frontend)

### 5.1. Página: Login / Registro
- Autenticação por email e senha.
- Mensagem de erro dinâmica.
- Roles são definidos manualmente pelo Owner.

### 5.2. Dashboard (Home)
Dependendo do papel do usuário:
- **Owner:** visão geral, finanças, projetos ativos.
- **Colaboradores:** tarefas pendentes + projetos atribuídos.
- **Suporte:** lista de clientes que precisam de informações.
- **Cliente:** visão simples do próprio projeto.
- **Widgets possíveis:** Projetos em atraso, Próximos prazos, Notificações, Progresso geral.

### 5.3. Página: Projetos
- **Listagem:** Filtros (tipo, status, responsável), Ordenação (recente, próximo do prazo).
- **Ações:** Criar projeto, Editar, Ver detalhes.

### 5.4. Página: Detalhes do Projeto
Tabs principais:
1. **Overview** (status, timeline, responsáveis)
2. **Briefing** (dados estruturados + aprovação)
3. **Kanban** (etapas personalizadas)
4. **Tarefas**
5. **Arquivos**
6. **Comentários**
7. **Financeiro** (apenas owner/financeiro)
8. **Cliente** (interações e aprovações)

### 5.5. Página: Financeiro
- **Exibe:** Pagamentos recebidos (via AbacatePay), Despesas, Filtros por período, Lucro por projeto.
- **Funções:** Criar cobrança, Marcar recebimento, Exportar CSV.

### 5.6. Página: Equipe
- **Funcionalidades:** Criar usuário, Definir papel, Atribuir projetos, Ver performance.

---

## 6. 🔄 Fluxos e Regras do Sistema

### 6.1. Fluxo: Criação de Projeto
1. Owner ou Suporte cria projeto.
2. Cliente recebe convite para acessar.
3. Suporte valida briefing.
4. Sistema cria automaticamente etapas padrão (conforme tipo).
5. Owner atribui responsáveis.
6. Começa execução.

### 6.2. Fluxo: Aprovação de Etapas
Cada etapa só avança quando:
- Colaborador marca como “done”.
- Suporte ou owner valida.
- Cliente aprova caso seja etapa crítica (ex: identidade visual).

### 6.3. Fluxo: Comunicação
- **Tipos de comentários:** Interno (não visível ao cliente) e Externo (visível ao cliente).

### 6.4. Fluxo: Financeiro
1. Owner cria cobrança usando AbacatePay.
2. Cliente paga.
3. Status muda para "pago" automaticamente.

---

## 7. 🧠 Regras de Engenharia de Dados

- Sempre versionar arquivos (nunca sobrescrever).
- Toda ação gera registro em `audit_log`.
- Nunca excluir usuários, apenas desativar.
- Campos JSONB devem seguir schema por tipo de projeto.
- Nomes de tabelas no singular e `snake_case`.
- Chaves estrangeiras com cascata controlada (nunca delete cascade em projects).
- Todos os registros têm `created_at` e `updated_at`.
- Logs de erro devem ser armazenados em tabela própria.
- **Limite de tamanho de arquivo:** Arquivos não devem exceder **600 linhas** para facilitar manutenção e debug. Caso ultrapasse, o código deve ser refatorado e dividido em componentes ou hooks menores.

---

## 8. 🔐 Requisitos de Segurança

- JWT (acesso) + Refresh Tokens.
- Password hashing: bcrypt.
- Rate limiting em login.
- Permissões validadas no backend (não apenas frontend).
- Backups automáticos do banco.
- Sanitização de inputs.

---

## 9. 🚀 MVP — O que vai no lançamento inicial

**Essenciais:**
- Login
- Dashboard simples
- Criação de projeto
- Kanban básico
- Briefing
- Upload de arquivos
- Comentários internos
- Notificações
- Área do cliente (simplificada)
- Financeiro básico com AbacatePay

**Não essenciais (ficam para depois):**
- App mobile
- Relatórios avançados
- Automação de tarefas
- CRM
- Propostas automáticas

---

## 10. 📌 Roadmap de evolução

**Fase 1:**
- Integrações externas
- Controle de horas
- Calendário

**Fase 2:**
- Portal completo do cliente
- Contratos digitais
- Biblioteca compartilhada

**Fase 3:**
- IA sugerindo prazos e riscos
- App mobile

---

## 11. 📚 Referências de Interface

- Asana
- ClickUp
- Monday.com
- Notion
- Linear.app

---

## 12. 🔄 Fluxo Completo de Uso do Sistema

### 1. Cliente inicia projeto
1. Cliente acessa página inicial e preenche briefing.
2. Suporte recebe notificação.
3. Suporte valida informações e atualiza briefing.
4. Owner aprova criação do projeto.

### 2. Sistema gera estrutura inicial
1. Sistema cria automaticamente as etapas do Kanban baseadas no tipo de projeto.
2. Sistema atribui automaticamente etapas ao papel correto quando possível.
3. Owner ajusta responsáveis manualmente se quiser.

### 3. Execução das Etapas
Para cada etapa:
1. Colaborador recebe notificação de nova etapa atribuída.
2. Colaborador acessa página do projeto e vê: Briefing, Etapa atual, Tarefas internas, Arquivos, Comentários.
3. Colaborador faz upload de arquivos ou marca tarefa como concluída.
4. Suporte revisa o material e aprova ou solicita revisão.
5. Caso etapa seja crítica, cliente aprova.
6. Etapa avança automaticamente.

### 4. Comunicação
1. Todos podem comentar dentro do projeto.
2. Comentários podem ser internos (somente equipe) ou externos (cliente vê).
3. Menções ativam notificações (@designer, @dev).

### 5. Financeiro
1. Owner cria cobrança via AbacatePay.
2. Cliente recebe link e paga.
3. Sistema atualiza status automaticamente.
4. Financeiro registra custos adicionais (designers, anúncios etc.).

### 6. Entrega Final
1. Suporte reúne todos arquivos finais.
2. Sistema gera página de entrega para cliente.
3. Cliente aprova.
4. Projeto muda para “concluído”.
5. Sistema arquiva tudo automaticamente.

### 7. Pós-Projeto
1. Sistema sugere pedido de depoimento.
2. Sistema registra cliente como recorrente.
3. Owner pode transformar projeto em template.

---

## �️ Guia do Desenvolvedor (Instalação e Scripts)

### Setup Inicial

1. **Dependências**: `npm install`
2. **Ambiente**: Configure `.env` (baseado em `.env.example`)
3. **Banco de Dados**: `npm run db:migrate`
4. **Primeiro Usuário**: `npm run create-owner`
    - **Login Admin**: `owner@agencia.com`
    - **Senha Admin**: `admin123`
5. **Rodar**: `npm run dev`

### Scripts Úteis

| Script | Comando | Descrição |
| :--- | :--- | :--- |
| `dev` | `next dev` | Servidor de desenvolvimento |
| `build` | `next build` | Build de produção |
| `start` | `next start` | Iniciar produção |
| `lint` | `eslint` | Linter |
| `db:generate` | `drizzle-kit generate` | Gerar migrações |
| `db:migrate` | `drizzle-kit migrate` | Aplicar migrações |
| `create-owner` | `tsx scripts/create-owner.ts` | Criar usuário admin inicial |
