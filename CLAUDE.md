# CLAUDE

## General Guidelines

NEVER commit or push any code even if explicitly told to do so.

ALWAYS have markdown files be all uppercase

## Coding Guidelines

For all color palettes ONLY use the colors from `docs/design/COLOR-PALETTE.md`. Only use colors NOT from the color palette. If it is necessary to do otherwise, ALWAYS ask first. 
For all text use the [League Spartan](https://fonts.google.com/specimen/League+Spartan?preview.script=Latn) with variable weight. Prefer lighter weight and use variables to define a few fixed weights.

## Database

ALWAYS follow the database conventions in `docs/database/CONVENTIONS.md` for all schema, table, column, and query work.

## Figma

The design lives in the Figma file "PWDR Track" (pages: Foundations & Components, Mobile mockups, Desktop mockups).

ALWAYS read and change the Figma file through the local bridge in `figma-util/`, not through the Figma MCP server. The MCP server is on the Starter plan and runs out of calls after a few requests. Follow the instructions in `figma-util/README.md` exactly:

1. Start the server with `node figma-util/server.js` and ask the user to run the "PWDR Figma Bridge" plugin in Figma if `curl http://127.0.0.1:3999/ping` shows it is not polling.
2. Write jobs as Plugin API scripts and run them with `node figma-util/run.js <job.js> 1800`. Build desktop mockups from the shared libraries with `figma-util/assemble.js`.
3. After every visible change, check the returned screenshot and fix problems before moving on.
4. Look frames and screens up by name, not by stored node id.
5. Export mockups with `node figma-util/export-all.js` to `docs/mock/desktop/` and `docs/mock/mobile/` (flat, one PNG per frame, no sub-folders).

`figma-util/` is git-ignored. If it is missing, ask the user before rebuilding it. Use the Figma MCP server only if the user asks for it or the bridge cannot be used.