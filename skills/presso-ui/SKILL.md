---
name: presso-ui
description: Build, style, review or fix UI with the Presso design system (프레소, `@presso-ui/react`, `@presso-ui/css`, `@presso-ui/tailwind`, `@presso-ui/core`, `@presso-ui/tokens`). Use when the user mentions Presso or 프레소, asks to install or set it up, asks which Presso component to use, or wants a screen checked against its rules. Also use when working on UI in a project that already depends on an `@presso-ui/*` package or uses `ps-btn`, `cap` or `data-ps-theme`, even if the user does not name Presso.
license: MIT
metadata:
  author: kwn00
  docs: https://presso-ui.vercel.app
---

# Presso

Presso is one design system for plain CSS, Tailwind CSS v4 and React. Depth carries meaning, so a screen is right only when its depth is right.

This file holds the workflow and the rules that apply every time. Everything else is in the docs. Read them; do not write props or class names from memory.

## 1. Find out what the project uses

Look at the `package.json` nearest to the files you will change, not only the one at the root of a monorepo.

| Dependency | Write |
|---|---|
| `@presso-ui/react` | Components from `@presso-ui/react` |
| `@presso-ui/tailwind` without React | `cap` and `well` utilities, and `ps-*` classes |
| `@presso-ui/css` without React | `ps-*` classes |
| None yet | Ask only if the stack does not settle it. React project: React package. Otherwise: CSS |

Load exactly one stylesheet: `@presso-ui/tailwind` when the project uses Tailwind v4, otherwise `@presso-ui/css`. Never both.

Check the installed version in `node_modules/@presso-ui/*/package.json`. If the docs mention something the installed version lacks, say so and offer to update. Do not imitate it by hand.

## 2. Read the docs

1. Open the index: `https://presso-ui.vercel.app/llms.txt`, or `https://presso-ui.vercel.app/ko/llms.txt` when the user writes Korean.
2. Follow its links to the page of every component you will use. Each page has examples for React, CSS and Tailwind, when to use it and when not to, accessibility notes, and props taken from the source.
3. For first-time setup read `start`. For themes, dark mode or remembering a choice read `blend` and `color`.

Take addresses from the index instead of guessing them. If the site cannot be reached, use the types in `node_modules/@presso-ui/react/dist/index.d.ts` and the classes in `node_modules/@presso-ui/css/dist/presso.css`, and tell the user that you could not read the docs.

## 3. Apply the rules

1. **Raised means press.** Only things that act are raised. Do not put a shadow or a raised surface on a card, panel or image that cannot be pressed.
2. **Sunken means fill.** Inputs, tracks and empty places are sunken.
3. **Flat means read.** Put text, tables and tags straight on the ground. Separate with space and lines, not boxes.
4. **Danger resists.** What cannot be undone uses `onHold`, not a red button. If it can be undone, do it at once and offer an undo in a toast.
5. **State is height.** Busy, chosen and open things stay down. Do not add a second signal such as an extra spinner or a colour change.

Then:

- One `accent` per screen. Use `tone="low"` for buttons repeated on rows.
- Words start from the left. Only digits and icons are centred.
- Use tokens (`var(--ps-ink)`, `text-ink`), never raw hex values, so that every theme works.
- Buttons say what will happen: “Save and leave”, not “OK”.
- Do not rebuild something Presso already has.

## 4. Check before you finish

- Every icon-only button has an `aria-label`; every field has a label.
- It works from the keyboard and reads well at 360px wide.
- It holds up in `steel` and `roast`, and in `height="high"`, where depth mistakes show most.
- A custom theme returns `[]` from `checkTheme`.
- Run the project's own type check and tests.

For a request to review a screen, read [references/review.md](references/review.md) and answer in that form. Do not change code unless asked.
