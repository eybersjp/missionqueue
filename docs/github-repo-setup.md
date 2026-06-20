# GitHub Repository Setup Guide

This guide helps you set up the public GitHub repository for MissionQueue.

---

## Suggested Repository Settings

- **Repository Name:** `missionqueue`
- **Description:** `Dual-mode AI development queue framework for governed and automatic web app workflows.`
- **Topics:**
  - `ai`
  - `ai-agent`
  - `coding-agent`
  - `developer-tools`
  - `workflow`
  - `automation`
  - `web-development`
  - `queue`
  - `antigravity`
  - `open-source`

---

## First Commit & Push Commands

To initialize Git and push the code to your new repository:

```bash
# Initialize Git repository
git init -b main

# Add files
git add .

# Create initial commit
git commit -m "chore: initial release of MissionQueue v1.0.0"

# Add remote repository link
git remote add origin https://github.com/eybersjp/missionqueue.git

# Push changes
git push -u origin main
```

---

## First Release Tag Commands

To tag the first release:

```bash
# Create a signed or annotated tag
git tag -a v1.0.0 -m "Release v1.0.0"

# Push the tag to GitHub
git push origin v1.0.0
```

---

## First Release Setup on GitHub

When creating a new release in the GitHub UI:
- **Choose a tag:** Select `v1.0.0`.
- **Target:** `main` (or `master`).
- **Release Title:** `v1.0.0: Initial Dual-Mode Mission Queue Release`
- **Description:** Reference `RELEASE_NOTES.md` or copy the contents of `RELEASE_NOTES.md` directly into the release description.
