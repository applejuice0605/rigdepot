# Skills over MCP

`rgd mcp skills` is a local stdio server for the Rigdepot catalog, native skill installation and patch export. It uses the same configured source and device identity as `rgd sync`. Each teammate runs their own copy of `rgd`, with native skill installation handled by the selected adapter.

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

Use a new Agent session after installing. Pi's `PI_CODING_AGENT_DIR` and DeepSeek Harness's `DSH_HOME` move their respective directories. The preview shows the effective path.

## Submit a local skill as a draft

Sign in with `rgd login`, then choose the one unmanaged skill directory this MCP configuration may submit. Use the resource code as the directory name and include `SKILL.md`. Rigdepot generates personal, optional metadata when the directory has no `meta.yaml`. Review scope explicitly when you supply metadata.

```sh
rgd mcp skills --draft-source "/absolute/path/to/skill-code"
```

In Antumi, configure a stdio MCP entry for the desired Agent. Set the command to your `rgd` executable and the arguments to `["mcp", "skills", "--draft-source", "/absolute/path/to/skill-code"]`. If your device signed in with `--home`, put `["--home", "/absolute/path/to/rgd-data"]` before `mcp`.

Call `rgd_skill_draft_preview` with an empty object. Review the destination, scope, file list and findings before approving the upload. Call `rgd_skill_draft_submit` with the approved `plan_id`. It uses your device identity, checks that the preview still matches, and returns the review URL for the new draft. The server reserves unused resource codes atomically. Owners or maintainers with the relevant permissions review the draft and publish in the console.

## Send edits to a published skill

For skills hosted as uploads in Rigdepot, start the MCP server with `rgd mcp skills --allow-draft-update`. Use the same command in any stdio MCP client, including Codex, Claude Code, Pi, DeepSeek Harness and Antumi. Select the adapter that installed the edited copy. The device identity needs permission to edit the skill.

1. Call `rgd_skill_update_preview` with `code` and `tool`. Review the published base version, server, scope and added, changed or removed files.
2. After approval, call `rgd_skill_update_submit` with the same `code`, `tool` and `plan_id`. Review the resulting draft in the console before publishing.

Rigdepot preserves published metadata and checks the installed version and the current resource ETag in the same transaction as the draft write. A new release or an intervening draft change invalidates the preview. If a draft is already open, review it in the console before submitting another update. Preserve and reconcile local edits against the current release if your installation is behind. Git-managed skills use the patch workflow below. The CLI and server both need update support.

## Export changes

Call `rgd_skill_export_patch` with the skill code and the adapter that installed it. Rigdepot compares the managed copy with the installed baseline and writes a private Git patch and `base.json` under `<RGD_HOME>/skill-patches/`. If an older installation has no saved baseline, its source must still reproduce the installed digest. Runtime caches and Rigdepot's own metadata are omitted.

Review the patch before sharing it. From a clean checkout of the editable source, validate it against the intended skill directory. For generated layouts, reconcile rewritten paths and names against the editable source before staging.

```sh
git apply --check -p2 --directory="$SKILL_SOURCE_PATH" "$PATCH_FILE"
git apply -p2 --directory="$SKILL_SOURCE_PATH" "$PATCH_FILE"
```

Run your resource checks and use your team's normal review and release process. The MCP export ends at the local patch and its baseline metadata.

## Adopt a Git source for an uploaded skill

The administrator performing adoption must also be allowed to edit the skill. Choose the bound repository and confirm its contributor visibility before adding a personal skill to Git.

1. Commit the exact published bundle under `skills/<code>/` relative to the source's configured directory. Include its published metadata and executable flags. Keep local changes for a follow-up change. Once the baseline reaches the import branch, record its full commit ID.
2. Open the published upload in the resource editor. With no pending draft, choose **Adopt a Git source**, select the repository, and enter the reviewed commit. The server compares the fetched commit and the complete published bundle before binding the source. The existing version, ID, owner, visibility, and history stay in place. The adoption commit is recorded in the audit entry.
3. Submit subsequent edits to the bound Git repository. The bound source imports changes as drafts. Review and publish each update in Rigdepot; then Agent installations can sync to the new version.

Administrators can use `POST /api/v1/resources/{code}/adopt-source` with the resource `If-Match` and a body containing `source_id`, `source_etag`, and the full `commit`. Before adoption, a regular pull reports a same-code conflict and keeps the uploaded version available.
