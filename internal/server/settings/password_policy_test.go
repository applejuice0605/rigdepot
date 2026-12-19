// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Rigdepot Authors

package settings_test

import (
	"context"
	"testing"

	"github.com/code2rich/rigdepot/internal/server/dbx"
	"github.com/code2rich/rigdepot/internal/server/dbx/dbxtest"
	"github.com/code2rich/rigdepot/internal/server/settings"
)

func TestPasswordMinLengthSetting(t *testing.T) {
	dbxtest.Each(t, func(t *testing.T, db *dbx.DB) {
		f := setup(t, db, settings.Options{})
		ctx := context.Background()

		if n, err := f.s.PasswordMinLength(ctx); err != nil || n != 12 {
			t.Fatalf("default PasswordMinLength = %d, %v; want 12, nil", n, err)
		}
		p, err := f.s.Platform(ctx, admin)
		if err != nil || p.PasswordMinLength != 12 {
			t.Fatalf("Platform default PasswordMinLength = %d, %v; want 12, nil", p.PasswordMinLength, err)
		}

		// Out-of-range values are rejected.
		for _, bad := range []int{7, 13} {
			if _, err := f.s.UpdatePlatform(ctx, admin, p.ETag, settings.PlatformChange{PasswordMinLength: ptr(bad)}); err == nil {
				t.Fatalf("expected error for out-of-range password.min_length=%d", bad)
			}
		}

		// Lowering to 8 succeeds and updates ETag.
		next, err := f.s.UpdatePlatform(ctx, admin, p.ETag, settings.PlatformChange{PasswordMinLength: ptr(8)})
		if err != nil || next.PasswordMinLength != 8 || next.ETag == p.ETag {
			t.Fatalf("UpdatePlatform(8) = %+v, %v", next, err)
		}
		if n, err := f.s.PasswordMinLength(ctx); err != nil || n != 8 {
			t.Fatalf("PasswordMinLength after update = %d, %v; want 8, nil", n, err)
		}
	})
}
