// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Rigdepot Authors

package main

import (
	"encoding/json"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"

	"github.com/code2rich/rigdepot/internal/brand"
	"github.com/code2rich/rigdepot/internal/cliout"
	"github.com/code2rich/rigdepot/internal/testenv"
)

func TestSkillMCPInstallAndPatch(t *testing.T) {
	w := newWorld(t)
	w.sync(cliout.ExitOK, "--yes-global", "--tool", "fakecode")
	const code = "release-notes"
	w.must(cliout.ExitOK, "enable", "--repo", w.repo, code)
	releaseSkill := releaseDir + "/SKILL.md"
	sourceFile := "skills/" + code + "/SKILL.md"
	original := w.repoRead(sourceFile)
	args := map[string]string{"code": code, "tool": "fakecode"}

	// Without opt-in the host sees only planning, catalog and export tools.
	w.stdin = "{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"tools/list\"}\n"
	r := w.must(cliout.ExitOK, "mcp", "skills", "--repo", w.repo)
	if strings.Contains(r.stdout, "rgd_skill_apply") || !strings.Contains(r.stdout, "rgd_skill_export_patch") {
		t.Fatalf("unexpected tool list: %s", r.stdout)
	}
	list, _ := skillRPCCall(t, w, "rgd_skills_list", map[string]string{})
	data, _ := json.Marshal(list)
	if !strings.Contains(string(data), code) {
		t.Fatalf("the catalog did not list the skill: %s", data)
	}
	plan, issue := skillRPCCall(t, w, "rgd_skill_plan", args)
	if issue != "" || plan["action"] != "create" || w.exists(releaseSkill) {
		t.Fatalf("plan = %v, error = %q", plan, issue)
	}
	args["plan_id"] = plan["plan_id"].(string)
	// A release that moves between preview and apply must not be installed blindly.
	w.repoWrite(sourceFile, original+"\nUpstream edit before approval.\n")
	w.commit()
	if _, issue = skillRPCCall(t, w, "rgd_skill_apply", args); !strings.Contains(issue, "plan changed") || w.exists(releaseSkill) {
		t.Fatalf("stale apply: issue %q", issue)
	}
	delete(args, "plan_id")
	plan, issue = skillRPCCall(t, w, "rgd_skill_plan", args)
	if issue != "" {
		t.Fatal(issue)
	}
	args["plan_id"] = plan["plan_id"].(string)
	applied, issue := skillRPCCall(t, w, "rgd_skill_apply", args)
	if issue != "" || applied["applied"] != true || !w.exists(releaseSkill) || !w.exists(unitSkill) {
		t.Fatalf("apply = %v, error = %q", applied, issue)
	}
	baseline := w.read(releaseSkill)
	if baseline != original+"\nUpstream edit before approval.\n" {
		t.Fatalf("wrong content went to disk: %q", baseline)
	}
	delete(args, "plan_id")
	w.write(releaseSkill, baseline+"My local edit.\n")
	w.write(releaseDir+"/references/local.md", "A new reference.\n")
	w.write(releaseDir+"/scripts/__pycache__/generated.pyc", "runtime cache\n")
	w.write(releaseDir+"/.env", "private environment\n")
	w.repoWrite(sourceFile, baseline+"Later upstream edit.\n")
	w.commit()

	plan, issue = skillRPCCall(t, w, "rgd_skill_plan", args)
	if issue != "" || plan["action"] != "modified" {
		t.Fatalf("drift plan = %v, error = %q", plan, issue)
	}
	args["plan_id"] = plan["plan_id"].(string)
	if _, issue = skillRPCCall(t, w, "rgd_skill_apply", args); !strings.Contains(issue, "modified") {
		t.Fatalf("apply didn't preserve drift: %q", issue)
	}
	delete(args, "plan_id")
	exported, issue := skillRPCCall(t, w, "rgd_skill_export_patch", args)
	if issue != "" || exported["changed"] != true || exported["strip_components"] != float64(2) {
		t.Fatalf("export = %v, error = %q", exported, issue)
	}
	patchFile := exported["patch"].(string)
	patch, err := os.ReadFile(patchFile)
	if err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(string(patch), "+My local edit.") || !strings.Contains(string(patch), "+A new reference.") {
		t.Fatalf("patch lacks edits: %s", patch)
	}
	for _, forbidden := range []string{"Later upstream edit.", "runtime cache", "private environment", "." + brand.CLILong + ".json"} {
		if strings.Contains(string(patch), forbidden) {
			t.Fatalf("patch includes %q: %s", forbidden, patch)
		}
	}
	work := t.TempDir()
	if err := os.WriteFile(filepath.Join(work, "SKILL.md"), []byte(baseline), 0o644); err != nil {
		t.Fatal(err)
	}
	cmd := exec.Command(testenv.NeedGit(t), "apply", "--check", "-p2", patchFile)
	cmd.Dir = work
	if out, err := cmd.CombinedOutput(); err != nil {
		t.Fatalf("the exported patch does not apply to its installed baseline: %v\n%s", err, out)
	}
	if got := w.read(releaseSkill); got != baseline+"My local edit.\n" {
		t.Errorf("local edit was modified: %q", got)
	}
}

func skillRPCCall(t *testing.T, w *world, name string, args map[string]string) (map[string]any, string) {
	t.Helper()
	request, err := json.Marshal(map[string]any{"jsonrpc": "2.0", "id": 1, "method": "tools/call",
		"params": map[string]any{"name": name, "arguments": args}})
	if err != nil {
		t.Fatal(err)
	}
	w.stdin = string(request) + "\n"
	raw := w.must(cliout.ExitOK, "mcp", "skills", "--repo", w.repo, "--allow-install")
	var res struct {
		Result struct {
			Structured map[string]any `json:"structuredContent"`
			IsError    bool           `json:"isError"`
			Content    []struct{ Text string }
		}
	}
	if err := json.Unmarshal([]byte(raw.stdout), &res); err != nil || len(res.Result.Content) != 1 {
		t.Fatalf("%s: invalid response: %v, %s", name, err, raw.stdout)
	}
	if res.Result.IsError {
		return nil, res.Result.Content[0].Text
	}
	return res.Result.Structured, ""
}
