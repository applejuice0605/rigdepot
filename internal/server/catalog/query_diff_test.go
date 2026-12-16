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
