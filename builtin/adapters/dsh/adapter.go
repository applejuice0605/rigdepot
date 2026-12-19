// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Rigdepot Authors

// Package dsh installs skills for DeepSeek Harness.
package dsh

import (
	_ "embed"

	"github.com/code2rich/rigdepot/ext/adapter"
	"github.com/code2rich/rigdepot/ext/adapter/profileyaml"
)

//go:embed profile.yaml
var profile []byte

// New returns the skill adapter for DeepSeek Harness.
func New() adapter.Adapter { return adapter.FromProfile(profileyaml.MustParse(profile)) }
