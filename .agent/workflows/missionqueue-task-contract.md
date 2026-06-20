# MissionQueue Task Contract Specification

This document defines the structural contract for tasks in the queue and best practices for authoring prompts.

---

## The Task Contract Structure
Every task inside `queue.yaml` must define all of the following keys:

```yaml
id: "001"                         # Unique string number identifying the task
title: "Example Task"              # Short, descriptive title
type: "analysis"                  # Category (analysis, feature, bug-fix, etc.)
priority: "high"                  # Severity (critical, high, medium, low)
status: "pending"                 # Current state (pending, analyzing, implementing, etc.)
mode_override: null               # Mode override (null, autopilot, governed)
depends_on: []                    # Array of prerequisite task IDs
validation_required: true         # Execute validation command (true/false)
human_confirmation_required: true # Require approval before coding (true/false)
prompt: |                         # Complete instructions for the agent
  Step-by-step prompt goes here.
```

---

## Guidelines for Writing Good Tasks

To ensure the AI agent performs accurately:

### 1. Write Scoped, Small Tasks
- Avoid broad tasks (e.g., *"Build the entire checkout system"*).
- Decompose complex tasks into sub-tasks (e.g. Task 1: *"Define checkout DB model"*, Task 2: *"Implement checkout endpoints"*, Task 3: *"Add checkout UI form"*).

### 2. Define Clear Expected Outputs
- Explicitly state which files should be created or updated.
- Specify structural and behavioral expectations.

### 3. State Clear Validation Requirements
- Mention which test commands or compiler checks must run.
- Detail the pass criteria for the task.

### 4. Never Include Secret Values
- Never hardcode passwords, API keys, passwords, or secrets.
- Use placeholders and instruct the agent to write them to `.env.example`.

### 5. Avoid Vague Instructions
- Avoid instructions like *"Make the interface look nice."*
- Instead, write detailed specs: *"Implement dark theme variables, Outfit font, and glassmorphism styling."*
