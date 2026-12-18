// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Rigdepot Authors

export type DiffLine = { number: number; text: string; kind: 'context' | 'removed' | 'added' }
export type DiffRow = { left?: DiffLine; right?: DiffLine; note?: string }

/** Align each replacement block while preserving hunk line numbers and blank lines. */
export function splitDiff(unified: string): DiffRow[] {
  const rows: DiffRow[] = []
  let left = 0
  let right = 0
  let removed: DiffLine[] = []
  let added: DiffLine[] = []
  let notes: string[] = []
  const flush = () => {
    for (let index = 0; index < Math.max(removed.length, added.length); index++) {
      rows.push({ left: removed[index], right: added[index] })
    }
    for (const note of notes) {
      rows.push({ note })
    }
    removed = []
    added = []
    notes = []
  }
  for (const line of unified.split('\n')) {
    const hunk = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(line)
    if (hunk) {
      flush()
      left = Number(hunk[1])
      right = Number(hunk[2])
      rows.push({ note: line })
    } else if (line.startsWith('-')) {
      removed.push({ number: left++, text: line.slice(1), kind: 'removed' })
    } else if (line.startsWith('+')) {
      added.push({ number: right++, text: line.slice(1), kind: 'added' })
    } else if (line.startsWith(' ')) {
      flush()
      rows.push({
        left: { number: left++, text: line.slice(1), kind: 'context' },
        right: { number: right++, text: line.slice(1), kind: 'context' },
      })
    } else if (line.startsWith('\\')) {
      if (removed.length > 0 || added.length > 0) {
        notes.push(line)
      } else {
        rows.push({ note: line })
      }
    }
  }
  flush()
  return rows
}
