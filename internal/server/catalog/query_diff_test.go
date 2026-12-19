// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Rigdepot Authors

package catalog_test

import (
	"context"
	"fmt"
	"strings"
	"testing"

	"github.com/code2rich/rigdepot/internal/server/catalog"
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

// draftDiffOfAdded publishes a plain skill, adds files to the draft and returns the draft's
// changes by path.
func draftDiffOfAdded(t *testing.T, added map[string]string) map[string]catalog.FileChange {
	t.Helper()
	f := newSQLite(t)
	ctx := context.Background()
	f.importRepo(skill("unit-testing", "Original.\n", ""), "c1")
	draft, err := f.svc.Draft(ctx, f.as("admin"), "unit-testing")
	if err != nil {
		t.Fatal(err)
	}
	if _, _, err = f.svc.Publish(ctx, f.as("admin"), "unit-testing", draft.ETag(), ""); err != nil {
		t.Fatal(err)
	}
	updated := skill("unit-testing", "Original.\n", "")
	for p, body := range added {
		updated["skills/unit-testing/"+p] = body
	}
	f.importRepo(updated, "c2")
	_, changes, err := f.svc.DraftDiff(ctx, f.as("admin"), "unit-testing")
	if err != nil {
		t.Fatal(err)
	}
	out := map[string]catalog.FileChange{}
	for _, c := range changes {
		out[c.Path] = c
	}
	for p := range added {
		if out[p].Change != "added" {
			t.Fatalf("%s: want an added change, got %+v", p, out[p])
		}
	}
	return out
}

func TestDraftDiffAddedFileLineCapBoundary(t *testing.T) {
	changes := draftDiffOfAdded(t, map[string]string{
		"at-cap.txt":   strings.Repeat("line\n", 2000),
		"over-cap.txt": strings.Repeat("line\n", 2001),
	})
	if u := changes["at-cap.txt"].Unified; strings.Count(u, "\n+line") != 2000 {
		t.Errorf("a file of exactly 2000 lines should be diffed in full, got %d lines", strings.Count(u, "\n+line"))
	}
	if u := changes["over-cap.txt"].Unified; u != "" {
		t.Errorf("a file of 2001 lines should come back as stats only, got %d bytes", len(u))
	}
}

func TestDraftDiffAddedFileByteCap(t *testing.T) {
	// 256 lines of 1 KiB: exactly 256 KiB and far below the line cap.
	atCap := strings.Repeat(strings.Repeat("x", 1023)+"\n", 256)
	changes := draftDiffOfAdded(t, map[string]string{
		"at-cap.txt":   atCap,
		"over-cap.txt": atCap + "x",
	})
	if u := changes["at-cap.txt"].Unified; !strings.HasPrefix(u, "@@ -0,0 +1,256 @@\n") {
		t.Errorf("a file of exactly 256 KiB should be diffed, got %.40q", u)
	}
	if u := changes["over-cap.txt"].Unified; u != "" {
		t.Errorf("a file over 256 KiB should come back as stats only, got %d bytes", len(u))
	}
}

func TestDraftDiffTotalBudget(t *testing.T) {
	// 18 added files of 240 KiB, each under the per-file caps, together over 4 MiB of diff.
	body := strings.Repeat(strings.Repeat("x", 1023)+"\n", 240)
	added := map[string]string{}
	for i := range 18 {
		added[fmt.Sprintf("f%02d.txt", i)] = body
	}
	added["z-small.txt"] = "small\n"
	changes := draftDiffOfAdded(t, added)
	total, withDiff := 0, 0
	for i := range 18 {
		u := changes[fmt.Sprintf("f%02d.txt", i)].Unified
		total += len(u)
		if u != "" {
			withDiff++
		}
		if u == "" && i < 16 {
			t.Errorf("f%02d.txt: want a diff while the budget lasts", i)
		}
	}
	if withDiff == 18 {
		t.Fatal("every file came back with a diff; the total budget was not applied")
	}
	if total > 4<<20 {
		t.Errorf("unified diffs total %d bytes, over 4 MiB", total)
	}
	if u := changes["z-small.txt"].Unified; u != "" {
		t.Errorf("files after the budget is spent should come back as stats only, got %q", u)
	}
}
