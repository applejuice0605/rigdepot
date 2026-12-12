// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Rigdepot Authors

// The commands the connection guide and the home page's first steps show. The installer comes from this
// server (GET /api/v1/cli/downloads), so it works on an internal network; the package managers are the
// other way (docs/architecture/13-open-questions.md D10).

import type { Schemas } from '../../api/client'
import { BRAND } from '../../brand.gen'
import { basePath } from '../../router/paths'

/** serverAddress is this server as `rgd login` wants it: the console's own address. */
export function serverAddress(): string {
  return location.origin + basePath()
}

/** installScript is where the installer for macOS and Linux is. */
export function installScript(downloads?: Schemas['CLIDownloadList'] | null): string {
  return downloads?.install_sh ?? serverAddress() + '/install.sh'
}

/** installPs1Script is where the installer for Windows PowerShell is. */
export function installPs1Script(downloads?: Schemas['CLIDownloadList'] | null): string {
  return downloads?.install_ps1 ?? serverAddress() + '/install.ps1'
}

/** installCommand downloads the installer, shows it, then runs it: look before running. */
export function installCommand(downloads?: Schemas['CLIDownloadList'] | null): string {
  return `curl -fsSL ${installScript(downloads)} -o install.sh && less install.sh && sh install.sh`
}

/** windowsInstallCommand runs the PowerShell installer on Windows. */
export function windowsInstallCommand(downloads?: Schemas['CLIDownloadList'] | null): string {
  return `irm ${installPs1Script(downloads)} | iex`
}

/** detectOS picks the initial OS tab from the browser platform. */
export function detectOS(): 'unix' | 'windows' {
  if (typeof navigator !== 'undefined' && /win/i.test(navigator.platform || navigator.userAgent)) {
    return 'windows'
  }
  return 'unix'
}

/** quickInstall is the one-liner for the home page's guide: install, then sign in. */
export function quickInstall(downloads?: Schemas['CLIDownloadList'] | null): string {
  return `curl -fsSL ${installScript(downloads)} | sh && ${BRAND.cli} login ${serverAddress()}`
}

export function loginCommand(): string {
  return `${BRAND.cli} login ${serverAddress()}`
}
