# Real-Project Integrations

MissionQueue is designed to integrate into existing production web applications, enabling developers and coding agents to collaborate using structured task flows.

---

## 1. Initializing from a Project Template

If you are setting up MissionQueue in an existing project (such as a Next.js frontend or an Express backend), you can combine folders initialization and template copying in a single setup command:

```bash
# Initialize folder tree and populate Next.js queue
npm run mq -- init --template nextjs-app

# Initialize with Express API queue
npm run mq -- init --template express-api
```

### Initialization Safety Rules
* If no `--template` is provided, `init` scaffolds a default queue checklist.
* If folders exist, they are skipped.
* `init` will **never** overwrite an existing `.agent/queue/queue.yaml` file unless the `--force` option is appended.

---

## 2. Exporting Queue Status

To integrate MissionQueue statistics into deployment pipelines, dashboard integrations, or external project logs, use the `export` command:

```bash
# Standard text print
npm run mq -- export

# Output valid raw JSON metrics (perfect for CI builds or custom Slack webhooks)
npm run mq -- export --json

# Generate a detailed Markdown checklist report
npm run mq -- export --markdown
```

### Saving Reports to Files
By default, the `export` command prints directly to stdout. To write the report to a file, pass the `--output` option:

```bash
# Export Markdown report to a local file
npm run mq -- export --markdown --output docs/status-report.md

# Export JSON metrics to a local file
npm run mq -- export --json --output dist/stats.json
```

---

## 3. Working in Real Staged Workflows

To maintain safety and repo hygiene when integrating MissionQueue into active repositories:

1. **Safety Branches:** Always initialize or copy queues on a dedicated feature branch:
   ```bash
   git checkout -b feature/mission-queue-setup
   ```
2. **Git Status porcelain Logs:** When marking tasks complete (`npm run mq -- complete 001`), the runner automatically reads porcelain status. Make sure to stage or commit code files *before* running completion command so git logs reflect correct changed files.
3. **Autopilot safety halts:** For tasks marked `mode_override: autopilot`, ensure you have a clean working tree so you can easily run `git reset --hard` if the agent executes undesired modifications.
