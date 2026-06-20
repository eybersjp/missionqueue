# Coding Style Guidelines

This document defines coding conventions, safety standards, and testing expectations for implementations.

---

## 1. Code Clarity & Scope
- **Clear Code:** Prioritize readability over clever optimizations. Use clear, self-explanatory variable and function names.
- **Small Changes:** Implement modifications incrementally. Avoid changing unrelated modules or performing global refactors.
- **Explicit File Paths:** When explaining code, always cite relative paths clearly so developers know where edits are applied.
- **Exact Commands:** Always provide complete, copy-pasteable terminal commands. Include PowerShell and generic shell equivalents where useful.

---

## 2. Technology Conventions
- **TypeScript Preference:** Use TypeScript where supported by the repository configuration. Define explicit type interfaces, schemas, and type arguments. Avoid the `any` type.
- **Web App Conventions:** Follow HTML5 semantic markup. Ensure layouts are responsive and accessible. Use standard CSS variables for styling values.
- **Modern CSS:** Prioritize vanilla CSS stylesheets. Avoid introducing heavy utility libraries unless already present in the workspace.

---

## 3. Security & Safety

### API Safety
- Write robust error handling blocks for fetch/network operations.
- Always validate inputs on both the frontend and backend.
- Do not log full API requests or headers containing authorization tokens.

### Database Safety
- Write non-destructive migrations. Avoid dropping tables or columns.
- Parameterize queries to prevent SQL Injection.
- Keep schemas clear, documented, and normalized.

### Authentication Safety
- Maintain secure session cookies or token storage.
- Restrict route access using middleware checks.
- Never hardcode login keys or credentials in code or tests.

---

## 4. Testing & Documentation
- **Testing expectations:** Write corresponding unit or integration tests for every new feature or utility. Ensure tests run locally.
- **Never Skip Validation:** Never bypass type checks, lint checks, or builds.
- **Documentation Expectations:** Update corresponding guides in `docs/` or API comments in code when introducing or modifying public contracts.
