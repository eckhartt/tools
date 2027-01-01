/** @type {import('oxlint').OxlintConfig} */
export default {
  plugins: ["typescript", "unicorn", "oxc", "import", "promise"],
  categories: {
    correctness: "error",
    suspicious: "error",
    perf: "error",
  },
  rules: {
    "import/no-cycle": "error",
    "typescript/consistent-type-imports": "error",
    "typescript/no-explicit-any": "error",
    "typescript/no-non-null-assertion": "error",
    // Awaiting in a loop is often deliberate, to keep an order or a limit.
    "no-await-in-loop": "off",
  },
};
