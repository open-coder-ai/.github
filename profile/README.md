<picture><source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.svg"><img src="assets/banner-light.svg" alt="Open-coder-ai: work safely with AI coding agents. Guardrails, plain-English changes, and proof of work." width="100%"></picture>

<table>
<tr>
<td width="50%"><a href="https://github.com/open-coder-ai/chock"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/chock-dark.svg"><img src="assets/chock-light.svg" alt="chock: Refuses known risky code while your coding agent writes it." width="100%"></picture></a></td>
<td width="50%"><a href="https://github.com/open-coder-ai/code-manifest"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/code-manifest-dark.svg"><img src="assets/code-manifest-light.svg" alt="Code manifest: Explains code changes in plain English: what each part did before and does now." width="100%"></picture></a></td>
</tr>
<tr>
<td width="50%"><a href="https://github.com/open-coder-ai/session-verdict"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/session-verdict-dark.svg"><img src="assets/session-verdict-light.svg" alt="session-verdict: Checks whether your coding agent really did what it said." width="100%"></picture></a></td>
<td width="50%"><a href="https://github.com/open-coder-ai/engineering-loop"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/engineering-loop-dark.svg"><img src="assets/engineering-loop-light.svg" alt="engineering-loop: Takes an idea to one reviewed pull request, step by step." width="100%"></picture></a></td>
</tr>
<tr>
<td width="50%"><a href="https://github.com/open-coder-ai/agentseam"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/agentseam-dark.svg"><img src="assets/agentseam-light.svg" alt="agentseam: Installs one guard into many coding agents, and says what each can enforce." width="100%"></picture></a></td>
<td width="50%"><a href="https://github.com/open-coder-ai/context-report"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/context-report-dark.svg"><img src="assets/context-report-light.svg" alt="context-report: Finds what is broken in an agent plugin and tells you the fix." width="100%"></picture></a></td>
</tr>
</table>

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/flow-dark.svg"><img src="assets/flow-light.svg" alt="Write with chock, explain with Code manifest, then verify with session-verdict." width="100%"></picture>

Open-source tools for working safely with AI coding agents. Chock compiles each policy into the strongest control an agent supports. Each check is a script, with no model and no upload.

The [catalog](https://github.com/open-coder-ai/chock-catalog) holds policies. [agentseam](https://github.com/open-coder-ai/agentseam) carries guards into agents. [context-report](https://github.com/open-coder-ai/context-report) checks whether plugins work.

## Tools for reviewing agent work

**[Code manifest](https://github.com/open-coder-ai/code-manifest)** explains changes in any text file, with code citations. It describes what each part did before and does now.

Python gets function-level checks: citations must stay inside the named function. Other text files use the names in Git's hunk headers.

It does not judge quality, safety or correctness, or promise to catch every change. It has been run end to end in Claude Code, Codex, Cursor and Devin.

**[session-verdict](https://github.com/open-coder-ai/session-verdict)** is a Claude Code plugin for the end of a session. It matches claims in the final report to the runs that back them. It judges from the session's own record by default, and re-runs checks only with `--rerun` (since 0.2.72).

It answers **Done**, **Partly done**, **Not done** or **Can't tell**, and lists what it could not see. Only the final report is judged.

**[engineering-loop](https://github.com/open-coder-ai/engineering-loop)** takes an idea to one governed pull request. Answer the intake questions and approve the plan once. It builds, checks and verifies each item; a person merges.

Linux and Windows via WSL are supported. It is pre-release: macOS is untested, and native Windows is not supported yet.

## Tools for guard and plugin authors

**[agentseam](https://github.com/open-coder-ai/agentseam)** is a Python library and command-line tool. Write a guard once, and `agentseam install` adds it to the hooks of each agent it supports. When an agent cannot enforce something, it says so instead of installing a hook that does nothing.

A guard at the agent is best-effort in most agents: if the hook crashes, the action goes through. Pair it with a check at commit or in CI.

**[context-report](https://github.com/open-coder-ai/context-report)** finds what is broken in a plugin and tells you the fix. A plugin can install without an error and still do nothing: a script is not executable, an event name is misspelled, or a hook written for one agent never fires in another.

`context-report check` works for Claude Code, Codex, Copilot and Cursor plugins, on your machine and in CI (since 0.2.0). By default it reads files and runs nothing.

It can tell you a hook can start. It cannot tell you the agent called it, and it is not tested on Windows.

## Application security for the code your agents write

Coding agents ask before running shell commands, but do not check the code they write. Chock refuses known risky code while the agent writes it.

This includes SQL injection, unsafe Java deserialization, wildcard IAM grants, unpinned components, hidden Unicode, unapproved dependencies and secrets. Shell, git and key protection is included too.

| What gets refused | Policy |
|---|---|
| Wildcard `Action`/`Resource`, `AdministratorAccess` in IAM | [`block-wildcard-iam`](https://github.com/open-coder-ai/chock-catalog/tree/main/agentic-security/block-wildcard-iam) |
| Agent components at `@latest` or `:latest` | [`block-unpinned-agent-components`](https://github.com/open-coder-ai/chock-catalog/tree/main/agentic-security/block-unpinned-agent-components) |
| `eval`/`exec`, shell-mode subprocess, unsafe deserialization | [`block-unsafe-code-execution`](https://github.com/open-coder-ai/chock-catalog/tree/main/agentic-security/block-unsafe-code-execution) |
| GitHub Actions not pinned to a commit | [`pin-github-actions`](https://github.com/open-coder-ai/chock-catalog/tree/main/base/pin-github-actions) |
| Bidi and tag Unicode characters (Trojan Source) | [`block-invisible-unicode`](https://github.com/open-coder-ai/chock-catalog/tree/main/base/block-invisible-unicode) |
| Dependencies off your allowlist | [`verify-dependency-exists`](https://github.com/open-coder-ai/chock-catalog/tree/main/base/verify-dependency-exists) |
| Secrets in a change, and secret files by path | [`scan-secrets`](https://github.com/open-coder-ai/chock-catalog/tree/main/base/scan-secrets) |
| Java and Kotlin vulnerability classes | [`java-security`](https://github.com/open-coder-ai/chock-catalog/tree/main/base/java-security) |

Chock does not replace code review, your SAST suite or a penetration test. It refuses known classes while the agent writes, so they are fixed before review.

## Install

chock 1.4.0 is on PyPI (Python 3.11 or newer):

```bash
pipx install chock==1.4.0
```

### Two ways to adopt it

**1. In your repository (for teams).** Run `chock init .`. Add each policy with `chock add <id> --skip-compile`, then run `chock sync --repo . --ci`.

Commit the result. Fresh clones arm themselves from committed files.

A person runs `chock sync` to change them. Gates run at commit and in CI. Templates: [chock-quickstart](https://github.com/open-coder-ai/chock-quickstart) and [chock-example](https://github.com/open-coder-ai/chock-example).

**2. In your coding agent, as one plugin.** Pick policies in the [chock.sh builder](https://chock.sh/coding/builder/). Run `chock install --selection <code> --apply`.

Claude Code, GitHub Copilot, Codex, Cursor, Devin, goose, Grok and Antigravity have been tested live. OpenHands, Kimi Code and Factory Droid are untested by chock. This route is best-effort and fails open.

Selections can include your own policies; install shows their code and asks first.

Without chock, use a per-policy marketplace instead: [Claude Code](https://github.com/open-coder-ai/chock-claude-plugins), [Copilot](https://github.com/open-coder-ai/chock-copilot-plugins), [Cursor](https://github.com/open-coder-ai/chock-cursor-plugins), [Codex](https://github.com/open-coder-ai/chock-codex-plugins) or [Devin](https://github.com/open-coder-ai/chock-devin-plugins). Never use both routes.

## How it works

- **No model, no tokens.** Checks are scripts and cost no tokens. Refusals add a short reason to the agent's context.
- **Fix problems early.** The agent fixes known risks during its turn, before review or CI.
- **Code stays in the agent's environment.** Chock adds no upload destination. Your agent still sends context to its model provider. Installation fetches policies once; checks make no network calls.
- **Three places to check.** Checks run in the agent, at commit through git hooks, and in CI. In-agent checks are best-effort and fail open.

## What it stops

Numbers are from `registry.yaml` in [chock-catalog](https://github.com/open-coder-ai/chock-catalog) at `38fb487`.

| Measure | Value |
|---|---|
| Policies | 71: 35 enforced at commit, 11 in the agent (best-effort), 25 advisory |
| Claude Code labels | 38 block, 4 ask, 5 warn, 24 advisory |
| Eval cases | 4,602, of which 4,420 run automatically |
| OWASP Top 10 for Agentic Applications | all 10 risks have a mapped policy, every mapping labelled partial. 7 have a slice refused at commit (ASI01–05, 07, 09). ASI10 is refused in the agent (best-effort) and asks a person at commit. ASI06 warns only. ASI08 is advisory only. None is fully covered |

No agent reaches "enforced" today. Advisory means rule text the agent reads. Only hooks or gates that exit non-zero count as controls.

The OWASP row comes from each manifest's `compliance.owasp_asi` notes. See [docs/coverage.md](https://github.com/open-coder-ai/chock-catalog/blob/main/docs/coverage.md) for the full table.

Cross-agent numbers are in agentseam's matrix. At `pre_tool`, 16 agents are `best-effort`, Cursor is `enforceable`, 10 are `none`, and 0 are `enforced`.

## Guardrails, not guarantees

`commit` means a git hook or CI gate that exits non-zero. `in-agent` means a pre-tool hook: best-effort, and it fails open. `advisory` means rule text the agent reads.

No agent reaches `enforced` today. OWASP mappings are partial.

Chock does not stop every attack. It closes common, known entry points before they ship.

## FAQ for people and agents

**Does it use an LLM?** No. Every check is a deterministic script; a check costs no tokens.

**Does my code leave my machine?** Chock adds no new place your code goes. Your agent still sends context to its own model provider.

**Which agents does it work with?** Twenty agents get a git hook, CI gate and `AGENTS.md` rule. Of these, 15 also get a native hook.

As one plugin, eight are tested and three untested. agentseam's matrix covers 27 agents and shows what each can enforce.

**Repository or one plugin?** Use the repository route for teams: it enforces at commit and in CI. The one-plugin route is best-effort and fails open.

**What does it cost?** Free and open source (Apache-2.0).

**Does it replace SAST or code review?** No. It refuses known classes while the agent writes, so they are fixed before review.

**Which OWASP items does it cover?** All ten Agentic Applications risks have a mapped policy; every mapping is partial. See the table above and [docs/coverage.md](https://github.com/open-coder-ai/chock-catalog/blob/main/docs/coverage.md).

## For tools and agents

- [`registry.yaml`](https://github.com/open-coder-ai/chock-catalog/blob/main/registry.yaml): every policy, its tier and eval counts.
- [Policy manifests](https://github.com/open-coder-ai/chock-catalog/tree/main/base) (and [`agentic-security/`](https://github.com/open-coder-ai/chock-catalog/tree/main/agentic-security)): `compliance` mappings per policy.
- [`docs/coverage.md`](https://github.com/open-coder-ai/chock-catalog/blob/main/docs/coverage.md): OWASP coverage in full.
- Plugin catalogs: `.claude-plugin/marketplace.json` in [chock-claude-plugins](https://github.com/open-coder-ai/chock-claude-plugins/blob/main/.claude-plugin/marketplace.json), and the matching file in each other plugin repository.
- chock.sh [`/llms.txt`](https://chock.sh/llms.txt) and [`/api/index.json`](https://chock.sh/api/index.json).

## Part of open-coder-ai

| Repository | What it is |
|---|---|
| [chock](https://github.com/open-coder-ai/chock) | Compiles policies into git hooks, CI gates or agent pre-tool hooks. |
| [chock-catalog](https://github.com/open-coder-ai/chock-catalog) | The policies, each labelled with what it actually enforces and with its eval counts. |
| [agentseam](https://github.com/open-coder-ai/agentseam) | One API for agent hooks, instructions, plugins and config. Includes a matrix of what each agent can enforce. |
| [context-report](https://github.com/open-coder-ai/context-report) | Finds what is broken in a plugin, skill or instruction file, with the fix. Also an open report format others can verify. |
| [chock-threat-intel](https://github.com/open-coder-ai/chock-threat-intel) | Weekly threats, reviewed by people and scored against the catalog. Unofficial: verify at the source. |
| [chock-quickstart](https://github.com/open-coder-ai/chock-quickstart) | Template repository: exactly what `chock init` leaves behind. |
| [chock-example](https://github.com/open-coder-ai/chock-example) | Template repository: a working adoption with one policy per layer (hook, rule, skill). |
| [chock-claude-plugins](https://github.com/open-coder-ai/chock-claude-plugins) | Catalog policies as Claude Code plugins. |
| [chock-copilot-plugins](https://github.com/open-coder-ai/chock-copilot-plugins) | Catalog policies as GitHub Copilot and VS Code plugins. |
| [chock-cursor-plugins](https://github.com/open-coder-ai/chock-cursor-plugins) | Catalog policies as Cursor plugins. |
| [chock-codex-plugins](https://github.com/open-coder-ai/chock-codex-plugins) | Catalog policies as Codex plugins. |
| [chock-devin-plugins](https://github.com/open-coder-ai/chock-devin-plugins) | Catalog policies as Devin plugins; Devin documents plugin hooks as best-effort and fail-open. |
| [chock.sh](https://chock.sh) | Site and plugin builder. |

## Contributing

Most contributions need no code. Add an eval case for a bypass, or report a wrong policy.

Check an agentseam row live, or add an adapter for a new agent. Pick a `policy wanted` threat-ledger entry or a `good first issue`.

The core repositories require DCO-signed commits (`git commit -s`). These are chock, chock-catalog, agentseam, context-report and chock-threat-intel. Each repository's `SECURITY.md` explains private vulnerability reports.

Apache-2.0.
