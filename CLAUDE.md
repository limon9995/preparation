# PrepStation — Project Conventions

## Code comments (overrides the default "no comments" habit — applies repo-wide, permanently)

The owner wants this codebase understandable by any future developer who picks it up — including future
Claude sessions. Comment code accordingly for **all work in this repository**, not just an initial pass:

- Every file opens with a 1–3 line comment describing what the module/component is responsible for.
- Every class, controller, service, guard, and exported function gets a short comment above it explaining
  what it does — not just restating its name.
- Non-trivial logic (business rules, calculations, permission checks, anything a newcomer could misread)
  gets an inline comment explaining what it does and, where relevant, why.
- React Native screens/components: comment what part of the app flow the screen represents and what it renders.
- Skip comments on lines that are genuinely self-evident (plain imports, trivial getters).
- Keep comments in sync when the code they describe changes — a stale comment is worse than none.

This is a standing convention: apply it to every new file and every edit going forward, in both `apps/api`
and `apps/mobile`.
