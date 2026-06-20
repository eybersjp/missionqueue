# MissionQueue Examples

This document details where to find example queue configurations for common web development workflows.

---

## Example Queues Directory
All example files are located in the [examples/](../examples/) directory:

- [examples/nextjs-saas-queue.yaml](../examples/nextjs-saas-queue.yaml): A workflow template for establishing landing pages, stylesheets, user schemas, and mock session authentication.
- [examples/bug-fix-queue.yaml](../examples/bug-fix-queue.yaml): A template for reproducing, writing test assertions, fixing, and lint-verifying bugs.
- [examples/documentation-queue.yaml](../examples/documentation-queue.yaml): A workflow template for analyzing undocumented modules and generating developer guides.

---

## Structure of a Valid Queue File
Every queue file conforms to the [queue.schema.json](../.agent/queue/schema/queue.schema.json) validation schema.

### Core Structure:
```yaml
version: 1
active_mode: governed  # Options: governed, autopilot
current_index: 0

global_rules:
  stop_on_failure: true
  require_validation_after_each_task: true
  prevent_secret_exposure: true
  prevent_destructive_actions: true
  prevent_outside_repo_changes: true
  preserve_existing_architecture: true

modes:
  autopilot:
    description: "Fully automatic coding mode."
    require_confirmation_before_code: false
    require_confirmation_before_destructive_actions: true
    require_confirmation_before_auth_changes: true
    require_confirmation_before_database_destructive_changes: true
    require_confirmation_before_dependency_install: true
    continue_after_successful_validation: true
    stop_on_validation_failure: true
  governed:
    description: "Approval-gated mode."
    require_confirmation_before_code: true
    require_confirmation_before_database_changes: true
    require_confirmation_before_auth_changes: true
    require_confirmation_before_dependency_install: true
    continue_after_successful_validation: false
    stop_on_validation_failure: true

tasks:
  - id: "001"
    title: "Example Task"
    type: "analysis"
    priority: "high"
    status: "pending"
    mode_override: null
    depends_on: []
    validation_required: false
    human_confirmation_required: true
    prompt: "Prompt details here."
```
