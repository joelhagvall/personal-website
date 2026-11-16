# Repository Instructions

- Use `bun` for everything (`bun install`, `bun run <script>`, `bun x <tool>`). Never npm, npx, yarn or pnpm.
- No wide letter-spacing: no `tracking-wide*`, no `tracking-[..em]`, no positive `letter-spacing` in CSS. Uppercase labels and badges included.
- No em or en dashes in site copy. Use a plain hyphen, comma, colon or a new sentence.
- Follow `DESIGN.md` for colors, type, components and motion.
- Read the shared `agent-ready-code` skill before changing code. Run `bun run check` for lint, types and free tests; use `bun run build` and `bun run audit` for rendered changes. Shared clipboard feedback belongs in `hooks/useClipboard.ts`, with concurrency and cleanup regressions in `lib/clipboard-feedback.test.ts`.
- ESLint freezes existing component effects and timers in `scripts/ui-pattern-baseline.json`. Move new ownership into named hooks; lower the allowance when removing an old occurrence. `bun run test:lint` verifies the rule and its failure messages.
- Delivery uses this repository's `master` branch. Commit and push only when Joel asks; this file grants no standing publication authorization.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
