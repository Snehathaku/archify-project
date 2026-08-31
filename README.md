# archify-project

Interactive architecture diagram project built using Archify-style primitives.

## Features
- Explore a built-in sample architecture from the dropdown.
- Generate diagrams from editable JSON architecture definitions.
- Visualize systems in an interactive SVG (click nodes to inspect connected flows).

## Run locally
This project is static and can be opened directly in a browser, or served locally:

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173`.

## Test
```bash
npm test
```