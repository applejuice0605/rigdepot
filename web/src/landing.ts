// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Rigdepot Authors

// Self-hosted marketing entry. Uses the same API, locale selection and safe redirect as the console.
import { api, unwrap } from './api/client'
import { setLocale, t } from './i18n'
import { href } from './router/paths'
import { safeNext } from './pages/login/next'
import { failText } from './ui/fail'

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const dialog = byId<HTMLDialogElement>('landing-login')
const error = byId<HTMLParagraphElement>('login-error')
const form = byId<HTMLFormElement>('landing-login-form')
const username = byId<HTMLInputElement>('login-username')
const password = byId<HTMLInputElement>('login-password')
const passwordToggle = byId<HTMLButtonElement>('login-password-toggle')
const submit = byId<HTMLButtonElement>('login-submit')
const query = new URLSearchParams(location.search)
const en = document.documentElement.lang === 'en'
const next = safeNext(query.get('next') ?? undefined)
const text = (zh: string, english: string) => en ? english : zh
let ready = false
let busy = false
let leaving = false
let opener: HTMLElement | null = null

function setPasswordVisible(visible: boolean) {
  password.type = visible ? 'text' : 'password'
  passwordToggle.setAttribute('aria-pressed', visible ? 'true' : 'false')
  passwordToggle.setAttribute('aria-label', visible ? text('隐藏密码', 'Hide password') : text('显示密码', 'Show password'))
}

function openLogin(event?: Event) {
  event?.preventDefault()
  if (dialog.open) return
  opener = document.activeElement as HTMLElement | null
  dialog.showModal()
  if (!form.hidden) username.focus()
}
addEventListener('pageshow', event => {
  if (event.persisted) location.reload()
})
function closeLogin() {
  if (busy) return
  password.value = ''
  setPasswordVisible(false)
  dialog.close()
  opener?.focus()
}
passwordToggle.addEventListener('click', () => {
  setPasswordVisible(password.type === 'password')
  password.focus()
})
document.querySelectorAll<HTMLElement>('[data-login]').forEach(el => el.addEventListener('click', openLogin))
byId('login-close').addEventListener('click', closeLogin)
dialog.addEventListener('click', event => { if (event.target === dialog) closeLogin() })
dialog.addEventListener('cancel', event => { event.preventDefault(); closeLogin() })
byId('landing-language').addEventListener('click', event => {
  event.preventDefault()
  const url = new URL(location.href)
  url.searchParams.set('lang', en ? 'zh-CN' : 'en')
  try { sessionStorage.setItem('lang', en ? 'zh-CN' : 'en') } catch { /* preference is optional */ }
  if (dialog.open) url.searchParams.set('login', '1')
  location.assign(url)
})
byId('landing-theme').addEventListener('click', () => {
  const root = document.documentElement
  const dark = root.dataset.theme === 'dark' || (!root.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches)
  root.dataset.theme = dark ? 'light' : 'dark'
  try { localStorage.setItem('theme', root.dataset.theme) } catch { /* preference is optional */ }
  dispatchEvent(new CustomEvent('themechange', { detail: root.dataset.theme }))
})

form.addEventListener('submit', async event => {
  event.preventDefault()
  if (busy) return
  if (!ready) {
    try { await setLocale(en ? 'en' : 'zh-CN') } catch { /* login still works without the catalogue */ }
  }
  if (!username.value.trim() || !password.value) {
    error.textContent = t('login.error.empty')
    ;(!username.value.trim() ? username : password).focus()
    return
  }
  busy = true
  submit.disabled = true
  submit.setAttribute('aria-busy', 'true')
  submit.textContent = t('login.submitting')
  error.textContent = ''
  try {
    const person = unwrap(await api.POST('/api/v1/auth/login', {
      body: { username: username.value.trim(), password: password.value },
    }))
    leaving = true
    location.replace(href(person.status === 'pending' ? '/apply' : next))
  } catch (cause) {
    error.textContent = failText(cause, {
      'auth.invalid_credentials': t('login.error.invalid'),
      'auth.locked': t('login.error.locked'),
      'rate.limited': t('login.error.locked'),
      'user.disabled': t('login.error.disabled'),
    })
    password.focus()
  } finally {
    if (!leaving) {
      busy = false
      submit.disabled = false
      submit.removeAttribute('aria-busy')
      submit.textContent = t('login.submit')
    }
  }
})

async function boot() {
  const localeReady = setLocale(en ? 'en' : 'zh-CN')
  const [metadata, person] = await Promise.all([api.GET('/api/v1/meta'), api.GET('/api/v1/me'), localeReady])
  if (person.response.ok && person.data) {
    location.replace(href(person.data.status === 'pending' ? '/apply' : next))
    return
  }
  if (person.response.status !== 401) unwrap(person)
  const methods = unwrap(metadata).login_methods
  form.hidden = !methods.some(method => method.kind === 'local')
  const box = byId('login-methods')
  methods.filter(method => method.kind !== 'local').forEach(method => {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'btn'
    button.textContent = t('login.with', { name: method.name })
    button.addEventListener('click', () => {
      location.assign(`${href(`/api/v1/auth/providers/${encodeURIComponent(method.id)}/start`)}?return_to=${encodeURIComponent(href(next))}`)
    })
    box.append(button)
  })
  ready = true
  if (!methods.length) error.textContent = t('login.none')
  else if (query.has('error')) error.textContent = t('login.error.provider', { code: (query.get('error') ?? '').slice(0, 64) })
  if (query.has('login') || query.has('error') || query.has('next')) openLogin()
}
boot().catch(cause => {
  form.hidden = false
  ready = true
  error.textContent = text('无法加载登录方式，请刷新页面重试。', 'Unable to load sign-in methods. Reload to try again.') + ' ' + failText(cause)
})
