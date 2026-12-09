# Política de Segurança — FaculChain

A segurança dos estudantes e da comunidade open-source é prioridade no **FaculChain**.

## Versões Suportadas

Mantemos correções de segurança ativas na branch principal (`main`) e na última release em produção.

## Reportando uma Vulnerabilidade

**Por favor, não abra uma Issue pública** para relatar vulnerabilidades de segurança (como XSS, links maliciosos/phishing, falhas de CI ou exposição de dados).

Em vez disso, utilize um dos canais privados:
1. **GitHub Security Advisories** (recomendado): acesse a aba **Security → Advisories → Report a vulnerability** em [`rayangustavo/faculchain`](https://github.com/rayangustavo/faculchain/security/advisories/new).
2. Caso o recurso não esteja habilitado, entre em contato diretamente com o mantenedor (`@rayangustavo`).

## Práticas de Segurança do Projeto

- **Sem custódia e sem backend na v1**: o FaculChain não solicita chaves privadas, seed phrases ou assinaturas de carteira, e todo o progresso fica armazenado localmente no navegador (`localStorage`).
- **Validação estrita de URLs em conteúdo**: todos os links em `content/` são validados por schema Zod exigindo estritamente protocolo `https://`, bloqueando `javascript:` e `data:`.
- **CI com privilégio mínimo**: workflows do GitHub Actions rodam com `permissions: contents: read`.
- **Headers de segurança HTTP**: configurados em `next.config.ts` (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` e `poweredByHeader: false`).
