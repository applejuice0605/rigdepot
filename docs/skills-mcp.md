# Skills over MCP

`rgd mcp skills` is a local stdio server for the Rigdepot catalog, native skill installation and patch export. It uses the same configured source and device identity as `rgd sync`. Each teammate runs their own copy of `rgd`. Antumi and other hosts can use the same stdio command, with native skill installation handled by the selected adapter.

## Connect

Run `rgd login <server>` once for a team catalog. A Git-only setup can pass `--repo`, `--branch` and `--dir` when starting the server. Enable optional skills with `rgd enable <code>` before installing them.

```sh
codex mcp add rigdepot-skills -- rgd mcp skills
claude mcp add --scope user rigdepot-skills -- rgd mcp skills
pi mcp add rigdepot-skills -- rgd mcp skills
```

Use an absolute path to `rgd` when the client has a different `PATH`. In another MCP host, set the transport to stdio, the command to `rgd` and the arguments to `["mcp", "skills"]`. DeepSeek Harness uses a `@deepseek-ai/dsh-mcp-client` entry in its active profile. [DeepSeek Harness configuration](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/mcp/mcp-client/README.md)

```yaml
- id: rigdepot-skills
  name: "@deepseek-ai/dsh-mcp-client"
  config:
    serverName: rigdepot-skills
    transport: stdio
    command: rgd
    args: [mcp, skills]
```

## Install and update

1. Call `rgd_skills_list` to see the published catalog or the selected Git source.
2. Call `rgd_skill_plan` with `code` and `tool` to preview one installation. The plan includes its action, destination and approval ID.
3. In a host that asks before writes, start the MCP server with `--allow-install` to expose `rgd_skill_apply`. Once the user approves the preview, pass the same `code`, `tool` and `plan_id`. `rgd` checks the plan again before writing. Local edits, untracked paths and a changed source version require a new decision. `rgd sync --plan` and `rgd sync` remain available from the terminal.

| Agent | `tool` | Default skill directory |
| --- | --- | --- |
| Claude Code | `claude-code` | `~/.claude/skills/` |
| Codex | `codex` | `~/.agents/skills/` |
| OpenCode | `opencode` | `~/.config/opencode/skills/` |
| Pi | `pi` | `~/.pi/agent/skills/` |
| DeepSeek Harness | `deepseek-harness` | `~/.dsh/skills/` |

Use a new Agent session after installing. Pi's `PI_CODING_AGENT_DIR` and DeepSeek Harness's `DSH_HOME` move their respective directories. The preview shows the effective path. Antumi's native skill library can continue to import from a Git mirror when that workflow is needed.

## Export changes

Call `rgd_skill_export_patch` with the skill code and the adapter that installed it. Rigdepot compares the managed copy with the installed baseline and writes a private Git patch and `base.json` under `<RGD_HOME>/skill-patches/`. If an older installation has no saved baseline, its source must still reproduce the installed digest. Runtime caches and Rigdepot's own metadata are omitted.

Review the patch before sharing it. From a clean checkout of the editable source, validate it against the intended skill directory. For generated layouts, reconcile rewritten paths and names against the editable source before staging.

```sh
git apply --check -p2 --directory="$SKILL_SOURCE_PATH" "$PATCH_FILE"
git apply -p2 --directory="$SKILL_SOURCE_PATH" "$PATCH_FILE"
```

Run your resource checks and use your existing merge request and release process. The MCP export ends at the local patch and its baseline metadata.
