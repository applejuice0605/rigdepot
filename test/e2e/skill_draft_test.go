// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Rigdepot Authors

package e2e

import (
	"encoding/json"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestSkillDraftIntake(t *testing.T) {
	w := newWorld(t)
	srv := startServer(t, t.TempDir())
	b := srv.firstAdmin(t)
	w.login(srv, b)

	source := filepath.Join(t.TempDir(), "trial-skill")
	if err := os.Mkdir(source, 0o700); err != nil {
		t.Fatal(err)
	}
	write := func(name, content string) {
		t.Helper()
		if err := os.WriteFile(filepath.Join(source, name), []byte(content), 0o600); err != nil {
			t.Fatal(err)
		}
	}
	const original = "---\nname: trial-skill\ndescription: Use when validating skill intake.\n---\n\nRun the designated validation.\n"
	write("SKILL.md", original)
	write(".env", "SECRET=ignored-example")
	const draftPath = "/api/v1/resources/trial-skill/draft"

	call := func(name string, args map[string]string) (map[string]any, string) {
		t.Helper()
		req, err := json.Marshal(map[string]any{
			"jsonrpc": "2.0", "id": 1, "method": "tools/call",
			"params": map[string]any{"name": name, "arguments": args},
		})
		if err != nil {
			t.Fatal(err)
		}
		r := w.mustInput(exitOK, string(req)+"\n", "mcp", "skills", "--draft-source", source)
		var reply struct {
			Result struct {
				Structured map[string]any `json:"structuredContent"`
				IsError    bool           `json:"isError"`
				Content    []struct{ Text string }
			}
		}
		if err := json.Unmarshal([]byte(r.stdout), &reply); err != nil {
			t.Fatal(err)
		}
		if reply.Result.IsError && len(reply.Result.Content) != 0 {
			return nil, reply.Result.Content[0].Text
		}
		if reply.Result.Structured == nil {
			t.Fatalf("unexpected reply: %s", r.stdout)
		}
		return reply.Result.Structured, ""
	}
	preview := func() map[string]any {
		t.Helper()
		res, issue := call("rgd_skill_draft_preview", map[string]string{})
		if issue != "" || res["can_submit"] != true {
			t.Fatalf("preview: %v %s", res, issue)
		}
		return res
	}
	submit := func(plan map[string]any) (map[string]any, string) {
		t.Helper()
		return call("rgd_skill_draft_submit", map[string]string{"plan_id": plan["plan_id"].(string)})
	}
	p := preview()
	if p["scope"] != "me" || p["policy"] != "optional" || len(p["files"].([]any)) != 2 {
		t.Fatalf("preview must declare generated metadata and exclude local secrets: %v", p)
	}
	if status, _ := b.do(http.MethodGet, draftPath, "", nil); status != http.StatusNotFound {
		t.Fatalf("preview wrote a draft: %d", status)
	}
	write("SKILL.md", original+"\nA different revision.\n")
	if _, issue := submit(p); !strings.Contains(issue, "changed") {
		t.Fatalf("stale preview can be submitted: %q", issue)
	}
	write("SKILL.md", original)
	res, issue := submit(preview())
	if issue != "" || res["status"] != "draft" || res["review_url"] != srv.url+"/manage/resources/trial-skill" {
		t.Fatalf("submit: %v %s", res, issue)
	}
	var draft map[string]any
	b.get(draftPath, &draft)
	if draft["etag"] != res["etag"] || draft["digest"] != res["digest"] {
		t.Fatalf("created draft does not match read-back: %v %v", res, draft)
	}
	if status, _ := b.do(http.MethodGet, "/api/v1/catalog/trial-skill", "", nil); status != http.StatusNotFound {
		t.Fatalf("draft unexpectedly published: %d", status)
	}
	write("SKILL.md", original+"\nA second draft.\n")
	p = preview()
	if _, issue := submit(p); !strings.Contains(issue, "resource.code_taken") {
		t.Fatalf("duplicate draft intake was not refused: %q", issue)
	}
	if status, out := b.do(http.MethodPost, "/api/v1/resources/trial-skill/publish", "{}", map[string]string{"If-Match": res["etag"].(string)}); status != http.StatusCreated {
		t.Fatalf("publish isolated draft: %d %s", status, out)
	}
	if _, issue := submit(p); !strings.Contains(issue, "resource.code_taken") {
		t.Fatalf("intake edited a previously published skill: %q", issue)
	}
	if status, _ := b.do(http.MethodGet, draftPath, "", nil); status != http.StatusNotFound {
		t.Fatalf("intake created another draft on an existing resource: %d", status)
	}
}
