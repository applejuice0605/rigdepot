// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Rigdepot Authors

package server

import (
	"net/http"
	"net/url"
	"strings"

	"github.com/code2rich/rigdepot/internal/server/httpapi/authnapi"
	"github.com/code2rich/rigdepot/internal/server/webui"
	"github.com/code2rich/rigdepot/web"
)

// webMount builds the handler of the console (Mounts.Web): the files built
// into the program, or, with RGD_WEB_DEV_PROXY, the development server on
// this machine.
func (a *App) webMount() (http.Handler, error) {
	opts := webui.Options{
		Files:         web.FS(),
		BasePath:      a.cfg.BaseURL.Path,
		DefaultLocale: a.cfg.DefaultLocale,
		HSTS:          a.cfg.BaseURL.Scheme == "https",
		DevProxy:      a.cfg.WebDevProxy,
		Log:           a.log,
	}
	switch {
	case opts.DevProxy != nil:
		a.log.Warn("serving the web console from its development server; never do this in production", "web_dev_proxy", opts.DevProxy.String())
	case !web.Built:
		a.log.Info("this program was built without the web console; it serves a page that says how to build it")
	}
	return webui.New(opts)
}

// consoleHome sends a signed-out browser from the console documents to the
// standalone login page once setup is complete. Public documents (login,
// setup, invite, device) and files still go to the web handler. Signed-in
// visits and an unfinished wizard still get the console shell.
func (a *App) consoleHome(web http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet && r.Method != http.MethodHead {
			web.ServeHTTP(w, r)
			return
		}
		if consoleKeepsDocument(r.URL.Path) {
			web.ServeHTTP(w, r)
			return
		}
		if a.consoleSignedIn(r) {
			web.ServeHTTP(w, r)
			return
		}
		if a.settings != nil {
			st, err := a.settings.Setup(r.Context())
			if err != nil || !st.Complete {
				web.ServeHTTP(w, r)
				return
			}
		}
		http.Redirect(w, r, a.consoleLoginURL(r), http.StatusFound)
	})
}

func consoleKeepsDocument(p string) bool {
	switch p {
	case "/", "/index.html":
		return false
	case "/login", "/landing.html", "/landing-en.html", "/setup", "/apply", "/device":
		return true
	}
	if p == "/invite" || strings.HasPrefix(p, "/invite/") {
		return true
	}
	base := p
	if i := strings.LastIndex(p, "/"); i >= 0 {
		base = p[i+1:]
	}
	return strings.Contains(base, ".")
}

func (a *App) consoleLoginURL(r *http.Request) string {
	login := strings.TrimSuffix(a.cfg.BaseURL.Path, "/") + "/login"
	if r.URL.Path == "/" || r.URL.Path == "/index.html" {
		return login
	}
	next := r.URL.Path
	if r.URL.RawQuery != "" {
		next += "?" + r.URL.RawQuery
	}
	return login + "?next=" + url.QueryEscape(next)
}

func (a *App) consoleSignedIn(r *http.Request) bool {
	if a.authn == nil {
		return false
	}
	c, err := r.Cookie(authnapi.SessionCookie)
	if err != nil || c.Value == "" {
		return false
	}
	_, err = a.authn.Session(r.Context(), c.Value)
	return err == nil
}
