---
description: "Run the pre-push verification manually — tests, lint, CI status."
phase: test
---
Manual run of the verify-locally-before-pushing directive.

- Run all tests in the repo; lint and type checks if configured.
- Check current CI/Actions status; wait for green if running.
- Confirm no uncommitted changes were accidentally introduced.
- Report status before opening any PR or pushing.
