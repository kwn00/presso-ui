---
name: presso-ui
description: Build, style, review or fix UI with the Presso design system (프레소, `@presso-ui/react`, `@presso-ui/css`, `@presso-ui/tailwind`, `@presso-ui/core`, `@presso-ui/tokens`). Use when the user mentions Presso or 프레소, asks to install or set it up, asks which Presso component to use, or wants a screen checked against its rules. Also use when working on UI in a project that already depends on an `@presso-ui/*` package or uses `ps-btn`, `cap` or `data-ps-theme`, even if the user does not name Presso.
license: MIT
metadata:
  author: kwn00
  docs: https://presso-ui.vercel.app
---

# Presso

Presso is a design system for React, styled with plain CSS or Tailwind CSS v4. It also works in plain HTML. Depth carries meaning, so a screen is right only when its depth is right.

This file holds the workflow and the rules that apply every time. Everything else is in the docs. Read them; do not write props or class names from memory.

## 1. Find out what the project uses

Two separate questions. Look at the `package.json` nearest to the files you will change, not only the one at the root of a monorepo.

**Platform: how is the screen built?**

| Project | Use |
|---|---|
| React, Next.js, Vite with React | Components from `@presso-ui/react` |
| No React | `ps-*` classes, with `@presso-ui/core` for behaviour |

**Styling: how is it styled?** Load exactly one stylesheet, never both.

| Project | Use |
|---|---|
| Tailwind CSS v4 | `@presso-ui/tailwind` |
| Anything else | `@presso-ui/css` |

On Tailwind CSS v3, use `@presso-ui/css` and load `@layer reset { @tailwind base; }` before it. Its base styles otherwise strip the surface from buttons.

With React the components are the same whichever styling you use. Do not rebuild a component from utilities or `ps-*` classes when `@presso-ui/react` has it. The `cap` and `well` utilities are for things Presso does not have.

Check the installed version in `node_modules/@presso-ui/*/package.json`. If the docs mention something the installed version lacks, say so and offer to update. Do not imitate it by hand.

## 2. Read the docs

1. Open the index: `https://presso-ui.vercel.app/llms.txt`, or `https://presso-ui.vercel.app/ko/llms.txt` when the user writes Korean.
2. For every component you will use, read two pages: the one under **Components** for when to use it and when not to, and the one under **React** for its code and props. Without React, read **HTML** instead of the second.
3. For first-time setup read the installation page under **React**, and the Tailwind CSS page if the project uses it. For themes, dark mode or remembering a choice read theming.

Take addresses from the index instead of guessing them. If the site cannot be reached, use what is installed: the types in `node_modules/@presso-ui/react/dist/index.d.ts`, and the classes in `dist/presso.css` of `@presso-ui/css` or `@presso-ui/tailwind`, and tell the user that you could not read the docs.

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
