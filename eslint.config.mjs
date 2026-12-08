import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Appli client (Expo) : son propre projet, ses propres règles.
    "appli/**",
    // Version web de l'appli client, générée par appli/scripts/export-web.mjs.
    "public/appli/**",
  ]),
]);

export default eslintConfig;
