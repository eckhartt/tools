# tools

Shared checks for my repositories, so that each one is held to the same standard without writing its
own CI. So far it holds base [oxlint](https://oxc.rs/docs/guide/usage/linter),
[oxfmt](https://oxc.rs/docs/guide/usage/formatter) and [knip](https://knip.dev) configuration, and a
`ci-stack` command that only prints its version and help. Shared hooks, a CI action and a tagged
release are still to come.

## Use

Until the first release, pin a commit:

```sh
bun add --dev github:eckhartt/tools#<commit> oxlint oxfmt knip typescript
```

Extend each configuration from a file at the root of the repository. Settings placed after the base
win.

```ts
// oxlint.config.ts
import base from "@eckhartt/tools/oxlint";
import { defineConfig } from "oxlint";

export default defineConfig({ extends: [base] });
```

```ts
// oxfmt.config.ts
import base from "@eckhartt/tools/oxfmt";
import { defineConfig } from "oxfmt";

export default defineConfig({ ...base });
```

```ts
// knip.config.ts
import base from "@eckhartt/tools/knip";
import type { KnipConfig } from "knip";

export default { ...base } satisfies KnipConfig;
```

oxlint and oxfmt need Node 22.18 or later to read these files.

## Work on this repository

It uses its own configuration in the same way. These are the scripts that CI runs on each pull
request:

```sh
bun run format:check # `bun run format` fixes it
bun run lint
bun run typecheck
bun run deadcode
bun run test:slow-suite
```

CI also scans the pull request's commits for secrets with gitleaks, and its workflows with
actionlint and zizmor. `scripts/install-scanners.sh <folder>` installs the same versions on Linux
x64.
