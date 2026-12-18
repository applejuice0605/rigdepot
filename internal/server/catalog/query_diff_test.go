// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Rigdepot Authors

package catalog_test

import (
	"context"
	"strings"
	"testing"
)

func TestDraftDiffIncludesAddedAndRemovedText(t *testing.T) {
	f := newSQLite(t)
	ctx := context.Background()
	old := skill("unit-testing", "Original.\n", "")
	old["skills/unit-testing/old.txt"] = "removed text\n"
	f.importRepo(old, "c1")
	draft, err := f.svc.Draft(ctx, f.as("admin"), "unit-testing")
	if err != nil {
		t.Fatal(err)
	}
	if _, _, err = f.svc.Publish(ctx, f.as("admin"), "unit-testing", draft.ETag(), ""); err != nil {
		t.Fatal(err)
	}
	updated := skill("unit-testing", "Updated.\n", "")
	updated["skills/unit-testing/new.txt"] = "added text\n"
	f.importRepo(updated, "c2")
	_, changes, err := f.svc.DraftDiff(ctx, f.as("admin"), "unit-testing")
	if err != nil {
		t.Fatal(err)
	}
	added, removed := false, false
	for _, change := range changes {
		if change.Change == "added" && strings.Contains(change.Unified, "+added text") {
			added = true
		}
		if change.Change == "removed" && strings.Contains(change.Unified, "-removed text") {
			removed = true
		}
	}
	if !added || !removed {
		t.Fatalf("missing text comparison: %+v", changes)
	}
}

func TestDraftDiffOmitsOversizedAddedAndRemovedUnified(t *testing.T) {
	f := newSQLite(t)
	ctx := context.Background()
	big := strings.Repeat("line\n", 2500)
	old := skill("unit-testing", "Original.\n", "")
	old["skills/unit-testing/big-old.txt"] = big
	f.importRepo(old, "c1")
	draft, err := f.svc.Draft(ctx, f.as("admin"), "unit-testing")
	if err != nil {
		t.Fatal(err)
	}
	if _, _, err = f.svc.Publish(ctx, f.as("admin"), "unit-testing", draft.ETag(), ""); err != nil {
		t.Fatal(err)
	}
	updated := skill("unit-testing", "Updated.\n", "")
	updated["skills/unit-testing/big-new.txt"] = big
	f.importRepo(updated, "c2")
	_, changes, err := f.svc.DraftDiff(ctx, f.as("admin"), "unit-testing")
	if err != nil {
		t.Fatal(err)
	}
	seenAdded, seenRemoved := false, false
	for _, change := range changes {
		switch change.Path {
		case "big-new.txt":
			seenAdded = true
			if change.Change != "added" || change.Unified != "" {
				t.Fatalf("expected oversized added file to omit unified diff, got %+v", change)
			}
		case "big-old.txt":
			seenRemoved = true
			if change.Change != "removed" || change.Unified != "" {
				t.Fatalf("expected oversized removed file to omit unified diff, got %+v", change)
			}
		}
	}
	if !seenAdded || !seenRemoved {
		t.Fatalf("missing oversized file changes: %+v", changes)
	}
}
