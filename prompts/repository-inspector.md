# Prompt: Repository Inspector

Copy and paste the text below into your AI coding assistant prompt input to analyze a new or existing repository and generate a tailored queue config:

```text
Please inspect the current repository structure and draft a custom development queue.

Follow these instructions exactly:
1. Detect the project's technology stack (React, Next.js, Vue, Node.js, Python, Express, etc.).
2. Identify the active package manager (npm, pnpm, yarn, bun, pip, poetry) by scanning lockfiles.
3. Detect the routing pattern (App Router, Pages Router, react-router, folder-based routes, etc.).
4. Detect the UI and component layout (components/, styles/, layout files, styling frameworks like CSS modules or Tailwind).
5. Detect the API pattern (REST, GraphQL, trpc, server actions, fetch clients).
6. Detect the database structure (ORM files, migrations, SQL baseline schemas, prisma, drizzle, sequelize).
7. Detect the authentication framework (mock session keys, clerk, NextAuth, firebase auth, custom cookies).
8. Detect the testing framework (jest, vitest, cypress, playwright, pytest).
9. Output a summary of your findings.
10. Generate a starter `.agent/queue/queue.yaml` task list matching this codebase, containing:
    - 5-10 sequenced tasks leading to a minimal feature milestone.
    - Explicit depend_on connections, task types, priorities, and validation requirements.
    - Governed Mode active by default.
```
