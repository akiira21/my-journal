import { defineConfig } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  ...nextVitals,
  {
    files: ["components/layout/navbar.tsx", "components/posts/table-of-contents.tsx"],
    rules: {
      "react-hooks/set-state-in-effect": "off",
    },
  },
]);
