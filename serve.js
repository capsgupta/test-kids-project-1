// Serves the static app locally: `npm start`, then open http://localhost:3000
// (On GitHub Pages no server is needed: the files in public/ are the whole app.)
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
express()
  .use(express.static(path.join(here, "public")))
  .listen(PORT, () => console.log(`Math Discovery running at http://localhost:${PORT}`));
