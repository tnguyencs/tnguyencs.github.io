---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Surface: home (index.html)

- Scope: the whole site, a single page; `about` and `contact` are terminal commands with shareable hashes (#about, #contact).
- Mode: Experience (portfolio; the terminal itself is the work).
- Audience: recruiters and engineers equally (see PRODUCT.md).
- Job: learn who Thomas is and what he works with; get his email.
- Constraints: static files on GitHub Pages; type or click; phones supported; reduced motion respected.

## Direction contract

THESIS: The site is a macOS desktop in dark mode with Terminal open and focused, and the visitor drives it. It refuses the category default of a dev portfolio: a hero with a name, a skills badge grid and project cards.

OWN-WORLD: macOS dark appearance. A night wallpaper drawn as layered indigo hills, a translucent menu bar, a Terminal window with vibrancy (blurred, 88% #1e1e1e), traffic-light buttons, and a small dock. Text in SF Mono through the system stack; window chrome in the system UI face. Colour comes only from macOS system colours used as ANSI roles: green prompt, blue paths and links, yellow keys, purple accents, gray hints.

STORY: The visitor lands on a terminal that has already run `help`, sees three commands, clicks or types `about`, reads a neofetch-style card with role and stack, runs `contact`, and copies the email.

FIRST VIEWPORT: Menu bar across the top (Terminal, about, contact, help, clock). One Terminal window centred at about 860px wide and 70% of the height, title "guest — -zsh" (the visitor is a guest on Thomas's machine). Inside: last-login line, `help` already typed with its output listing commands as clickable rows, and a live prompt with a blinking block caret, focused. Dock at the bottom centre with the Terminal icon running.

FORM: seed: none (pinned) — "dynamic, minimal design closely resembling dark mode macos"; "landing page is a terminal where the help options have already been displayed". Signature interaction: a real shell (tab completion, history, Ctrl+L, Ctrl+C) plus window behaviour (drag by title bar, close and reopen from the dock, minimise into the dock, zoom to full size). Motion grammar: macOS window open and minimise, nothing else animates.

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
