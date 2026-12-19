// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Rigdepot Authors

package catalog_test

import (
	"context"
	"errors"
	"testing"

	"github.com/code2rich/rigdepot/internal/server/catalog"
)

func TestDraftWriteRejectsStaleIfMatchWithoutDraft(t *testing.T) {
	f := newSQLite(t)
	ctx := context.Background()
	admin := f.as("admin")

	// Creating a new resource with a stale If-Match must fail with 412.
	stale := `"stale-etag"`
	if _, err := f.svc.Upload(ctx, admin, "fresh-skill", "skill", zipOf(t, []member{
		{name: "SKILL.md", data: "# Fresh\n"},
		{name: "meta.yaml", data: "name: Fresh Skill\nsummary: Summary\n"},
	}), &stale); !errors.Is(err, catalog.ErrPreconditionFailed) {
		t.Fatalf("Upload on missing resource with If-Match: got %v, want ErrPreconditionFailed", err)
	}

	// Upload and publish a skill so no draft remains, then attempt Upload with the old draft ETag.
	body := zipOf(t, []member{
		{name: "SKILL.md", data: "# Original\n"},
		{name: "meta.yaml", data: "name: Unit Testing\nsummary: Original\n"},
	})
	if _, err := f.svc.Upload(ctx, admin, "unit-testing", "skill", body, nil); err != nil {
		t.Fatal(err)
	}
	draft, err := f.svc.Draft(ctx, admin, "unit-testing")
	if err != nil {
		t.Fatal(err)
	}
	oldETag := draft.ETag()
	if _, _, err := f.svc.Publish(ctx, admin, "unit-testing", oldETag, ""); err != nil {
		t.Fatal(err)
	}
	if _, err := f.svc.Upload(ctx, admin, "unit-testing", "skill", zipOf(t, []member{
		{name: "SKILL.md", data: "# Updated\n"},
		{name: "meta.yaml", data: "name: Unit Testing\nsummary: Updated\n"},
	}), &oldETag); !errors.Is(err, catalog.ErrPreconditionFailed) {
		t.Fatalf("Upload after publish with stale If-Match: got %v, want ErrPreconditionFailed", err)
	}
}
