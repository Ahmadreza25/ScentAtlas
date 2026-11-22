<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Git and GitHub workflow

Every task in this repository follows this sequence. Do not skip step 1, and never commit directly to `main`.

1. **Issue first.** Before writing code, create an issue in `Ahmadreza25/ScentAtlas`.
   - Persian title with a priority and area tag, e.g. `[P2][دسترس‌پذیری] ...`.
   - English body with `Context`, `Evidence`, `Suggested fix` and `Acceptance criteria`.
   - Labels: one of `p1-critical` / `p2-high` / `p3-medium`, plus area labels.
   - Milestone: `v1.0 Launch Readiness` or `Post-launch Improvements`.
2. **Branch** from the latest `origin/main`, named `<issue-number>-<english-kebab-slug>`:
   - `32-fix-note-hero-mobile`
   - `45-refresh-perfume-card`
3. **Commit** with Conventional Commits and the issue number at the end of the subject:
   - `fix(notes): keep hero image height on mobile (#32)`
   - `feat(search): normalize Persian text (#48)`
   - Every commit that implements the issue ends with `(#<issue-number>)`.
4. **Push and open a pull request** that links the issue (`Closes #32`).
   - Merge only when CI is green.
   - Use rebase merge so every commit and its `(#N)` suffix is preserved.
   - Delete the branch after merge.
5. **Report** the issue number, branch name and commits in the final answer.
