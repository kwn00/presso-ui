# Reviewing a screen

Read the code, and look at the rendered screen if you can. Report only what you have seen, with `file:line`.

## What to look for, in this order

1. **Broken for someone.** Missing names or labels, keyboard traps, text below 4.5:1, an action that cannot be undone without `onHold`.
2. **Depth that lies.** Raised things that do nothing, flat things that act, inputs that are not sunken.
3. **Too many voices.** More than one `accent`, full-height caps on every table row, several callouts.
4. **Built by hand.** Markup that repeats a Presso component, raw hex values, both stylesheets loaded.
5. **Words.** “OK”, “Are you sure?”, errors that do not say how to fix them.

## How to answer

Start with one sentence: whether it can ship, and the biggest reason why not. Then a list, most serious first:

- **What is wrong**, `file:line`
  What the reader of the screen runs into, then the smallest change that fixes it.

Leave out matters of taste. If nothing is wrong, say so in one line.
