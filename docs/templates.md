# Project Workflow Templates

MissionQueue v1.3.0 ships with pre-configured project templates optimized for common web application tech stacks and development scenarios.

---

## 1. Available Template Packs

| Template ID | Target Stack | Description | Safely Autopiloted Tasks |
| :--- | :--- | :--- | :--- |
| `nextjs-app` | Next.js, React, Tailwind CSS | Layout planning, route setup, styling components, production compiler checks. | Component UI Styling |
| `vite-react-app` | Vite, React, React Router, Vitest | Bundler planning, responsive sidebar/navbar setup, global stores, unit tests. | Navigation Layout Styling |
| `express-api` | Express, Node.js, Zod, Vitest/Jest | API schemas, route controllers, validation middlewares, request logging, tests. | Morgan/Winston Telemetry Logging |
| `fullstack-saas` | Next.js, Express, PostgreSQL, Prisma | SaaS architecture mapping, DB migrations, JWT cookie auth, landing page CSS, end-to-end tests. | Landing Page Styling |
| `docs-site` | Docusaurus, Nextra, Astro Docs | Folder layouts, markdown manual scaffolding, navigation menus, broken link auditing. | Markdown reference guide creation |

---

## 2. Listing Templates

You can check all available template packs, their task counts, and paths directly using the CLI:

```bash
# Human-readable list
npm run mq -- templates

# Automation JSON stream
npm run mq -- templates --json
```

---

## 3. Safe Template Application

To initialize or apply a template queue definition into your active project environment, use the `use-template` command:

```bash
# Safe default initialization (skips if queue.yaml already exists)
npm run mq -- use-template nextjs-app
```

### Safety Rules
* **No Overwrites by Default:** The command will fail and halt if `.agent/queue/queue.yaml` already exists to prevent developers or agents from discarding active development checklists.
* **Persistent Logs:** The CLI **never** overwrites `completed.yaml` or `failed.yaml` logs, preserving history across templates.
* **Automatic Validation:** Immediately after copying a template, MissionQueue runs schema and cycle-detection checks automatically to ensure correctness.

---

## 4. Overwriting with `--force`

If you explicitly want to discard your current queue state and start fresh, append the `--force` flag:

```bash
npm run mq -- use-template nextjs-app --force
```

> [!CAUTION]
> Using `--force` will permanently overwrite your active `.agent/queue/queue.yaml` file. Any active or pending task states that have not been logged to `completed.yaml` will be lost. Always commit active changes to Git before using `--force`.

---

## 5. Template Schema Validation

Every template pack is validated on every CI/CD run using `npm run validate:templates` to guarantee:
* Complete schema alignment.
* No missing prerequisites or dependency mismatches.
* Safe default execution modes (`governed`).
* Presence of standard onboarding `README.md` documents.
* Zero private environment references or absolute paths.
