// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Rigdepot Authors

// Package pi installs Pi skills in the agent's user directory.
package pi

import (
	_ "embed"

	"github.com/code2rich/rigdepot/ext/adapter"
	"github.com/code2rich/rigdepot/ext/adapter/profileyaml"
)

//go:embed profile.yaml
var profile []byte

// New returns the skill adapter for Pi.
func New() adapter.Adapter { return adapter.FromProfile(profileyaml.MustParse(profile)) }
