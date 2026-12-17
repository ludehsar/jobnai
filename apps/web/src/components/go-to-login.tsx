"use client";

import { useEffect } from "react";

// `/login` leads to the auth server on another domain, so this needs a full page
// load. `redirect()` would have the Next.js router try to fetch it first.
export function GoToLogin() {
  useEffect(() => window.location.replace("/login"), []);

  return (
    <a className="auth-button" href="/login">
      Sign in
    </a>
  );
}
