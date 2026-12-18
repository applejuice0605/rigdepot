// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Rigdepot Authors

import { useState } from 'preact/hooks'
import type { Schemas } from '../../api/client'
import { t } from '../../i18n'
import { Modal } from '../../ui/overlay'
import { clipLine, limitRows, splitDiff, type DiffLine } from './diff'

// What the viewer renders of one file: content rows side by side, lines of the unified and raw
// views, and characters of one line (a minified file can be one huge line).
const maxRows = 2000
const maxRawLines = 4000
const maxLineChars = 2000

function Cells({ line }: { line?: DiffLine }) {
  const mark = line?.kind === 'removed' ? '−' : line?.kind === 'added' ? '+' : ''
  return (
    <>
      <td class={`rs-diff-number ${line?.kind ?? 'rs-diff-blank'}`}>{line?.number}</td>
      <td class={`rs-diff-mark ${line?.kind ?? 'rs-diff-blank'}`}>{mark}</td>
      <td class={`rs-diff-text ${line?.kind ?? 'rs-diff-blank'}`}>
        <code>{clipLine(line?.text ?? '', maxLineChars)}</code>
      </td>
    </>
  )
}

function FileDiff({ file, split }: { file: Schemas['FileChange']; split: boolean }) {
  const { rows: shown, limited: rowsLimited } = limitRows(splitDiff(file.unified ?? ''), maxRows)
  const allRawLines = (file.unified ?? '').split('\n')
  const rawLines = allRawLines.slice(0, maxRawLines).map((line) => clipLine(line, maxLineChars))
  const limited =
    rowsLimited || allRawLines.length > maxRawLines || allRawLines.some((line) => line.length > maxLineChars)
  const rawShown = rawLines.join('\n')
  return (
    <section class="rs-diff-file">
      <h3 class="rs-diff-path">
        <span class={`badge ${file.change === 'removed' ? 'bad' : file.change === 'added' ? 'ok' : 'warn'}`}>
          {file.change === 'added'
            ? t('resources.versions.added')
            : file.change === 'removed'
              ? t('resources.versions.removed')
              : t('resources.versions.modified')}
        </span>
        <code>{file.path}</code>
      </h3>
      {!file.unified ? (
        <p class="rs-diff-empty">{t('resources.diff.unavailable')}</p>
      ) : (
        <>
          {split ? (
            <div class="rs-diff-scroll" tabIndex={0} aria-label={file.path}>
              <table class="rs-diff-table">
                <colgroup>
                  <col class="rs-diff-num-col" />
                  <col class="rs-diff-mark-col" />
                  <col />
                  <col class="rs-diff-num-col" />
                  <col class="rs-diff-mark-col" />
                  <col />
                </colgroup>
                <thead>
                  <tr>
                    <th colSpan={3}>{t('resources.diff.original')}</th>
                    <th colSpan={3}>{t('resources.diff.draft')}</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((row, index) =>
                    row.note ? (
                      <tr key={index}>
                        <td colSpan={6} class="rs-diff-hunk">
                          {row.note}
                        </td>
                      </tr>
                    ) : (
                      <tr key={index}>
                        <Cells line={row.left} />
                        <Cells line={row.right} />
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div class="rs-diff-unified" tabIndex={0} aria-label={file.path}>
              {rawLines.map((line, index) => (
                <div
                  key={index}
                  class={
                    line.startsWith('-')
                      ? 'removed'
                      : line.startsWith('+')
                        ? 'added'
                        : line.startsWith('@@')
                          ? 'rs-diff-hunk'
                          : ''
                  }
                >
                  {line || '\u00a0'}
                </div>
              ))}
            </div>
          )}
          {limited && <p class="rs-diff-empty">{t('resources.diff.limited')}</p>}
          <details class="rs-diff-raw">
            <summary>{t('resources.diff.raw')}</summary>
            <pre class="code">{rawShown}</pre>
          </details>
        </>
      )}
    </section>
  )
}

export function DiffViewer({ diff, onClose }: { diff: Schemas['DraftDiff']; onClose: () => void }) {
  const [split, setSplit] = useState(() => !matchMedia('(max-width: 720px)').matches)
  return (
    <Modal title={t('resources.edit.see_diff')} onClose={onClose} className="rs-diff-modal">
      <div class="rs-diff-toolbar">
        <p>{t('resources.diff.context')}</p>
        <div class="row">
          <button type="button" class="btn sm" aria-pressed={split} onClick={() => setSplit(true)}>
            {t('resources.diff.split')}
          </button>
          <button type="button" class="btn sm" aria-pressed={!split} onClick={() => setSplit(false)}>
            {t('resources.diff.unified')}
          </button>
        </div>
      </div>
      {diff.files.length === 0 && <p>{t('resources.versions.diff_none')}</p>}
      {diff.files.map((file) => (
        <FileDiff key={file.path} file={file} split={split} />
      ))}
    </Modal>
  )
}
