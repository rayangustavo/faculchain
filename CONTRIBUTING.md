# Contribuindo com o FaculChain

Obrigado por querer contribuir com o **FaculChain**! Todo conteúdo e código é open-source e construído em público em [`rayangustavo/faculchain`](https://github.com/rayangustavo/faculchain).

## Formas de Contribuir

1. **Conteúdo Educacional (sem precisar programar!)**:
   - Sugerir ou adicionar cursos gratuitos, livros, papers clássicos ou projetos em `content/pt/resources/*.yaml`.
   - Melhorar resumos, subtópicos ou links em `content/pt/roadmaps/*.yaml`.
   - Criar novas questões de Quiz (`content/pt/quizzes/*.yaml`) ou Flashcards (`content/pt/flashcards/*.yaml`).
2. **Traduções (`pt` → `en`)**:
   - Espelhar qualquer arquivo de `content/pt/` dentro de `content/en/` mantendo os mesmos `id`s e `slug`s.
3. **Código e Design**:
   - Correções de bugs, melhorias de acessibilidade, novos componentes e features listadas no [ROADMAP.md](./ROADMAP.md).

## Estrutura de `content/`

Todo conteúdo é validado automaticamente via **Zod** no CI e localmente com:

```bash
pnpm validate:content
```

### Regras de ouro para conteúdo
- **IDs imutáveis**: nunca mude o `id` de um tópico existente sem necessidade, pois o progresso salvo pelos alunos usa esse ID.
- **Referências válidas**: `prerequisites` e `topicId` devem apontar para IDs existentes.
- **Recursos gratuitos e de alta qualidade**: priorize documentação oficial, whitepapers, cursos universitários e materiais abertos (evite links promocionais ou afiliados).
- **Traduções**: ao traduzir um arquivo para `content/en/`, mantenha exatamente os mesmos `id`s e `slug`s do arquivo correspondente em `content/pt/`.

## Fluxo de Pull Request

1. Faça um **Fork** do repositório e crie uma branch descritiva (`feat/bitcoin-taproot-quiz`, `content/en-fundamentals`, `fix/sm2-interval`).
2. Faça suas alterações e rode localmente:
   ```bash
   pnpm validate:content
   pnpm test
   pnpm typecheck
   pnpm lint
   ```
3. Abra um Pull Request descrevendo o que foi alterado e por quê.
4. O GitHub Actions validará automaticamente os schemas, testes e build, e a Vercel gerará um link de Preview para revisão.

## Código de Conduta

Ao participar deste projeto, você concorda em seguir nosso [Código de Conduta](./CODE_OF_CONDUCT.md).
