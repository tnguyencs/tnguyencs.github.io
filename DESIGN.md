---
name: Thomas Nguyen portfolio
description: A dark-mode macOS desktop with Terminal open; visitors explore by typing or clicking commands.
colors:
  terminal-ground: "#1c1c1e"
  titlebar-graphite: "#2c2c2e"
  text-primary: "#e8e8ed"
  text-dim: "#98989d"
  prompt-green: "#30d158"
  link-blue: "#409cff"
  key-yellow: "#ffd60a"
  accent-purple: "#c77dff"
  error-red: "#ff6961"
  orange: "#ff9f0a"
  teal: "#64d2ff"
  light-close: "#ff5f57"
  light-minimize: "#febc2e"
  light-zoom: "#28c840"
  night-sky: "#14123a"
typography:
  terminal:
    fontFamily: "ui-monospace, SF Mono, SFMono-Regular, Menlo, Monaco, Cascadia Mono, Consolas, Liberation Mono, monospace"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  terminal-strong:
    fontFamily: "ui-monospace, SF Mono, SFMono-Regular, Menlo, Monaco, Cascadia Mono, Consolas, Liberation Mono, monospace"
    fontSize: "14px"
    fontWeight: 700
    lineHeight: 1.5
  chrome:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.4
  chrome-title:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
  button-label:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 500
rounded:
  hairline: "2px"
  control: "5px"
  window: "11px"
  dock: "20px"
  light: "50%"
spacing:
  menubar-height: "28px"
  titlebar-height: "30px"
  screen-inline: "12px"
  indent: "2ch"
components:
  menubar-item:
    textColor: "{colors.text-primary}"
    typography: "{typography.chrome}"
    rounded: "{rounded.control}"
    padding: "3px 9px"
  help-row:
    textColor: "{colors.prompt-green}"
    typography: "{typography.terminal-strong}"
    rounded: "{rounded.hairline}"
    padding: "0 0 0 2ch"
  command-link:
    textColor: "{colors.prompt-green}"
    typography: "{typography.terminal-strong}"
  copy-button:
    backgroundColor: "rgba(255, 255, 255, 0.1)"
    textColor: "{colors.text-primary}"
    typography: "{typography.button-label}"
    rounded: "{rounded.control}"
    padding: "4px 9px"
  terminal-window:
    backgroundColor: "rgba(28, 28, 30, 0.86)"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.window}"
    width: "min(880px, calc(100vw - 48px))"
    height: "min(600px, calc(100% - 32px))"
  traffic-light:
    rounded: "{rounded.light}"
    size: "12px"
---

# Design System: Thomas Nguyen portfolio

## Overview

**Creative North Star: "Guest on Thomas's Machine"**

The site is not a page dressed as a terminal; it is a small macOS desktop in dark mode, and the visitor sits down at it as `guest`. Everything the visitor sees belongs to that machine: a night wallpaper, a translucent menu bar, one Terminal window, and a dock. The command line is the interface, and the window behaves like a real window: it drags, zooms, minimises into the dock and closes.

Restraint comes from the world itself. The terminal is near-black graphite, text is near-white, and colour appears only as the ANSI roles a shell already uses. Nothing decorates; every coloured thing either is a command, a key, a link or a status.

**Key Characteristics:**
- One window, one prompt, one blinking block cursor.
- Every command name is a real button; typing and clicking reach the same place.
- macOS system colours only, each with a single job.
- Motion only where macOS moves: window open, minimise, dock launch bounce.

## Colors

A graphite terminal on an indigo night, lit only by the shell's own colour roles.

### Primary
- **Prompt Green** (#30d158): the prompt user, every command name and clickable command. Green always means "you can run this".

### Secondary
- **Link Blue** (#409cff): the `~` path in the prompt, real hyperlinks (the email), focus rings and text selection.
- **Key Yellow** (#ffd60a): field labels in `about` and `contact` (Name, Role, email).

### Tertiary
- **Accent Purple** (#c77dff): the TN block monogram in `about`.
- **Swatch row** (Error Red #ff6961, Orange #ff9f0a, Key Yellow, Prompt Green, Teal #64d2ff, Link Blue, Accent Purple, Text Primary): only in the neofetch-style colour strip.

### Neutral
- **Terminal Ground** (#1c1c1e, shown at 86% over a blurred wallpaper): the window body.
- **Titlebar Graphite** (#2c2c2e at 90%): the title bar.
- **Text Primary** (#e8e8ed): command output and typed text.
- **Text Dim** (#98989d): descriptions, hints, the last-login line, inactive window title (#949499).
- **Night Sky** (#14123a, wallpaper from #07081a to #3a2766): the desktop behind everything.

### Named Rules
**The ANSI Role Rule.** A colour appears only in the role a shell would give it; never as decoration on a neutral element.
**The Green Means Runnable Rule.** If it is green and bold, clicking it runs that command.

## Typography

**Terminal Font:** the system monospace (SF Mono on Apple devices, falling back through Menlo, Cascadia Mono and Consolas). It is the real Terminal face, not a "techy" costume.
**Chrome Font:** the system UI face (SF Pro on Apple devices) for menu bar, window title, dock tooltip and the Copy button, exactly as macOS sets its own chrome.

### Hierarchy
- **Terminal** (400, 14px, line-height 1.5; 13px under 720px, 12px under 380px): all output and input.
- **Terminal Strong** (700, same size): prompt user and path, command names, field keys.
- **Chrome** (400, 13px): menu bar items and clock (tabular numerals).
- **Chrome Title** (600, 13px): window title, centred, with live columns×rows.
- **Button Label** (500, 12px): the Copy button.

**The One Size Rule.** The terminal never changes type size for hierarchy; weight and colour carry it, as in a real shell.

## Layout

A fixed desktop: menu bar 28px at the top, dock space 92px at the bottom (78px under 720px), and the window centred between them at up to 880×600px. The window can be dragged (desktop only), zoomed to fill the desktop with a 6px inset, minimised or closed.

Inside the screen: 8px top, 12px sides, 14px bottom padding. Output flows in single line-height steps; a blank line (one line-height) separates a command's output from the next prompt. Help rows use an 11ch name column and indent 2ch; `about` is a two-column grid (monogram, then fields with keys padded to 10 characters) with 4ch between, stacking to one column under 720px.

Breakpoints: 720px (window fills the screen with 8px gutters, smaller dock, no app name in menu bar, 16px input to stop iOS zoom) and 380px (12px type, date hidden from the clock).

## Elevation & Depth

Depth is macOS window depth: a single floating window over a wallpaper, plus translucent bars that blur what is behind them.

**Shadow Vocabulary**
- Window: `0 0 0 0.5px rgba(0,0,0,0.9), inset 0 0 0 0.5px rgba(255,255,255,0.16), 0 24px 70px rgba(0,0,0,0.55), 0 8px 20px rgba(0,0,0,0.3)`.
- Dock: `inset 0 0 0 0.5px rgba(255,255,255,0.22), 0 0 0 0.5px rgba(0,0,0,0.5), 0 10px 30px rgba(0,0,0,0.35)`.
- Dock tooltip: `inset 0 0 0 0.5px rgba(255,255,255,0.16), 0 4px 12px rgba(0,0,0,0.35)`.
- Vibrancy: window `backdrop-filter: saturate(140%) blur(30px)`, menu bar `saturate(160%) blur(24px)`, dock `saturate(170%) blur(26px)`; all turn solid under `prefers-reduced-transparency`.

**The Hairline Rule.** Edges are 0.5px light-inside, dark-outside hairlines, never solid 1px borders.

## Shapes

Window corners 11px; dock 20px; menu items and the Copy button 5px; inline focus highlights 2px; traffic lights are 12px circles with 8px gaps. Nothing else is rounded.

## Components

**Menu bar items.** Plain text buttons that run commands. Hover: 14% white fill; active: blue fill, white text; focus: 2px blue ring.

**Traffic lights.** Red closes, yellow minimises into the dock, green zooms. Glyphs (×, −, diagonal arrows, drawn as SVG) appear when the group is hovered or a light has keyboard focus. Inactive window: lights turn #4a4a4d until hovered.

**Help rows.** Full-width buttons: green bold name in an 11ch column, dim description. Hover: 7% white row fill and description brightens; focus: 16% green fill.

**Command links.** Inline green bold text with a 35% green underline (3px offset); the underline goes solid on hover; focus reverses to green fill with dark text.

**Prompt and block cursor.** `guest@tnguyen ~ %` (green bold, blue bold, plain). A real text input sits under a mirror that draws a block cursor: solid and blinking (1.06s step) when focused, hollow outline when not, steady while a command is being auto-typed.

**About card (signature).** neofetch layout: purple TN block monogram (SVG cells at 88% with 0.08 radius) beside yellow keys and plain values, a dim rule, and the eight-colour swatch strip.

**Copy button.** Small system button beside the email: 10% white fill, hairline inset border; reads "Copied" in green for 1.8s after success, or selects the address and says "Press ⌘C" if the clipboard is blocked.

**Dock.** One Terminal icon (authored SVG) with tooltip on hover, magnify-on-hover (1.14×), a white running dot, and the macOS launch bounce when reopening.

## Do's and Don'ts

### Do:
- **Do** make every command name a real `<button data-cmd>` so typing and clicking stay equivalent.
- **Do** use only the macOS system colours above, each in its ANSI role.
- **Do** keep the terminal at one type size and carry hierarchy with weight and colour.
- **Do** keep motion to window open (460ms), minimise (520ms), close (220ms) and the dock bounce, all on `cubic-bezier(0.16, 1, 0.3, 1)` except close, and drop them under reduced motion.
- **Do** add new sections as new commands listed in `help`, with a shareable `#hash`.

### Don't:
- **Don't** add a hero, badge grid or project cards outside the terminal; new content lives in command output.
- **Don't** use emoji or Unicode symbols as icons; draw them as SVG.
- **Don't** use Apple's logo or other Apple marks; the menu bar uses the authored prompt mark.
- **Don't** add claims (years, metrics, employers) that PRODUCT.md does not list.
