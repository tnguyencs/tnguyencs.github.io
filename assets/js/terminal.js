(() => {
  "use strict";

  const HOME = "/Users/guest";
  const THEMES = [
    ["default", "macOS dark, midnight hills", "#14123a"],
    ["cappuccino", "espresso, crema and foam", "#3a2418"],
    ["hacker", "green phosphor on black", "#010805"],
    ["space", "deep space and a ringed planet", "#050a1e"],
  ];
  const MESSAGE_COOLDOWN_MS = 60 * 1000;

  const $ = (sel) => document.querySelector(sel);
  const root = document.documentElement;
  const win = $("#window");
  const screen = $("#screen");
  const output = $("#output");
  const form = $("#prompt-form");
  const promptLabel = $("#prompt-label");
  const input = $("#cmd");
  const mirror = $("#mirror");
  const dims = $("#dims");
  const dock = $("#dock-terminal");
  const desktop = $("#desktop");

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = matchMedia("(pointer: fine)");
  const narrow = matchMedia("(max-width: 720px)");
  const sleep = (ms) => new Promise((r) => setTimeout(r, reducedMotion.matches ? 0 : ms));

  let config = null;
  const history = [];
  let historyIndex = 0;
  let draft = "";
  let busy = false;
  let state = "open"; // open | minimized | closed
  let flow = null; // the message composer, while it's running

  /* ---------- DOM helpers ---------- */

  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (k === "class") el.className = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, "");
      else if (v != null && v !== false) el.setAttribute(k, v);
    }
    for (const kid of kids.flat()) {
      if (kid == null || kid === false) continue;
      el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return el;
  }
  const span = (cls, text) => h("span", { class: cls }, text);
  const line = (...kids) => h("div", { class: "line" }, ...kids);
  const gap = () => h("div", { class: "gap", "aria-hidden": "true" });
  const cmdLink = (name, label = name) =>
    h("button", { type: "button", class: "cmd", "data-cmd": name }, label);
  const flowLink = (action) => h("button", { type: "button", class: "cmd", "data-flow": action }, action);
  const firstName = () => config.name.split(" ")[0];

  function print(...nodes) {
    output.append(...nodes);
    scrollToEnd();
  }
  function scrollToEnd() {
    screen.scrollTop = screen.scrollHeight;
  }
  function shellPrompt() {
    return [span("p-user", `guest@${config?.host ?? "localhost"}`), " ", span("p-path", "~"), " ", span("p-sym", "%")];
  }
  function promptEcho(text) {
    return line(...shellPrompt(), " ", text);
  }
  function setPrompt(nodes, srText = " type a command") {
    promptLabel.replaceChildren(...nodes, span("sr-only", srText));
  }

  /* ---------- Themes ---------- */

  const currentTheme = () => root.dataset.theme || "default";

  function applyTheme(name) {
    const swap = () => {
      root.dataset.theme = name;
      const meta = document.querySelector('meta[name="theme-color"]');
      const t = THEMES.find(([n]) => n === name);
      if (meta && t) meta.content = t[2];
    };
    if (document.startViewTransition && !reducedMotion.matches) document.startViewTransition(swap);
    else swap();
    try {
      localStorage.setItem("theme", name);
    } catch {
      /* private mode: the theme just won't persist */
    }
  }

  /* ---------- Commands ---------- */

  const MAIN = [
    ["about", "who I am and what I work with"],
    ["contact", "how to reach me"],
    ["message", "send me a message from here"],
    ["theme", "change the look"],
    ["help", "show this list"],
    ["clear", "clear the screen"],
  ];

  const FILES = { "about.txt": "about", "contact.txt": "contact" };

  function rows(items, cmdFor) {
    return h(
      "div",
      { class: "cmd-rows" },
      items.map(([name, desc, mark]) =>
        h(
          "button",
          { type: "button", class: "cmd-row", "data-cmd": cmdFor(name) },
          span("name", name),
          span("desc", desc),
          mark ? span("mark", mark) : null
        )
      )
    );
  }

  function monogram(bitmap) {
    const SVGNS = "http://www.w3.org/2000/svg";
    const art = document.createElementNS(SVGNS, "svg");
    const cols = Math.max(...bitmap.map((r) => r.length));
    art.setAttribute("viewBox", `0 0 ${cols} ${bitmap.length}`);
    art.style.aspectRatio = `${cols} / ${bitmap.length}`;
    art.setAttribute("class", "fetch-art");
    art.setAttribute("aria-hidden", "true");
    bitmap.forEach((rowBits, y) =>
      [...rowBits].forEach((bit, x) => {
        if (bit !== "#") return;
        const r = document.createElementNS(SVGNS, "rect");
        r.setAttribute("x", x + 0.06);
        r.setAttribute("y", y + 0.06);
        r.setAttribute("width", 0.88);
        r.setAttribute("height", 0.88);
        r.setAttribute("rx", 0.08);
        art.append(r);
      })
    );
    return art;
  }

  const commands = {
    help() {
      print(
        line(span("b", config.name), span("c-dim", ` · ${config.role}`)),
        line(span("c-dim", "Type a command, or click one.")),
        gap(),
        rows(MAIN, (n) => n),
        gap(),
        line(span("c-dim", "tab completes · ↑ ↓ history · ctrl+l clears")),
        gap()
      );
    },

    about() {
      const fields = config.about || [];
      const pad = Math.max(10, ...fields.map((f) => f.label.length + 1));
      const swatches = ["--red", "--orange", "--yellow", "--green", "--teal", "--blue", "--purple", "--fg"];
      const handle = `${config.user}@${config.host}`;
      print(
        h(
          "div",
          { class: "fetch" },
          config.monogram?.length ? monogram(config.monogram) : null,
          h(
            "div",
            { class: "fetch-info" },
            h("div", { class: "row" }, span("c-green b", config.user), "@", span("c-green b", config.host)),
            h("div", { class: "row fetch-rule", "aria-hidden": "true" }, "─".repeat(handle.length)),
            fields.map((f) => h("div", { class: "row" }, span("key", f.label.padEnd(pad)), f.value)),
            h(
              "div",
              { class: "swatches", "aria-hidden": "true" },
              swatches.map((v) => h("span", { style: `background: var(${v})` }))
            )
          )
        ),
        gap(),
        line(span("c-dim", "next: "), cmdLink("contact")),
        gap()
      );
    },

    contact() {
      const email = config.contact.email;
      const address = h("a", { href: `mailto:${email}` }, email);
      const copy = h("button", { type: "button", class: "copy-btn" }, "Copy");
      copy.addEventListener("click", async (e) => {
        e.stopPropagation();
        let ok = false;
        try {
          await navigator.clipboard.writeText(email);
          ok = true;
        } catch {
          ok = false;
        }
        copy.textContent = ok ? "Copied" : "Press ⌘C";
        copy.classList.toggle("is-done", ok);
        if (!ok) {
          const range = document.createRange();
          range.selectNodeContents(address);
          getSelection().removeAllRanges();
          getSelection().addRange(range);
        }
        setTimeout(() => {
          copy.textContent = "Copy";
          copy.classList.remove("is-done");
        }, 1800);
      });
      print(
        h("div", { class: "contact-row" }, span("key", "email"), address, copy),
        gap(),
        line(span("c-dim", "or write to me right here: "), cmdLink("message")),
        gap()
      );
    },

    message() {
      startMessage();
    },

    theme(args) {
      const want = (args[0] || "").toLowerCase();
      if (!want) {
        const now = currentTheme();
        print(
          line(span("c-dim", "themes")),
          rows(
            THEMES.map(([n, d]) => [n, d, n === now ? "● current" : ""]),
            (n) => `theme ${n}`
          ),
          gap(),
          line(span("c-dim", "usage: theme <name>")),
          gap()
        );
        return;
      }
      if (!THEMES.some(([n]) => n === want)) {
        print(line(`theme: no theme named "${args[0]}"`), line(span("c-dim", "try "), cmdLink("theme")), gap());
        return;
      }
      applyTheme(want);
      print(line(span("c-dim", "theme set to "), span("c-green b", want)), gap());
    },

    clear() {
      output.replaceChildren();
    },

    ls(args) {
      const bad = args.find((a) => !a.startsWith("-") && a !== "~" && a !== "." && a !== HOME);
      if (bad) return print(line(`ls: ${bad}: No such file or directory`));
      print(line(cmdLink("about", "about.txt"), "    ", cmdLink("contact", "contact.txt")));
    },

    cat(args) {
      if (!args.length) return print(line(span("c-dim", "usage: cat about.txt")));
      for (const f of args) {
        if (FILES[f]) commands[FILES[f]]([]);
        else print(line(`cat: ${f}: No such file or directory`));
      }
    },

    open(args) {
      const target = (args[0] || "").replace(/\.txt$/, "");
      if (target === "about" || target === "contact") return commands[target]([]);
      if (!args.length) return print(line(span("c-dim", "usage: open about | contact")));
      print(line(`The file ${HOME}/${args[0]} does not exist.`));
    },

    cd(args) {
      const t = args[0];
      if (!t || t === "~" || t === "." || t === HOME) return;
      print(line(`cd: no such file or directory: ${t}`));
    },

    whoami() {
      print(line("guest"), line(span("c-dim", `you're visiting ${firstName()}'s machine. say hi with `), cmdLink("message")));
    },

    pwd() {
      print(line(HOME));
    },

    date() {
      print(line(new Date().toString().replace(/ \(.+\)$/, "")));
    },

    echo(args) {
      print(line(args.join(" ")));
    },

    history() {
      print(...history.map((c, i) => line(span("c-dim", String(i + 1).padStart(4)), "  ", c)));
    },

    sudo() {
      print(line("guest is not in the sudoers file. This incident will be reported."));
    },

    exit() {
      closeWindow();
    },
  };

  const aliases = {
    neofetch: "about", whois: "about", "about.txt": "about",
    email: "contact", "contact.txt": "contact",
    mail: "message", write: "message", send: "message", msg: "message",
    themes: "theme", "?": "help", man: "help", cls: "clear", logout: "exit", ll: "ls", dir: "ls",
  };

  const firstWords = [...new Set([...MAIN.map(([n]) => n), ...Object.keys(commands)])];
  const argPools = {
    theme: THEMES.map(([n]) => n),
    cat: Object.keys(FILES),
    open: ["about", "contact"],
  };

  /* ---------- Message composer ---------- */

  const formEndpoint = () => (config.contact.form?.endpoint || "").trim();

  function lastSent() {
    try {
      return Number(localStorage.getItem("message-sent-at")) || 0;
    } catch {
      return 0;
    }
  }

  function startMessage() {
    if (Date.now() - lastSent() < MESSAGE_COOLDOWN_MS) {
      print(line("message: you just sent one. give it a minute and try again."), gap());
      return;
    }
    const direct = Boolean(formEndpoint());
    flow = {
      direct,
      data: {},
      i: 0,
      confirming: false,
      // Without a form service, the visitor's own mail app supplies their address.
      steps: direct
        ? [["name", "your name"], ["email", "your email"], ["message", "message"]]
        : [["name", "your name"], ["message", "message"]],
    };
    print(
      line(
        span("b", `New message to ${firstName()}`),
        span("c-dim", " · enter to continue, "),
        flowLink("cancel"),
        span("c-dim", " to stop")
      )
    );
    askStep();
  }

  const stepLabel = () => (flow.confirming ? "send? (y/n)" : flow.steps[flow.i][1] + ":");

  function askStep() {
    setPrompt([span("c-yellow b", stepLabel())], "");
    input.focus({ preventScroll: true }); // the visitor asked to write, so the keyboard may open
    scrollToEnd();
  }

  function echoAnswer(text) {
    print(line(span("c-yellow b", stepLabel()), " ", text));
  }

  function endFlow() {
    flow = null;
    setPrompt(shellPrompt());
    renderMirror(0);
  }

  function cancelFlow(echo) {
    if (!flow) return;
    if (echo != null) echoAnswer(echo);
    print(line(span("c-dim", "message cancelled")), gap());
    endFlow();
  }

  function answerStep(raw) {
    const [key, label] = flow.steps[flow.i];
    const value = raw.trim();
    echoAnswer(value);

    let problem = "";
    if (!value) problem = `${label} can't be empty`;
    else if (key === "name" && value.length > 100) problem = "that name is too long (100 characters max)";
    else if (key === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) problem = "that doesn't look like an email address";
    else if (key === "message" && value.length > 2000) problem = "keep it under 2000 characters";
    if (problem) {
      print(line(span("c-red", problem)));
      askStep();
      return;
    }

    flow.data[key] = value;
    flow.i++;
    if (flow.i < flow.steps.length) return askStep();

    flow.confirming = true;
    print(line(span("c-dim", "ready: "), flowLink("send"), span("c-dim", " or "), flowLink("cancel")));
    askStep();
  }

  async function sendMessage() {
    const { data, direct } = flow;
    const to = config.contact.email;
    const subject = `Portfolio message from ${data.name}`;
    endFlow();

    if (!direct) {
      print(line(span("c-dim", "opening your mail app…")), gap());
      const body = `${data.message}\n\n— ${data.name}`;
      window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      return;
    }

    busy = true;
    screen.classList.add("is-busy");
    const status = line(span("c-dim", "sending"));
    print(status);
    const dots = setInterval(() => status.append(span("c-dim", ".")), 300);
    try {
      const res = await fetch(formEndpoint(), {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          ...(config.contact.form.fields || {}),
          name: data.name,
          email: data.email,
          message: data.message,
          subject,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      status.replaceChildren(span("c-green b", "sent."), ` ${firstName()} will reply to ${data.email}.`);
      try {
        localStorage.setItem("message-sent-at", String(Date.now()));
      } catch {
        /* ignore */
      }
    } catch {
      status.replaceChildren(span("c-red", "couldn't send that right now."));
      const href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(data.message)}`;
      print(line(span("c-dim", "email me directly at "), h("a", { class: "c-blue", href }, to), span("c-dim", " (your message is already in it)")));
    } finally {
      clearInterval(dots);
    }
    print(gap());
    screen.classList.remove("is-busy");
    busy = false;
    focusInput();
  }

  function answerConfirm(raw) {
    const a = raw.trim().toLowerCase();
    echoAnswer(raw.trim());
    if (["y", "yes", "send"].includes(a)) return sendMessage();
    if (["n", "no", "cancel"].includes(a)) return cancelFlow();
    print(line(span("c-dim", "type y to send or n to cancel")));
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-flow]");
    if (!b || !flow || busy) return;
    e.preventDefault();
    if (b.dataset.flow === "cancel") cancelFlow("cancel");
    else if (b.dataset.flow === "send" && flow.confirming) {
      echoAnswer("y");
      sendMessage();
    }
  });

  /* ---------- Running commands ---------- */

  function setRoute(name) {
    const want = name === "about" || name === "contact" ? `#${name}` : "";
    if (location.hash !== want) {
      window.history.replaceState(null, "", want || location.pathname + location.search);
    }
  }

  function execute(raw) {
    const text = raw.trim();
    print(promptEcho(raw));
    if (!text) return;

    history.push(text);
    historyIndex = history.length;

    const [word, ...args] = text.split(/\s+/);
    const name = aliases[word.toLowerCase()] || word.toLowerCase();
    const fn = commands[name];
    if (!fn) {
      print(line(`zsh: command not found: ${word}`), line(span("c-dim", "try "), cmdLink("help")), gap());
      return;
    }
    fn(args);
    if (["about", "contact", "help", "clear"].includes(name)) setRoute(name);
  }

  function handleSubmit(raw) {
    if (!flow) return execute(raw);
    if (flow.confirming) return answerConfirm(raw);
    if (raw.trim().toLowerCase() === "cancel") return cancelFlow("cancel");
    answerStep(raw);
  }

  async function typeAndRun(text) {
    if (busy || !config) return;
    if (state !== "open") await restoreWindow();
    if (flow) cancelFlow("^C");
    busy = true;
    screen.classList.add("is-busy");
    input.value = "";
    for (const ch of text) {
      input.value += ch;
      renderMirror(input.value.length);
      await sleep(30 + Math.random() * 26);
    }
    await sleep(90);
    input.value = "";
    renderMirror(0);
    screen.classList.remove("is-busy");
    busy = false;
    execute(text);
    if (!flow) focusInput();
  }

  /* ---------- Input + block cursor ---------- */

  function renderMirror(pos = input.selectionStart ?? input.value.length) {
    const v = input.value;
    const before = v.slice(0, pos);
    const at = v.slice(pos, pos + 1) || " ";
    const after = v.slice(pos + 1);
    mirror.replaceChildren(before, h("span", { class: "cursor" }, at), after);
  }

  function focusInput() {
    if (!finePointer.matches) return; // don't pop the on-screen keyboard uninvited
    input.focus({ preventScroll: true });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (busy || !config) return;
    const v = input.value;
    input.value = "";
    renderMirror(0);
    handleSubmit(v);
  });

  input.addEventListener("input", () => renderMirror());
  for (const ev of ["keyup", "click", "select"]) input.addEventListener(ev, () => renderMirror());
  document.addEventListener("selectionchange", () => {
    if (document.activeElement === input) renderMirror();
  });

  input.addEventListener("keydown", (e) => {
    if (busy) {
      e.preventDefault();
      return;
    }
    const ctrl = (k) => e.ctrlKey && e.key.toLowerCase() === k;
    if (flow) {
      if (e.key === "Escape" || (ctrl("c") && input.selectionStart === input.selectionEnd)) {
        e.preventDefault();
        const typed = input.value;
        input.value = "";
        cancelFlow(typed + "^C");
      }
      return; // no history or completion while writing a message
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (historyIndex === history.length) draft = input.value;
      if (historyIndex > 0) historyIndex--;
      input.value = history[historyIndex] ?? draft;
      renderMirror(input.value.length);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex < history.length) historyIndex++;
      input.value = historyIndex === history.length ? draft : history[historyIndex];
      renderMirror(input.value.length);
    } else if (e.key === "Tab" && !e.shiftKey && input.value.trim()) {
      // Only complete when there's something to complete; an empty prompt lets Tab move focus.
      e.preventDefault();
      complete();
    } else if (ctrl("l")) {
      e.preventDefault();
      commands.clear();
      setRoute("clear");
    } else if (ctrl("c") && input.selectionStart === input.selectionEnd) {
      e.preventDefault();
      print(promptEcho(input.value + "^C"));
      input.value = "";
      renderMirror(0);
    } else if (ctrl("u")) {
      e.preventDefault();
      input.value = "";
      renderMirror(0);
    }
  });

  function complete() {
    const v = input.value;
    const parts = v.split(/\s+/);
    const word = parts[parts.length - 1].toLowerCase();
    let pool;
    if (parts.length === 1) pool = firstWords;
    else {
      const cmd = aliases[parts[0].toLowerCase()] || parts[0].toLowerCase();
      pool = argPools[cmd] || [];
    }
    const matches = pool.filter((n) => n.startsWith(word)).sort();
    if (matches.length === 1) {
      parts[parts.length - 1] = matches[0];
      input.value = parts.join(" ") + " ";
    } else if (matches.length > 1) {
      let prefix = matches[0];
      for (const m of matches) while (!m.startsWith(prefix)) prefix = prefix.slice(0, -1);
      if (prefix.length > word.length) {
        parts[parts.length - 1] = prefix;
        input.value = parts.join(" ");
      } else {
        print(promptEcho(v), line(matches.join("   ")));
      }
    }
    renderMirror(input.value.length);
  }

  input.addEventListener("focus", () => {
    screen.classList.add("has-focus");
    win.classList.add("is-focused");
  });
  input.addEventListener("blur", () => screen.classList.remove("has-focus"));

  // Click anywhere on the screen to focus the prompt (but leave text selection alone).
  screen.addEventListener("click", (e) => {
    if (e.target.closest("button, a")) return;
    if (getSelection().toString()) return;
    input.focus({ preventScroll: true });
  });

  // Any [data-cmd] (help rows, menu bar, inline links) runs its command.
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cmd]");
    if (!btn) return;
    e.preventDefault();
    typeAndRun(btn.dataset.cmd);
  });

  // Window focus, like macOS: clicking the desktop deactivates the window.
  win.addEventListener("pointerdown", () => win.classList.add("is-focused"));
  desktop.addEventListener("pointerdown", (e) => {
    if (e.target === desktop) {
      win.classList.remove("is-focused");
      input.blur();
    }
  });

  /* ---------- Window size readout ---------- */

  const probe = h("span", { "aria-hidden": "true", style: "position:absolute;visibility:hidden;white-space:pre" }, "0".repeat(20));
  screen.append(probe);
  function updateDims() {
    const cw = probe.getBoundingClientRect().width / 20 || 8;
    const cs = getComputedStyle(screen);
    const lh = parseFloat(cs.lineHeight) || 21;
    const w = screen.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const hgt = screen.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    dims.textContent = `${Math.max(1, Math.floor(w / cw))}×${Math.max(1, Math.floor(hgt / lh))}`;
  }
  new ResizeObserver(updateDims).observe(screen);

  /* ---------- Window controls ---------- */

  function waitForTransition(el, ms) {
    return new Promise((resolve) => {
      if (reducedMotion.matches) return resolve();
      let done = false;
      const finish = () => {
        if (!done) {
          done = true;
          resolve();
        }
      };
      el.addEventListener("transitionend", finish, { once: true });
      el.addEventListener("animationend", finish, { once: true });
      setTimeout(finish, ms);
    });
  }

  async function closeWindow() {
    if (state === "closed") return;
    state = "closed";
    if (flow) endFlow();
    win.classList.add("is-closing");
    await waitForTransition(win, 260);
    win.hidden = true;
    win.classList.remove("is-closing", "is-zoomed", "is-placed", "is-minimized");
    win.style.left = win.style.top = "";
    $("#btn-zoom").setAttribute("aria-pressed", "false");
    dock.classList.remove("is-running");
    output.replaceChildren();
    setRoute("clear");
    dock.focus({ preventScroll: true });
  }

  async function minimizeWindow() {
    if (state !== "open") return;
    state = "minimized";
    const w = win.getBoundingClientRect();
    const d = dock.getBoundingClientRect();
    win.style.setProperty("--min-x", `${d.left + d.width / 2 - (w.left + w.width / 2)}px`);
    win.style.setProperty("--min-y", `${d.top + d.height / 2 - (w.top + w.height / 2)}px`);
    win.classList.add("is-minimized");
    input.blur();
    await waitForTransition(win, 560);
    win.setAttribute("aria-hidden", "true");
    win.inert = true;
  }

  async function restoreWindow() {
    if (state === "minimized") {
      win.inert = false;
      win.removeAttribute("aria-hidden");
      win.classList.remove("is-minimized");
      state = "open";
      await waitForTransition(win, 560);
    } else if (state === "closed") {
      dock.classList.add("is-bounce", "is-running");
      setTimeout(() => dock.classList.remove("is-bounce"), 720);
      await sleep(260);
      win.hidden = false;
      win.style.animation = "none";
      void win.offsetWidth; // restart the open animation
      win.style.animation = "";
      state = "open";
      await boot({ fresh: true });
    }
    win.classList.add("is-focused");
    focusInput();
  }

  function toggleZoom() {
    if (state !== "open") return;
    const on = win.classList.toggle("is-zoomed");
    $("#btn-zoom").setAttribute("aria-pressed", String(on));
    $("#btn-zoom").setAttribute("aria-label", on ? "Restore terminal size" : "Zoom terminal");
  }

  $("#btn-close").addEventListener("click", closeWindow);
  $("#btn-min").addEventListener("click", minimizeWindow);
  $("#btn-zoom").addEventListener("click", toggleZoom);
  $("#titlebar").addEventListener("dblclick", (e) => {
    if (!e.target.closest(".lights")) toggleZoom();
  });
  dock.addEventListener("click", () => {
    if (state === "open") {
      win.classList.add("is-focused");
      focusInput();
    } else {
      restoreWindow();
    }
  });

  /* ---------- Dragging by the title bar ---------- */

  const titlebar = $("#titlebar");
  titlebar.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.target.closest(".lights") || narrow.matches || win.classList.contains("is-zoomed")) return;
    const area = desktop.getBoundingClientRect();
    const rect = win.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const baseLeft = rect.left - area.left;
    const baseTop = rect.top - area.top;
    let moved = false;

    const onMove = (ev) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!moved && Math.hypot(dx, dy) < 3) return;
      if (!moved) {
        moved = true;
        win.classList.add("is-dragging", "is-placed");
      }
      // Keep the title bar reachable: can't go above the menu bar or fully off-screen.
      const left = Math.min(Math.max(baseLeft + dx, -rect.width + 120), area.width - 120);
      const top = Math.min(Math.max(baseTop + dy, 0), area.height - 40);
      win.style.left = `${left}px`;
      win.style.top = `${top}px`;
    };
    const onUp = () => {
      win.classList.remove("is-dragging");
      titlebar.removeEventListener("pointermove", onMove);
      titlebar.removeEventListener("pointerup", onUp);
      titlebar.removeEventListener("pointercancel", onUp);
    };
    titlebar.setPointerCapture(e.pointerId);
    titlebar.addEventListener("pointermove", onMove);
    titlebar.addEventListener("pointerup", onUp);
    titlebar.addEventListener("pointercancel", onUp);
  });

  /* ---------- Menu bar clock ---------- */

  const clock = $("#clock");
  function tick() {
    const now = new Date();
    const date = now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }).replace(",", "");
    const time = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    clock.dateTime = now.toISOString();
    clock.replaceChildren(h("span", { class: "clock-date" }, date + "  "), time);
  }
  tick();
  setInterval(tick, 15000);

  /* ---------- Boot ---------- */

  function lastLogin() {
    const d = new Date(Date.now() - 1000 * 60 * 47);
    const s = d.toString().split(" ");
    return `Last login: ${s[0]} ${s[1]} ${s[2]} ${s[4]} on ttys000`;
  }

  async function loadConfig() {
    const res = await fetch("config.json", { cache: "no-cache" });
    if (!res.ok) throw new Error(`config.json returned ${res.status}`);
    const c = await res.json();
    c.contact = c.contact || {};
    return c;
  }

  async function boot({ fresh = false } = {}) {
    const route = location.hash.slice(1); // read before help clears the hash
    busy = true;
    screen.classList.add("is-busy");
    output.replaceChildren(line(span("c-dim", lastLogin())));
    renderMirror(0);
    if (!config) {
      try {
        config = await loadConfig();
      } catch (err) {
        print(line(span("c-red", "couldn't load config.json")), line(span("c-dim", String(err.message || err))));
        screen.classList.remove("is-busy");
        return;
      }
    }
    setPrompt(shellPrompt());
    await sleep(fresh ? 380 : 480);
    busy = false;
    screen.classList.remove("is-busy");
    await typeAndRun("help");
    if (route === "about" || route === "contact") await typeAndRun(route);
  }

  window.addEventListener("hashchange", () => {
    const route = location.hash.slice(1);
    if (route === "about" || route === "contact") typeAndRun(route);
  });

  win.classList.add("is-focused");
  renderMirror(0);
  boot();
})();
