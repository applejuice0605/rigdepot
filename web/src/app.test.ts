// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Rigdepot Authors

import { describe, expect, it } from 'vitest'
import { isSignInTarget, signInPath } from './app'

describe('sign-in navigation', () => {
  it('builds the standalone login URL', () => {
    expect(signInPath('/')).toBe('/login')
    expect(signInPath('/catalog')).toBe('/login?next=%2Fcatalog')
  })

  it('treats only the login document as a full-page sign-in target', () => {
    expect(isSignInTarget('/login')).toBe(true)
    expect(isSignInTarget('/login?next=%2Fcatalog')).toBe(true)
    expect(isSignInTarget('/setup')).toBe(false)
    expect(isSignInTarget('/apply')).toBe(false)
  })
})
