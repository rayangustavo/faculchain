# FaculChain

> **Roadmaps gratuitos e open-source de Engenharia Blockchain** — inspirado no [Faculdev](https://www.facul.dev), com foco profundo em **Bitcoin**, **Ethereum/EVM**, **Segurança & ZK** e **outras grandes redes** (Solana, Cosmos, Move/Sui, Polkadot).

[![License: MIT](https://img.shields.io/badge/Code_License-MIT-blue.svg)](./LICENSE)
[![Content License: CC BY-SA 4.0](https://img.shields.io/badge/Content_License-CC_BY--SA_4.0-lightgrey.svg)](./LICENSE-CONTENT)
[![Build in Public](https://img.shields.io/badge/Build_in_Public-Open_Source-emerald.svg)](./ROADMAP.md)

## O que é o FaculChain?

O **FaculChain** organiza o estudo de blockchain como um currículo universitário aberto, técnico e sem hype — partindo de fundamentos sólidos de criptografia e sistemas distribuídos até protocolos reais em produção.

### Principais Funcionalidades (v1)
- **5 Trilhas Interativas (Roadmaps)** com pré-requisitos, etapas conectadas e checklist de subtópicos:
  1. Fundamentos de Blockchain & Criptografia
  2. Bitcoin & Protocolo Base
  3. Ethereum & Ecossistema EVM (DeFi, ERC, L2s)
  4. Segurança, Auditoria & Zero-Knowledge (ZK)
  5. Outras Grandes Chains (Solana, Cosmos, Move/Sui, Polkadot)
- **Progresso Local-First**: Salvo automaticamente no navegador (`localStorage`), sem necessidade de login, com **Export/Import JSON** em `/progress`.
- **Quizzes Interativos**: Perguntas técnicas com explicações detalhadas para fixação.
- **Flashcards com Repetição Espaçada (SM-2)**: Sistema de revisão inteligente com atalhos de teclado.
- **Bibliotecas Curadas**: Cursos gratuitos, Livros, Papers & Whitepapers clássicos e Projetos Práticos (Labs).
- **Bilíngue (`/pt` e `/en`)**: Interface em Português e Inglês, com fallback inteligente para incentivar traduções da comunidade.
- **Busca Global (`Cmd+K` / `Ctrl+K`)**: Encontre qualquer tópico, paper, livro, curso ou projeto instantaneamente.

## Rodando Localmente

Pré-requisitos: Node.js 20+ e `pnpm`.

```bash
git clone https://github.com/rayangustavo/faculchain.git
cd faculchain
pnpm install
pnpm dev
```

Acesse `http://localhost:3000/pt`.

### Scripts úteis

```bash
pnpm validate:content   # Valida todos os YAMLs em content/ com Zod + integridade referencial
pnpm test               # Roda testes unitários (Vitest)
pnpm lint               # ESLint
pnpm typecheck          # Verificação de tipos TypeScript
pnpm build              # Build de produção Next.js
```

## Como Contribuir (Build in Public)

O FaculChain é mantido pela comunidade! Você pode contribuir sem escrever código (adicionando livros, papers, cursos, flashcards, quizzes ou traduções para inglês em `content/`) ou melhorando a plataforma em `src/`.

Leia o guia completo em [CONTRIBUTING.md](./CONTRIBUTING.md) e acompanhe nossa evolução pública em [ROADMAP.md](./ROADMAP.md) e [CHANGELOG.md](./CHANGELOG.md).

## Licenças

- **Código-fonte (`src/`, scripts, configs):** [MIT](./LICENSE)
- **Conteúdo educacional (`content/`):** [CC BY-SA 4.0](./LICENSE-CONTENT)
