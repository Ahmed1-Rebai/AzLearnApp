// Expo's flat config, plus the project's rules: no physical left/right styles (RTL), no unused code.
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

const physical = [
  "marginLeft",
  "marginRight",
  "paddingLeft",
  "paddingRight",
  "left",
  "right",
  "borderLeftWidth",
  "borderRightWidth",
];

module.exports = defineConfig([
  expoConfig,
  {
    ignores: [
      "dist/*",
      ".expo/*",
      ".cache/*",
      "coverage/*",
      "src/api/schema.d.ts",
      "scripts/stub-api/*",
    ],
  },
  {
    files: ["**/*.ts", "**/*.tsx"],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...physical.map((name) => ({
          selector: `Property[key.name='${name}']`,
          message: `Use the logical ${name.replace(/Left|left/, "Start").replace(/Right|right/, "End")} style so the layout mirrors in Arabic.`,
        })),
      ],
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "lucide-react-native",
              message: "Import icons from @/components/icons, one file per icon.",
            },
          ],
        },
      ],
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },
]);
