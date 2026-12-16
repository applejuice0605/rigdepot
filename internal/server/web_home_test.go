// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Rigdepot Authors

package server

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/code2rich/rigdepot/internal/server/httpapi/authnapi"
)

func TestConsoleHomeRedirectsSignedOutBrowsersAfterSetup(t *testing.T) {
	f := newAPI(t, true)
	web, err := f.app.webMount()
	if err != nil {
		t.Fatal(err)
	}
	f.app.mounts.Web = web
	h := f.app.Handler()

	get := func(path, user string) *httptest.ResponseRecorder {
		t.Helper()
		req := httptest.NewRequest(http.MethodGet, path, nil)
		if user != "" {
			req.AddCookie(&http.Cookie{Name: authnapi.SessionCookie, Value: testSession(user)})
		}
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, req)
		return rec
	}

	if rec := get("/", ""); rec.Code != http.StatusOK {
		t.Fatalf("unsigned root before setup: %d %s", rec.Code, rec.Body.String())
	}

	if rec, _ := f.do(t, http.MethodPost, "/api/v1/setup/complete", testAdmin, "", nil); rec.Code != http.StatusNoContent {
		t.Fatalf("complete setup: %d %s", rec.Code, rec.Body)
	}

	rec := get("/", "")
	if rec.Code != http.StatusFound || rec.Header().Get("Location") != "/login" {
		t.Fatalf("unsigned root after setup: %d %q", rec.Code, rec.Header().Get("Location"))
	}
	if rec := get("/index.html", ""); rec.Code != http.StatusFound || rec.Header().Get("Location") != "/login" {
		t.Fatalf("unsigned index.html: %d %q", rec.Code, rec.Header().Get("Location"))
	}
	if rec := get("/catalog", ""); rec.Code != http.StatusFound || rec.Header().Get("Location") != "/login?next=%2Fcatalog" {
		t.Fatalf("unsigned catalog: %d %q", rec.Code, rec.Header().Get("Location"))
	}
	if rec := get("/keys", ""); rec.Code != http.StatusFound || rec.Header().Get("Location") != "/login?next=%2Fkeys" {
		t.Fatalf("unsigned keys: %d %q", rec.Code, rec.Header().Get("Location"))
	}
	for _, path := range []string{"/login", "/setup", "/apply", "/device", "/invite/abc-123"} {
		if rec := get(path, ""); rec.Code != http.StatusOK {
			t.Fatalf("public document %s: %d", path, rec.Code)
		}
	}
	if rec := get("/assets/console.js", ""); rec.Code == http.StatusFound {
		t.Fatalf("asset request redirected to login")
	}
	signed := get("/", testAdmin)
	if signed.Code != http.StatusOK || !strings.Contains(signed.Body.String(), "<html") {
		t.Fatalf("signed-in root: %d %s", signed.Code, signed.Body.String())
	}
	signedCatalog := get("/catalog", testAdmin)
	if signedCatalog.Code != http.StatusOK || !strings.Contains(signedCatalog.Body.String(), "<html") {
		t.Fatalf("signed-in catalog: %d %s", signedCatalog.Code, signedCatalog.Body.String())
	}

	f.app.cfg.BaseURL.Path = "/rigdepot"
	h = f.app.Handler()
	req := httptest.NewRequest(http.MethodGet, "/rigdepot/", nil)
	rec = httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	if rec.Code != http.StatusFound || rec.Header().Get("Location") != "/rigdepot/login" {
		t.Fatalf("prefixed root: %d %q", rec.Code, rec.Header().Get("Location"))
	}
	req = httptest.NewRequest(http.MethodGet, "/rigdepot/catalog", nil)
	rec = httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	if rec.Code != http.StatusFound || rec.Header().Get("Location") != "/rigdepot/login?next=%2Fcatalog" {
		t.Fatalf("prefixed catalog: %d %q", rec.Code, rec.Header().Get("Location"))
	}
}
