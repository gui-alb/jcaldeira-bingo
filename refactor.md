# Refactor — Professor Bingo

## 1. Migração de Netlify para Cloudflare Pages
O projeto foi originalmente configurado para deploy no Netlify. O objetivo é migrar para Cloudflare Pages, adaptando as configurações necessárias (redirects SPA, variáveis de ambiente, pipeline de build).

---

## 2. Mover validação de frases para o backend
A lógica de confirmação de marcações (verificar se uma frase foi marcada por X% dos jogadores) está actualmente implementada via trigger/função na base de dados Supabase. O objetivo é mover essa responsabilidade para uma camada de backend dedicada (ex: Cloudflare Worker) que processe os eventos em tempo real, sem depender da base de dados para orquestrar lógica de negócio.

---

## 3. Corrigir criação de sessão — máximo uma sessão activa por vez
A criação de sessão está com comportamento incorreto. A correção deve garantir que nunca existem duas sessões activas em simultâneo — antes de criar uma nova, o sistema verifica se já existe uma activa e bloqueia a criação caso exista. Pode não existir nenhuma sessão activa, mas nunca mais do que uma ao mesmo tempo.

---

## 4. Whitelist de utilizadores por número de aluno
Criar uma whitelist de utilizadores válidos com números de aluno no formato `22XXXXXX` (onde X é um dígito de 0 a 9). A gestão desta lista deve ser feita directamente no Supabase (ex: via tabela com RLS ou função RPC). Deve ser possível promover um utilizador da whitelist a **admin** através de um comando/função no Supabase.

---

## 5. Permissões do admin
O utilizador com role de admin deve ser o único capaz de **criar** e **terminar** uma sessão de jogo.

---

## 6. Seleção de avatar no login
No ecrã de login (onde o utilizador insere o número de aluno), deve ser apresentada uma grelha de opções de foto/avatar carregadas a partir da base de dados, para o utilizador escolher a sua.
