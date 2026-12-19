// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Rigdepot Authors

package sync

import (
	"os"
	"path/filepath"
	"testing"
	"time"
)

func TestPruneSkillBasesEvictsOldestEntries(t *testing.T) {
	dir := t.TempDir()
	base := time.Date(2026, 12, 1, 0, 0, 0, 0, time.UTC)
	names := []string{"a.json", "b.json", "c.json", "d.json", "e.json"}
	for i, name := range names {
		p := filepath.Join(dir, name)
		if err := os.WriteFile(p, []byte("{}"), 0o600); err != nil {
			t.Fatal(err)
		}
		mt := base.Add(time.Duration(i) * time.Minute)
		if err := os.Chtimes(p, mt, mt); err != nil {
			t.Fatal(err)
		}
	}

	pruneSkillBases(dir, 3)

	for _, removed := range []string{"a.json", "b.json"} {
		if _, err := os.Stat(filepath.Join(dir, removed)); !os.IsNotExist(err) {
			t.Fatalf("expected %s to be evicted, err=%v", removed, err)
		}
	}
	for _, kept := range []string{"c.json", "d.json", "e.json"} {
		if _, err := os.Stat(filepath.Join(dir, kept)); err != nil {
			t.Fatalf("expected %s to be kept, err=%v", kept, err)
		}
	}
}
