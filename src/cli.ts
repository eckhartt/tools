#!/usr/bin/env bun
import { version } from "../package.json";

const HELP = `ci-stack ${version}

Usage: ci-stack [--help | --version]

Options:
  -h, --help     Show this help
  -v, --version  Show the version`;

const [command = "--help"] = process.argv.slice(2);

switch (command) {
  case "-h":
  case "--help":
    console.log(HELP);
    break;
  case "-v":
  case "--version":
    console.log(version);
    break;
  default:
    console.error(`ci-stack: unknown command "${command}"\n\n${HELP}`);
    process.exitCode = 2;
}
