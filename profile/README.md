<div align="center">

<p><img src="https://raw.githubusercontent.com/open-coder-ai/chock/main/docs/assets/readme/cover-org.png" alt="The open-coder-ai mark, a gold chevron and diamond, on a dusk-blue background." width="100%"></p>

</div>

Open-source tools for working safely with AI coding agents: guardrails while they write, a plain-English account of what a change does, a check on whether the agent's work was really done, and a governed path from idea to one pull request.

[chock](https://github.com/open-coder-ai/chock) · [policy catalog](https://github.com/open-coder-ai/chock-catalog) · [agentseam](https://github.com/open-coder-ai/agentseam) · [context-report](https://github.com/open-coder-ai/context-report) · [threat intel](https://github.com/open-coder-ai/chock-threat-intel) · [session-verdict](https://github.com/open-coder-ai/session-verdict) · [Code manifest](https://github.com/open-coder-ai/code-manifest) · [engineering-loop](https://github.com/open-coder-ai/engineering-loop) · [chock.sh](https://chock.sh)

Chock is the guardrails engine: it compiles a policy once into the strongest control each coding agent supports, and every check is a deterministic script with no model and no upload. The [catalog](https://github.com/open-coder-ai/chock-catalog) holds the policies, [agentseam](https://github.com/open-coder-ai/agentseam) is the layer that carries those guards into coding agents, [context-report](https://github.com/open-coder-ai/context-report) records whether agent artifacts actually work, and the tools below help review what an agent changed and whether its work was really done.

## Tools for reviewing agent work

**[Code manifest](https://github.com/open-coder-ai/code-manifest)** is a coding-agent plugin that aims to explain, in plain English and with citations to the code, what a change does for each changed Python function and each changed region in other text files. For Python files it matches changed lines to functions and checks citations stay inside the named function; for other text files it groups changed lines by the name Git prints in the hunk header. It gives no verdict on whether a change is good, safe or correct, does not claim to catch every change, and only Claude Code has been run end to end.

**[session-verdict](https://github.com/open-coder-ai/session-verdict)** is a Claude Code plugin you run at the end of an agent session. It reads the session's own record, matches each claim in the agent's final report to the run that backs it, judges from the session's own record by default and re-runs checks only with --rerun, and answers **Done**, **Partly done**, **Not done** or **Can't tell**, listing what it could not see; only the agent's final report is judged.

**[engineering-loop](https://github.com/open-coder-ai/engineering-loop)** is a coding-agent plugin for going from an idea to one governed pull request: after you answer the intake questions and approve the plan once, it builds, checks and verifies each item, and a person merges. Linux and Windows via WSL are supported; it is pre-release, with macOS untested and native Windows not supported yet.

## Application security for the code your agents write

Coding agents already ask before they run a shell command. What they do not check is the code they write. Chock refuses the known classes of that: SQL injection and unsafe deserialization in Java, a wildcard IAM grant, an MCP server pulled at `@latest`, an unpinned GitHub Action, Trojan Source bidi and tag characters, a dependency that is not on your allowlist, a secret written into a file. Shell, git and key protection is included too, but it is not the point.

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

**1. In your repository (for teams).** Run `chock init .`, then `chock add <id> --skip-compile` for each policy, then `chock sync --repo . --ci`. Commit the result. A fresh clone arms itself from what is committed; a person runs `chock sync` to change it. The commit gates are enforced at commit and in CI. Templates: [chock-quickstart](https://github.com/open-coder-ai/chock-quickstart) and [chock-example](https://github.com/open-coder-ai/chock-example).

**2. In your coding agent, as one plugin.** Pick policies in the [chock.sh builder](https://chock.sh/coding/builder/) and run `chock install --selection <code> --apply`. It builds one plugin for Claude Code, GitHub Copilot, Codex, Cursor, Devin, goose, Grok or Antigravity, tested live; it can also build plugins for OpenHands, Kimi Code or Factory Droid, untested by chock. Best-effort, and it fails open. A selection can add your own policies: install shows their code and asks first. Without chock, add a per-policy marketplace instead — [Claude Code](https://github.com/open-coder-ai/chock-claude-plugins), [Copilot](https://github.com/open-coder-ai/chock-copilot-plugins), [Cursor](https://github.com/open-coder-ai/chock-cursor-plugins), [Codex](https://github.com/open-coder-ai/chock-codex-plugins) or [Devin](https://github.com/open-coder-ai/chock-devin-plugins) — never both.

## How it works

- **No model, no tokens.** Each check is a deterministic script. A check costs no tokens; a refusal adds one short reason to the agent's context.
- **Shift left.** The known classes are fixed in the agent's turn, by the same agent, before a human or CI sees them.
- **Code stays in the agent's environment.** Chock adds no new place your code goes: no upload to a scanning service. Your agent still sends context to its own model provider; Chock adds no additional destination. Installing fetches policies once; enforcement makes no network calls.
- **Three places a check can run:** in the agent (best-effort, fails open), at commit (git hooks) and in CI.

## What it stops

Numbers are from `registry.yaml` in [chock-catalog](https://github.com/open-coder-ai/chock-catalog) at `38fb487`.

| Measure | Value |
|---|---|
| Policies | 71: 35 enforced at commit, 11 in the agent (best-effort), 25 advisory |
| Claude Code labels | 38 block, 4 ask, 5 warn, 24 advisory |
| Eval cases | 4,602, of which 4,420 run automatically |
| OWASP Top 10 for Agentic Applications | all 10 risks have a mapped policy, every mapping labelled partial; 7 have a slice refused at commit (ASI01–05, 07, 09), ASI10 is refused in the agent (best-effort) and asks a person at commit, ASI06 warns only, ASI08 is advisory only, none is fully covered |

No agent reaches "enforced" today. Advisory means rule text the agent reads; only a hook or gate that exits non-zero is a control. The OWASP row is derived from each manifest's `compliance.owasp_asi` notes; the full table is in [docs/coverage.md](https://github.com/open-coder-ai/chock-catalog/blob/main/docs/coverage.md). Cross-agent numbers live in agentseam's matrix: at `pre_tool`, 16 agents are `best-effort`, Cursor is `enforceable`, 10 are `none`, and 0 are `enforced`.

## Guardrails, not guarantees

Tiers: `commit` is a git hook or CI gate that exits non-zero. `in-agent` is the agent's pre-tool hook: best-effort, and it fails open. `advisory` is rule text the agent reads. No agent reaches `enforced` today. OWASP mappings are partial. Chock does not stop every attack: it closes common, known entry points before they ship.

## FAQ for people and agents

**Does it use an LLM?** No. Every check is a deterministic script; a check costs no tokens.

**Does my code leave my machine?** Chock adds no new place your code goes. Your agent still sends context to its own model provider.

**Which agents does it work with?** Twenty agents get a git hook, a CI gate and an `AGENTS.md` rule, and 15 also get a native hook. As one plugin, eight are tested and three untested. agentseam's matrix covers 27 agents and says per agent what each can enforce.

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
| [chock](https://github.com/open-coder-ai/chock) | The engine: author a policy once and compile it into git hooks, a CI gate or the agent's own pre-tool hook. |
| [chock-catalog](https://github.com/open-coder-ai/chock-catalog) | The policies, each labelled with what it actually enforces and with its eval counts. |
| [agentseam](https://github.com/open-coder-ai/agentseam) | One handler API over every coding agent's hooks, instruction files, plugins and config, with a matrix of what each agent can enforce. |
| [context-report](https://github.com/open-coder-ai/context-report) | An open, signed report format for whether an agent context artifact (plugin, hook, skill, `AGENTS.md`, MCP server) actually works. |
| [chock-threat-intel](https://github.com/open-coder-ai/chock-threat-intel) | A weekly, human-reviewed ledger of agentic-AI threats, each scored against the catalog. Unofficial compilation: verify at the source. |
| [chock-quickstart](https://github.com/open-coder-ai/chock-quickstart) | Template repository: exactly what `chock init` leaves behind. |
| [chock-example](https://github.com/open-coder-ai/chock-example) | Template repository: a working adoption with one policy per layer (hook, rule, skill). |
| [chock-claude-plugins](https://github.com/open-coder-ai/chock-claude-plugins) | Catalog policies as Claude Code plugins. |
| [chock-copilot-plugins](https://github.com/open-coder-ai/chock-copilot-plugins) | Catalog policies as GitHub Copilot and VS Code plugins. |
| [chock-cursor-plugins](https://github.com/open-coder-ai/chock-cursor-plugins) | Catalog policies as Cursor plugins. |
| [chock-codex-plugins](https://github.com/open-coder-ai/chock-codex-plugins) | Catalog policies as Codex plugins. |
| [chock-devin-plugins](https://github.com/open-coder-ai/chock-devin-plugins) | Catalog policies as Devin plugins; Devin documents plugin hooks as best-effort and fail-open. |
| [chock.sh](https://chock.sh) | Site and plugin builder. |

## Contributing

Most contributions need no code: an eval case for a bypass, a "this policy is wrong" issue, a live-run check of an agent row in agentseam, an adapter for a new agent, a policy for a `policy wanted` entry in the threat ledger, or a `good first issue`. The core repositories (chock, chock-catalog, agentseam, context-report, chock-threat-intel) take DCO-signed commits (`git commit -s`); each repository's `SECURITY.md` says how to report a vulnerability privately.

Apache-2.0.
