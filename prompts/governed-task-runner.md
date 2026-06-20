# Prompt: Governed Task Runner

Copy and paste the text below into your AI coding assistant prompt input to execute the next task in Governed Mode:

```text
Please execute the next task in the development queue using the Governed Mode workflow.

Follow these instructions exactly:
1. Run "npm run validate" to verify the queue and project files are in a clean state.
2. Run "npm run queue:next" to identify the details of the next pending task.
3. Read the prompt, types, and dependencies.
4. Analyze the target repository to locate where changes should be made. Do not write or edit any files yet.
5. Present a formal Implementation Proposal containing:
   - Task ID and Title
   - Current Codebase State summary
   - Assumptions made
   - Affected Files (paths to create, modify, or delete)
   - Proposed Code Plan
   - Validation Commands to run after coding
   - Security/Implementation Risks
6. Conclude with a request for approval (e.g. "Please reply with 'Approve' to proceed with implementation").
7. HALT execution. Do not write a single line of code or create any files until I explicitly approve the plan.
```
