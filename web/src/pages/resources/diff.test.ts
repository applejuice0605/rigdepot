// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Rigdepot Authors

import { describe, expect, it } from 'vitest'
import { clipLine, limitRows, splitDiff } from './diff'

describe('side by side diff', () => {
  it('aligns unequal replacement blocks and preserves context line numbers', () => {
    const rows = splitDiff('@@ -2,3 +2,4 @@\n keep\n-old\n+new\n+extra\n tail\n')
    expect(rows[2]?.left?.text).toBe('old')
    expect(rows[2]?.right?.text).toBe('new')
    expect(rows[3]?.left).toBeUndefined()
    expect(rows[3]?.right?.number).toBe(4)
    expect(rows[4]?.left?.number).toBe(4)
    expect(rows[4]?.right?.number).toBe(5)
  })
  it('handles added files, blank lines, missing newline notes and multiple hunks', () => {
    const rows = splitDiff('@@ -0,0 +1,2 @@\n+a\n+\n\\ No newline at end of file\n@@ -8 +10 @@\n-x\n+y\n')
    expect(rows[1]?.left).toBeUndefined()
    expect(rows[2]?.right?.text).toBe('')
    expect(rows[3]?.note).toContain('No newline')
    expect(rows[5]?.left?.number).toBe(8)
    expect(rows[5]?.right?.number).toBe(10)
  })
  it('keeps removed and added lines aligned when no-newline note appears between them', () => {
    const rows = splitDiff('@@ -1 +1 @@\n-old\n\\ No newline at end of file\n+new\n')
    expect(rows[1]?.left?.text).toBe('old')
    expect(rows[1]?.right?.text).toBe('new')
    expect(rows[2]?.note).toContain('No newline')
  })
})

describe('limitRows', () => {
  const added = (lines: number) =>
    splitDiff(`@@ -0,0 +1,${lines} @@\n${'+line\n'.repeat(lines)}\\ No newline at end of file\n`)
  it('keeps every line of a file exactly at the cap, with its header and notes', () => {
    const { rows, limited } = limitRows(added(2000), 2000)
    expect(limited).toBe(false)
    expect(rows.filter((row) => row.note === undefined)).toHaveLength(2000)
    expect(rows.at(-1)?.note).toContain('No newline')
  })
  it('cuts after the cap and says so', () => {
    const { rows, limited } = limitRows(added(2001), 2000)
    expect(limited).toBe(true)
    expect(rows.filter((row) => row.note === undefined)).toHaveLength(2000)
  })
})

describe('clipLine', () => {
  it('cuts only lines over the cap', () => {
    expect(clipLine('abc', 3)).toBe('abc')
    expect(clipLine('abcd', 3)).toBe('abc…')
  })
})
