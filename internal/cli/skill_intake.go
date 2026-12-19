// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Rigdepot Authors

package cli

import (
	"archive/zip"
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"net/url"
	"os"
	"path/filepath"
	"strings"

	"go.yaml.in/yaml/v4"

	"github.com/code2rich/rigdepot/ext/resource"
	"github.com/code2rich/rigdepot/internal/apiclient"
	"github.com/code2rich/rigdepot/internal/brand"
	"github.com/code2rich/rigdepot/internal/bundle"
	"github.com/code2rich/rigdepot/internal/check"
	"github.com/code2rich/rigdepot/internal/executor"
	"github.com/code2rich/rigdepot/internal/localconfig"
	"github.com/code2rich/rigdepot/internal/mcprun"
)

type skillIntake struct {
	root *os.Root
	code string
}

func openSkillIntake(dir string) (*skillIntake, error) {
	abs, err := filepath.Abs(dir)
	if err != nil {
		return nil, err
	}
	code := filepath.Base(abs)
	if !resource.ValidCode(code) {
		return nil, fmt.Errorf("draft source directory name must be a valid %s resource code", brand.Name)
	}
	root, err := os.OpenRoot(abs)
	if err != nil {
		return nil, err
	}
	return &skillIntake{root: root, code: code}, nil
}

func (s skillMCP) draftTools(source *skillIntake) []mcprun.LocalTool {
	preview := mcprun.LocalTool{
		Name:        "rgd_skill_draft_preview",
		Description: "Preview the configured local skill directory and its destination. Show the file list and findings, then ask the user to approve this exact preview before submitting.",
		InputSchema: map[string]any{"type": "object", "additionalProperties": false},
		ReadOnly:    true,
		Call: func(ctx context.Context, raw json.RawMessage) (any, error) {
			if err := skillArguments(raw, &struct{}{}); err != nil {
				return nil, err
			}
			_, _, plan, err := s.planDraft(ctx, source)
			return plan, err
		},
	}
	submit := mcprun.LocalTool{
		Name:        "rgd_skill_draft_submit",
		Description: "Create the first draft from a preview the user has explicitly approved. Leaves existing resources untouched and returns the review URL.",
		InputSchema: map[string]any{"type": "object", "additionalProperties": false,
			"properties": map[string]any{"plan_id": map[string]any{"type": "string", "pattern": "^[0-9a-f]{64}$"}},
			"required":   []string{"plan_id"}},
		Call: func(ctx context.Context, raw json.RawMessage) (any, error) {
			var in struct {
				PlanID string `json:"plan_id"`
			}
			if err := skillArguments(raw, &in); err != nil {
				return nil, err
			}
			return s.submitDraft(ctx, source, in.PlanID)
		},
	}
	return []mcprun.LocalTool{preview, submit}
}

type draftPlan struct {
	PlanID      string         `json:"plan_id"`
	Code        string         `json:"code"`
	Source      string         `json:"source"`
	Server      string         `json:"server"`
	Account     string         `json:"account"`
	Scope       string         `json:"scope"`
	Policy      string         `json:"policy"`
	ArchiveHash string         `json:"archive_sha256"`
	Files       []draftFile    `json:"files"`
	Findings    []draftFinding `json:"findings"`
	CanSubmit   bool           `json:"can_submit"`
}

type draftFile struct {
	Path      string `json:"path"`
	Bytes     int    `json:"bytes"`
	Generated bool   `json:"generated,omitempty"`
}

type draftFinding struct {
	Rule     string `json:"rule"`
	Severity string `json:"severity"`
	File     string `json:"file,omitempty"`
	Line     int    `json:"line,omitempty"`
}

func (s skillMCP) planDraft(ctx context.Context, source *skillIntake) (*apiclient.ClientWithResponses, []byte, draftPlan, error) {
	server := s.local.cfg.String(localconfig.KeyServer)
	if server == "" {
		return nil, nil, draftPlan{}, fmt.Errorf("run %s login before submitting a draft", brand.CLI)
	}
	creds, client, err := s.app.signedIn(s.local.cfg, server)
	if err != nil {
		return nil, nil, draftPlan{}, err
	}
	archive, plan, err := s.readDraft(ctx, source)
	if err != nil {
		return nil, nil, draftPlan{}, err
	}
	plan.Server, plan.Account = creds.Server, creds.Username
	// Bind the exact archive to the selected source and destination identity.
	key, _ := json.Marshal([]string{plan.Code, plan.Source, plan.Server, creds.UserID, plan.ArchiveHash})
	digest := sha256.Sum256(key)
	plan.PlanID = hex.EncodeToString(digest[:])
	return client, archive, plan, nil
}

func (s skillMCP) readDraft(ctx context.Context, source *skillIntake) ([]byte, draftPlan, error) {
	plan := draftPlan{Code: source.code, Source: source.root.Name(), Files: []draftFile{}, Findings: []draftFinding{}}
	if _, err := source.root.Lstat(executor.MarkerFile); !errors.Is(err, fs.ErrNotExist) {
		return nil, plan, errors.New("draft intake requires an unmanaged skill directory")
	}
	files, err := bundle.Snapshot(intakeFS{FS: source.root.FS()})
	if err != nil {
		return nil, plan, err
	}
	if _, err := files.Stat("SKILL.md"); err != nil {
		return nil, plan, errors.New("draft source must contain a regular SKILL.md file")
	}
	content := make(map[string][]byte, len(files.Paths())+1)
	for _, name := range files.Paths() {
		data, err := files.ReadFile(name)
		if err != nil {
			return nil, plan, err
		}
		content[name] = data
	}
	metaBytes, hasMeta := content["meta.yaml"]
	if !hasMeta {
		metaBytes = []byte(fmt.Sprintf("name: %s\nscope: me\npolicy: optional\n", source.code))
		content["meta.yaml"] = metaBytes
	}
	var meta struct {
		Name   string          `yaml:"name"`
		Scope  resource.Scope  `yaml:"scope"`
		Policy resource.Policy `yaml:"policy"`
	}
	if err := yaml.Unmarshal(metaBytes, &meta); err != nil {
		return nil, plan, errors.New("invalid meta.yaml")
	}
	plan.Scope, plan.Policy = string(meta.Scope), string(meta.Policy)
	if plan.Scope == "" {
		plan.Scope = string(resource.ScopeOrg)
	}
	if plan.Policy == "" {
		plan.Policy = string(resource.PolicyRecommended)
	}
	engine, err := s.app.checkEngine(nil, "mcp skills")
	if err != nil {
		return nil, plan, err
	}
	rep, err := engine.Check(ctx, check.Resource{
		Ref:   resource.Ref{Kind: resource.KindSkill, Code: source.code},
		Meta:  resource.Meta{Name: meta.Name, Scope: meta.Scope, Policy: meta.Policy},
		Files: content,
	}, nil)
	if err != nil {
		return nil, plan, err
	}
	for _, f := range rep.Findings {
		plan.Findings = append(plan.Findings, draftFinding{Rule: f.Rule, Severity: f.Severity.String(), File: f.File, Line: f.Line})
	}
	plan.CanSubmit = rep.Passed()

	var archive bytes.Buffer
	writer := zip.NewWriter(&archive)
	names := files.Paths()
	if !hasMeta {
		names = append(names, "meta.yaml")
	}
	for _, name := range names {
		data := content[name]
		file := &zip.FileHeader{Name: name, Method: zip.Deflate}
		mode := fs.FileMode(0o644)
		if name != "meta.yaml" || hasMeta {
			stat, err := files.Stat(name)
			if err != nil {
				return nil, plan, err
			}
			mode = stat.Mode().Perm()
		}
		file.SetMode(mode)
		dst, err := writer.CreateHeader(file)
		if err != nil {
			return nil, plan, err
		}
		if _, err := dst.Write(data); err != nil {
			return nil, plan, err
		}
		plan.Files = append(plan.Files, draftFile{name, len(data), name == "meta.yaml" && !hasMeta})
	}
	if err := writer.Close(); err != nil {
		return nil, plan, err
	}
	digest := sha256.Sum256(archive.Bytes())
	plan.ArchiveHash = hex.EncodeToString(digest[:])
	return archive.Bytes(), plan, nil
}

func (s skillMCP) submitDraft(ctx context.Context, source *skillIntake, approved string) (any, error) {
	if len(approved) != sha256.Size*2 {
		return nil, errors.New("plan_id is required; preview the draft first")
	}
	client, data, plan, err := s.planDraft(ctx, source)
	if err != nil {
		return nil, err
	}
	if approved != plan.PlanID {
		return nil, errors.New("the files or destination changed; preview the draft again")
	}
	if !plan.CanSubmit {
		return nil, errors.New("resolve the blocking findings in the draft preview before submitting")
	}
	res, err := client.CreateSkillDraftWithBodyWithResponse(ctx, plan.Code, "application/octet-stream", bytes.NewReader(data))
	if err != nil {
		return nil, err
	}
	if err := apiclient.Check(res.HTTPResponse, res.Body); err != nil {
		return nil, err
	}
	if res.JSON201 == nil {
		return nil, errors.New("the server did not return a created draft")
	}
	return map[string]any{
		"code": plan.Code, "status": "draft", "digest": res.JSON201.Digest, "etag": res.JSON201.Etag,
		"checks":     res.JSON201.Checks,
		"review_url": strings.TrimRight(plan.Server, "/") + "/manage/resources/" + url.PathEscape(plan.Code),
	}, nil
}

type intakeFS struct{ fs.FS }

func (f intakeFS) ReadDir(dir string) ([]fs.DirEntry, error) {
	entries, err := fs.ReadDir(f.FS, dir)
	if err != nil {
		return nil, err
	}
	var kept []fs.DirEntry
	for _, e := range entries {
		if !ignoreIntakeName(e.Name()) {
			kept = append(kept, e)
		}
	}
	return kept, nil
}

func ignoreIntakeName(name string) bool {
	name = strings.ToLower(name)
	if strings.HasPrefix(name, ".") || strings.HasSuffix(name, ".pyc") || strings.HasSuffix(name, ".key") ||
		strings.HasSuffix(name, ".p12") || strings.HasSuffix(name, ".pfx") {
		return true
	}
	switch name {
	case "node_modules", "venv", "plans", "audit.jsonl", "__pycache__", "id_rsa", "id_ed25519":
		return true
	default:
		return false
	}
}
