// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Rigdepot Authors

import { t } from '../../i18n'
import { href } from '../../router/paths'
import { PageHeader } from '../../ui/page-header'
import { Cmd } from '../../ui/say'
import { loginCommand, serverAddress } from '../connect/commands'

export default function SkillsMCP() {
  return (
    <>
      <PageHeader page="skills-mcp" title={t('nav.skills_mcp')} lead={t('skills_mcp.lead')} />
      <div class="grid g-main">
        <div class="grid" style={{ alignContent: 'start' }}>
          <section class="card pad">
            <h3>{t('skills_mcp.setup')}</h3>
            <p class="dim t13">{t('skills_mcp.setup_desc')}</p>
            <Cmd text={loginCommand()} />
            <a class="btn" href={href('/connect')}>{t('skills_mcp.connect')}</a>
          </section>
          <section class="card pad">
            <h3>{t('skills_mcp.clients')}</h3>
            <p class="dim t13">{t('skills_mcp.clients_desc')}</p>
            <h4>Codex</h4>
            <Cmd text="codex mcp add rigdepot-skills -- rgd mcp skills" />
            <h4>Claude Code</h4>
            <Cmd text="claude mcp add --scope user rigdepot-skills -- rgd mcp skills" />
            <h4>Pi</h4>
            <Cmd text="pi mcp add rigdepot-skills -- rgd mcp skills" />
            <h4>DeepSeek Harness</h4>
            <Cmd text={'- id: rigdepot-skills\n  name: "@deepseek-ai/dsh-mcp-client"\n  config:\n    serverName: rigdepot-skills\n    transport: stdio\n    command: rgd\n    args: [mcp, skills]'} />
            <h4>{t('skills_mcp.generic')}</h4>
            <p class="dim t13">{t('skills_mcp.generic_desc')}</p>
          </section>
        </div>
        <div class="grid" style={{ alignContent: 'start' }}>
          <section class="card pad">
            <h3>{t('skills_mcp.operations')}</h3>
            <p class="dim t13">{t('skills_mcp.operations_desc')}</p>
            <Cmd text="rgd mcp skills --allow-install" />
            <p class="dim t13">{t('skills_mcp.return_desc')}</p>
          </section>
          <section class="card pad">
            <h3>{t('skills_mcp.intake')}</h3>
            <p class="dim t13">{t('skills_mcp.intake_desc')}</p>
            <Cmd text={'rgd mcp skills --draft-source "/absolute/path/to/skill-code"'} />
          </section>
          <section class="card pad">
            <h3>{t('skills_mcp.antumi')}</h3>
            <p class="dim t13">{t('skills_mcp.antumi_desc')}</p>
            <Cmd text={`${serverAddress()}/git/rigdepot-skills.git`} />
          </section>
        </div>
      </div>
    </>
  )
}
