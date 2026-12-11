# Proposal: portable hook declarations in Open Factory Spec 0.2.0

## Summary

Add optional `hooks` declarations for runtimes that intercept worker actions. Standardize how a Factory points to a hook directory and applies its policy. Leave the files inside that directory to the named hook format. Keep [the prior specification](https://github.com/warpdotdev/open-factory-spec/tree/a2e08ab586c0c962b19a74cec89781c8bd6f88fa) available for existing definitions and tooling.

## Declaration

Allow an ordered array of hook sources at `factory.yaml` → `hooks`, at `factory.yaml` → `workerDefaults.hooks`, and in `worker.md` frontmatter. Do not add a hook override to automations or scorers.

Each source has these fields:

- `format` (required): A non-empty identifier for the format of the hook files. A runtime documents which formats and hook events it supports. For example, `cursor` identifies a directory with a Cursor-format `hooks.json`. The spec does not require runtimes to implement Cursor's file format or event API.
- `path` (required): A non-empty directory path. With `repository`, use a repository-relative path with `/` separators and no `..` segments. Without `repository`, use an absolute path for the runner's OS.
- `repository` (optional): Identify an attached repository by `owner` and `name`, with optional `codeForge` to disambiguate. Resolve it against the Factory manifest. Do not treat a hook reference as permission to attach or access a new repository.
- `allowDeferred` (optional, default `false`): When `true`, requires `repository` and permits the hook directory to load when the repository is first prepared. Until then, those hooks do not run. Otherwise a referenced repository must be prepared before worker execution begins.
- `strict` (optional, default `false`): If a source cannot load, a strict source prevents the run from starting (or fails the run before it can use a deferred checkout without its strict hooks); a non-strict source produces a diagnostic. If a loaded hook errors, times out, or returns an invalid response, deny the action in strict mode; otherwise the error does not itself block the action.
- `onAsk` (optional, default `deny`): If a hook asks for approval but nobody can answer, deny the action. `deny` allows the run to continue; `fail_run` ends the run as failed.

Omitting worker `hooks` inherits `workerDefaults.hooks`; declaring a list replaces that default, and `[]` clears it. Append Factory-level hooks after the effective worker list; worker configuration cannot remove them. Preserve list order. An automation uses the effective hooks of the worker it runs.

## Runtime behavior

- A runtime that cannot enforce the effective hook declarations must report an error before executing the affected run. This includes unsupported hook formats or a worker that cannot run hooks at all. `strict: false` does not permit ignoring unsupported capability.
- Do not let an allow result override a denial. Do not treat successful schema validation as approval to run scripts; runtimes must apply their existing source-trust and execution permissions.
- This contract does not standardize hook events, hook payloads, command execution, or the human approval interface.

## Release and scope

- Use SemVer for public revisions, starting with `0.2.0` (written `v0.2.0` in prose and `"0.2.0"` in YAML). This is a feature release, not a `0.1.1` patch. The 0.1 and 0.2.0 schemas each validate their own version; a strict 0.1 validator does not accept `hooks`.
- Write the field structure in the JSON schemas. Put ordering, inheritance, capability checks, and repository rules in `SPEC.md`. Update the version in the schema and explanatory examples.
- Keep provider-specific pull-request validation, command-based blueprint gates, and migration of the external examples out of this revision.
- The separate Warp alias patch changes only field-name acceptance. It does not make Warp's `v1alpha1` parser accept `schemaVersion: "0.2.0"`.

## Validation

- Meta-validate all schemas with `Draft202012Validator.check_schema` and resolve their references.
- Validate declarations at the three supported locations, including a hook-free Factory and two distinct format identifiers. Reject unknown source keys except `x-*`, missing `format` or `path`, invalid `onAsk`, `allowDeferred: true` without a repository, and declarations on automations or scorers.
- Confirm `schemaVersion: "0.2.0"` passes for a valid new manifest and `"0.1"` is rejected by the new version's schema. Check the previous manifest against its own schema.
