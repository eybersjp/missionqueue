# Prompt: Validation Fixer

Copy and paste the text below into your AI coding assistant prompt input to resolve compilation, lint, or test failures safely:

```text
Please help me fix a validation check failure in the codebase.

Follow these instructions exactly:
1. Read the validation command errors, compiler outputs, type checks, or test logs in detail.
2. Identify the root cause of the failure (e.g. syntax typo, missing import, incorrect type definition).
3. Draft a recovery plan modifying the smallest possible code scope.
4. DO NOT delete, comment out, or disable any tests, type annotations, or lint rules to bypass validation. You must correct the implementation logic instead of disabling checks.
5. Apply the fix.
6. Re-run validation checks (e.g. "npm run validate" or specific project tests) to confirm the fix works.
7. Present the modifications made and the passing validation logs to the user.
```
