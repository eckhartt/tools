import { expect, test } from "bun:test";
import { join } from "node:path";
import { version } from "../package.json";

const CLI = join(import.meta.dir, "../src/cli.ts");

function runCli(...args: string[]) {
  const { exitCode, stdout, stderr } = Bun.spawnSync([CLI, ...args]);
  return { exitCode, stdout: stdout.toString(), stderr: stderr.toString() };
}

test.each(["--version", "-v"])("%s prints only the version", (flag) => {
  expect(runCli(flag)).toEqual({ exitCode: 0, stdout: `${version}\n`, stderr: "" });
});

test.each([["--help"], ["-h"], []])("help is printed for %p", (...args) => {
  const result = runCli(...args);

  expect(result.exitCode).toBe(0);
  expect(result.stdout).toContain("Usage: ci-stack");
});

test("an unknown command fails and names itself", () => {
  const result = runCli("nonsense");

  expect(result.exitCode).toBe(2);
  expect(result.stdout).toBe("");
  expect(result.stderr).toContain('unknown command "nonsense"');
});
