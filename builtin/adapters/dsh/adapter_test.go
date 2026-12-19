// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Rigdepot Authors

package dsh

import (
	"testing"

	"github.com/code2rich/rigdepot/ext/adapter/adaptertest"
)

func TestMain(m *testing.M) { adaptertest.Main(m) }

func TestContract(t *testing.T) { adaptertest.Run(t, New(), "testdata") }
