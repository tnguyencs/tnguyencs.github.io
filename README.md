# tnguyencs.github.io

Thomas Nguyen's portfolio: a macOS-style terminal you explore by typing or clicking commands.

## Run locally

```bash
python3 -m http.server 4173
```

Then open http://localhost:4173.

## Edit content

Everything about me lives in `config.json` (name, role, about lines, email, contact form).

## Contact form

`message` opens the visitor's mail app by default. To send directly, add a Formspree or Web3Forms URL to `contact.form.endpoint` in `config.json` (Web3Forms also needs `"access_key"` under `fields`).

## Themes

`theme` lists them: default, cappuccino, hacker, space.
