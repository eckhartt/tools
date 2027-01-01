import { afterAll, beforeAll, expect, test } from "bun:test";
import { mkdir, mkdtemp, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..");

// A repository that has the package installed and extends each base configuration.
let consumer: string;

const FILES = {
  "package.json": JSON.stringify({ name: "consumer", type: "module", main: "index.ts" }),
  "oxlint.config.ts": `import base from "@eckhartt/tools/oxlint";
export default { extends: [base], rules: { "no-alert": "error", "no-debugger": "off" } };`,
  "oxfmt.config.ts": `import base from "@eckhartt/tools/oxfmt";
export default { ...base, semi: false };`,
  "knip.config.ts": `import base from "@eckhartt/tools/knip";
export default { ...base, ignoreFiles: ["ignored.ts"] };`,
};

beforeAll(async () => {
  consumer = await mkdtemp(join(tmpdir(), "consumer-"));
  await mkdir(join(consumer, "node_modules/@eckhartt"), { recursive: true });
  await symlink(ROOT, join(consumer, "node_modules/@eckhartt/tools"));
  await write(FILES);
});

afterAll(() => rm(consumer, { recursive: true }));

async function write(files: Record<string, string>) {
  await Promise.all(
    Object.entries(files).map(([name, text]) => Bun.write(join(consumer, name), text)),
  );
}

function run(tool: string, ...args: string[]) {
  const { exitCode, stdout, stderr } = Bun.spawnSync(
    [join(ROOT, "node_modules/.bin", tool), ...args],
    { cwd: consumer },
  );
  return { exitCode, output: stdout.toString() + stderr.toString() };
}

test("lint applies the base rules and the consumer's own", async () => {
  await write({ "lint.ts": "export const a: any = 1;\nalert(a);\ndebugger;\n" });

  const { exitCode, output } = run("oxlint", "lint.ts");

  expect(exitCode).toBe(1);
  expect(output).toContain("no-explicit-any");
  expect(output).toContain("no-alert");
  expect(output).not.toContain("no-debugger");
});

test("format applies the base options and the consumer's own", async () => {
  await write({ "format.ts": 'import b from "./b.ts";\nimport a from "node:fs";\n\na(b);\n' });

  expect(run("oxfmt", "--check", "format.ts").exitCode).toBe(1);
  expect(run("oxfmt", "format.ts").exitCode).toBe(0);
  expect(await Bun.file(join(consumer, "format.ts")).text()).toBe(
    'import a from "node:fs"\nimport b from "./b.ts"\n\na(b)\n',
  );
});

test("deadcode applies the base options and the consumer's own", async () => {
  await write({
    "index.ts": 'import { used } from "./lib.ts";\n\nused();\n',
    "lib.ts":
      "export type Used = number;\nexport function used() {\n  const one: Used = 1;\n  return one;\n}\n",
    "ignored.ts": "export {};\n",
    "unused.ts": "export {};\n",
  });

  const { exitCode, output } = run("knip");

  expect(exitCode).toBe(1);
  expect(output).toContain("unused.ts");
  expect(output).not.toContain("ignored.ts");
  expect(output).not.toContain("Used");
});
