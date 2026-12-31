<img src="assets/banner.svg" alt="open-coder-ai: Work safely with AI coding agents. Guardrails while they write. Plain English on what changed. Evidence for what they say they did. Open source, Apache-2.0, works across agents." width="100%">

<p align="center">
<a href="https://github.com/open-coder-ai/chock"><img src="assets/chock.svg" alt="chock: Refuses known risky code while your coding agent writes it." width="400"></a>
<a href="https://github.com/open-coder-ai/code-manifest"><img src="assets/code-manifest.svg" alt="Code manifest: Explains code changes in plain English: what each part did before and does now." width="400"></a>
<a href="https://github.com/open-coder-ai/session-verdict"><img src="assets/session-verdict.svg" alt="session-verdict: Checks whether your coding agent really did what it said." width="400"></a>
<a href="https://github.com/open-coder-ai/agentseam"><img src="assets/agentseam.svg" alt="agentseam: Installs one guard into many coding agents, and says what each can enforce." width="400"></a>
<a href="https://github.com/open-coder-ai/context-report"><img src="assets/context-report.svg" alt="context-report: Finds what is broken in an agent plugin and tells you the fix." width="400"></a>
<a href="https://github.com/open-coder-ai/agent-localhost"><img src="assets/agent-localhost.svg" alt="agent-localhost: Your coding agent tests your app in its session, against simulations." width="400"></a>
</p>

<img src="assets/flow.svg" alt="Write with chock, explain with Code manifest, then verify with session-verdict." width="100%">

Open-source tools for working safely with AI coding agents. Chock compiles each policy into the strongest control an agent supports. Each check is a script, with no model and no upload.

The [catalog](https://github.com/open-coder-ai/chock-catalog) holds policies. [agentseam](https://github.com/open-coder-ai/agentseam) carries guards into agents. [context-report](https://github.com/open-coder-ai/context-report) checks whether plugins work.

## Tools for reviewing agent work

**[Code manifest](https://github.com/open-coder-ai/code-manifest)** explains changes to Python functions and changed regions in other text files, with code citations. It describes what each part did before and does now.

Python gets function-level checks: citations must stay inside the named function. In other text files a region is named by a definition line, or else by its line numbers.

It does not judge quality, safety or correctness, or promise to catch every change. It has been run end to end in Claude Code, Codex, Cursor, Devin and GitHub Copilot.

**[session-verdict](https://github.com/open-coder-ai/session-verdict)** is a Claude Code plugin for the end of a session. It matches claims in the final report to the runs that back them. It judges from the session's own record by default, and re-runs checks only with `--rerun` (since 0.2.72).

It answers **Done**, **Partly done**, **Not done** or **Can't tell**, and lists what it could not see. Only the final report is judged.

## Tests that your agent can run itself

**[agent-localhost](https://github.com/open-coder-ai/agent-localhost)** gives a coding agent an environment to test in. An app needs other systems, such as a database, a login server or backend services, and many companies don't let an agent connect to the real ones. So the agent only writes the code, and a developer has to test it.

With agent-localhost, the agent does that in its own session: it starts simulations of those systems on your computer and runs your app's tests against them. No containers, and no file of your app or tests changes. You decide the test data and the tools before anything runs.

It can run resilience tests too (chaos testing): what does your app do when a web service, a database (since 0.4.0) or Kafka fails, is slow or loses an answer? You decide what gets disturbed. The report says whether anything was lost or done twice.

It is an instruction to the agent, not a lock, so keep real logins out of its reach. So far it has run only on small practice apps.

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

## chock as a plugin for your agent

No chock on your machine? Install one policy as one plugin. You need Python 3.11 or later, git and bash.

| Agent | Install | Repository |
|---|---|---|
| Claude Code | Two commands | [Claude plugins](https://github.com/open-coder-ai/chock-claude-plugins) |
| GitHub Copilot (CLI, VS Code) | Add a marketplace | [Copilot plugins](https://github.com/open-coder-ai/chock-copilot-plugins) |
| Cursor | Import or copy | [Cursor plugins](https://github.com/open-coder-ai/chock-cursor-plugins) |
| Codex | Edit the config | [Codex plugins](https://github.com/open-coder-ai/chock-codex-plugins) |
| Devin | One command | [Devin plugins](https://github.com/open-coder-ai/chock-devin-plugins) |

The examples install `block-destructive-commands`. `PLUGINS.md` in each repository lists the other names. It also says if a plugin enforces or only advises in that agent. Read its line: some only ask or warn.

**Claude Code.** Type these in Claude Code, one at a time:

```text
/plugin marketplace add open-coder-ai/chock-claude-plugins
```

```text
/plugin install block-destructive-commands@chock
```

**GitHub Copilot.** Add this repository as a plugin marketplace in VS Code or GitHub Copilot:

```text
open-coder-ai/chock-copilot-plugins
```

Then install `block-destructive-commands` by name.

**Cursor.** For a team: Dashboard → Plugins → Add Marketplace → Import from Repo. Use this address:

```text
https://github.com/open-coder-ai/chock-cursor-plugins
```

For one machine: copy the folder `cursor/block-destructive-commands/` to `~/.cursor/plugins/local/block-destructive-commands/`, then reload Cursor.

**Codex.** Add this to `~/.codex/config.toml`:

```toml
[marketplaces.chock-codex]
source_type = "git"
source = "https://github.com/open-coder-ai/chock-codex-plugins.git"
```

Then install `block-destructive-commands` from `chock-codex` in the Plugins UI. **Approve its hook.** Until you do, the plugin is only text the agent reads.

**Devin.** Run:

```text
devin plugins install open-coder-ai/chock-devin-plugins#devin/block-destructive-commands
```

This works in Devin CLI and Devin Desktop, not in Devin's cloud sessions. We have not tried these plugins in Devin ourselves yet.

**What to expect.** Hooks inside an agent are best effort and can fail open: the action can still go through. For a team, use the repository route above. It also checks at commit and in CI. Use one route for a policy, never both.

## How it works

- **No model, no tokens.** Checks are scripts and cost no tokens. Refusals add a short reason to the agent's context.
- **Fix problems early.** The agent fixes known risks during its turn, before review or CI.
- **Code stays in the agent's environment.** Chock adds no upload destination. Your agent still sends context to its model provider. Installation fetches policies once; checks make no network calls.
- **Three places to check.** Checks run in the agent, at commit through git hooks, and in CI. In-agent checks are best-effort and fail open.

## What it stops

Numbers are from `registry.yaml` in [chock-catalog](https://github.com/open-coder-ai/chock-catalog) at `2b16534`.

| Measure | Value |
|---|---|
| Policies | 77: 38 enforced at commit, 15 in the agent (best-effort), 24 advisory |
| Claude Code labels | 42 block, 5 ask, 4 warn, 26 advisory |
| Eval cases | 5,029, of which 4,851 run automatically |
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
| [agent-localhost](https://github.com/open-coder-ai/agent-localhost) | Instructions and two skills, so that a coding agent tests your app in its own session, against simulations: functional tests and resilience tests. |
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
