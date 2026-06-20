# Contributing to MissionQueue

Thank you for choosing to help build and improve MissionQueue! We welcome contributions from everyone, including beginner developers, solo founders, and agencies. 

Follow this guide to get started.

---

## Code of Conduct
By participating in this project, you agree to abide by our [Code of Conduct](CODE_OF_CONDUCT.md). Please report any violations or unacceptable behavior.

---

## Quickstart Contribution Guide

### Step 1: Fork and Clone the Repository
1. Navigate to the repository page on GitHub.
2. Click the **Fork** button in the top-right corner of the page.
3. Clone your fork locally:
   ```bash
   git clone https://github.com/eybersjp/missionqueue.git
   cd missionqueue
   ```

### Step 2: Create a Feature Branch
Create a branch for your modifications. Choose a descriptive name (e.g. `feat/new-template` or `fix/schema-typo`):
```bash
git checkout -b feat/add-vite-template
```

### Step 3: Implement Your Changes
You can contribute in several ways:
- **Add Queue Templates:** Place new `.yaml` workflow templates in `.agent/queue/templates/`. Ensure they are product-agnostic and use Governed Mode by default.
- **Update Documentation:** Modify markdown files inside `docs/` or the main `README.md`.
- **Improve Scripts:** Optimize validation logic inside `scripts/validate-queue.mjs` or the utility library.

### Step 4: Run Validation
Before pushing your changes, ensure that all YAML configurations and schemas are fully compliant:

#### PowerShell or Bash
```bash
npm install
npm run validate:queue
```

Ensure the output reports validation success:
```text
✅ Queue Validation Succeeded: Configuration is correct and valid.
```

### Step 5: Commit and Push
Create a commit checkpoint and push your branch to your GitHub fork:
```bash
git add .
git commit -m "feat: add template for Vite web application"
git push origin feat/add-vite-template
```

### Step 6: Create a Pull Request (PR)
1. Go to the original `MissionQueue` repository page.
2. Click **New Pull Request** and choose your branch.
3. Provide a clear description of your changes, what was tested, and any validation output.

---

## Pull Request Expectations
- **Keep it Simple (YAGNI):** Avoid over-engineering scripts or schemas.
- **No Private Wording:** Do not include private company names, domains, or credentials.
- **Documentation:** If you introduce new features, ensure they are documented in `docs/` and references are updated.
- **Passing Builds:** All validation scripts must pass successfully.
