# Skills (`skills/` & `workers/<name>/skills/`)

**Skills** package repeatable procedures, domain knowledge, and checklists that workers load on demand when a task matches a skill's description. The Open Factory Spec uses the open [Agent Skills (`SKILL.md`)](https://github.com/agentskills/agentskills) format.

- **Factory-wide path:** `skills/<skill-name>/SKILL.md`
- **Worker-scoped path:** `workers/<worker-name>/skills/<skill-name>/SKILL.md`
- **Reference file schema:** [`schemas/skill-reference.schema.json`](../schemas/skill-reference.schema.json)
- **Specification:** [`SPEC.md` §2 & §4 (Skills Precedence)](../SPEC.md#skills-precedence)

---

## Example

```markdown
---
name: crash-investigation
description: Investigate production crash alerts and stack traces to identify the owning code path and root cause before proposing a fix.
---

# Crash Investigation

Establish what is true from evidence before recommending a code change:

1. Inspect the alert payload, stack trace, and recent commits touching the failing frames.
2. Locate the exact repository and module responsible for the crash.
3. Distinguish confirmed root causes from hypotheses.
4. Report the root cause, blast radius, confidence level, and recommended next stage.
```

---

## Overview

- **Shared vs. role-specific:** Skills under `skills/` are available to every worker in the factory; skills under `workers/<name>/skills/` are visible only to that worker, keeping specialized playbooks out of other workers' context.
- **Precedence:** The first skill with a given name wins: worker-local directories, worker references, Factory-local directories, then Factory-wide references. Within each reference scope, files are processed in lexicographic filename order, regardless of source type.

## Skill reference files

Put a `.yaml` or `.yml` reference file directly in `skills/` for all workers or in `workers/<worker-name>/skills/` for one worker. Warp also recognizes the legacy path `agents/<worker-name>/skills/`. The reference filename is a label, not the skill's name. YAML files inside skill directories remain supporting files, not references.

### Customer Git references

For example, `skills/team.yaml` can select named skills, paths relative to the source repository root, or globs:

```yaml
source: github.com:acme/shared-skills@v1.4.0
include:
  - code-review
  - skills/release-notes/SKILL.md
  - "frontend/*"
exclude:
  - "frontend/legacy-*"
```

`source` accepts `[<host>:]<owner>/<repo>[@<ref>]`. Use `github.com`, `gitlab.com`, or `dev.azure.com` as the host. The equivalent mapping takes `owner`, `repo`, optional `codeForge` (`GITHUB`, `GITLAB`, or `AZURE_DEVOPS`), and optional `ref`. In Warp, omit the host or `codeForge` only when the Factory uses exactly one code forge. A Git `ref` can be a branch, tag, or full commit SHA. Omitting `ref` uses the default branch. `include` must list at least one entry; `exclude` is optional. File and directory paths must be relative to the repository root and must not contain `..` segments.

### Warp-hosted references

`source.warp` is a Warp extension, not a portable source type. For example, put this in `workers/reviewer/skills/review.yaml`:

```yaml
source:
  warp: warp/code-review@^2
```

Use `warp/<name>@<selector>` with an exact SemVer (`@2.1.0`), a SemVer range (`@^2`), or explicit `@latest`. Do not omit the selector. A hosted reference selects one skill and does not accept `include`, `exclude`, `owner`, `repo`, `codeForge`, or Git `ref`.

Use the same selector wherever you repeat a hosted skill name in one Factory projection, including across worker scopes. A referenced skill does not automatically import other skills. The schema checks individual files; the runtime checks selector consistency across the Factory and resolves catalog releases.

## Validate the schema

Run the skill-reference fixtures from the repository root with Node.js 20+:

```sh
npm install --no-save --no-package-lock ajv@8
node --test tests/skill-reference.test.cjs
```

## Further reading

For more detail on how skills are discovered, scoped, and shared within Warp Factories, see [Factory Skills](https://docs.warp.dev/factories/factory-skills/) in the Warp documentation.
