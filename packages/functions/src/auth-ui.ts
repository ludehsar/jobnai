import { html, raw } from "hono/html";
import type { CodeProviderOptions } from "@openauthjs/openauth/provider/code";
import { authPanel, brandCss, logo, mascot, type Mood } from "@jobnai/core/brand";

type Markup = ReturnType<typeof html>;

// `html` escapes every value except the ones marked `raw`, which are our own markup.
async function page(
  title: string,
  mood: Mood,
  content: Markup,
  { status = 200, short = false, script = "" } = {},
) {
  const body = await html`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(logo)}">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@500&display=swap">
<style>body{margin:0}${raw(brandCss)}</style>
</head>
<body>
<div class="auth${short ? " auth-short" : ""}">
<section class="auth-panel" aria-label="jobnai">${raw(authPanel(mood))}</section>
<main class="auth-main">${content}</main>
</div>
<script>${raw(followCursor + script)}</script>
</body>
</html>`;
  return new Response(body.toString(), {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}

// The mascot's eyes follow the cursor
const followCursor = `
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) addEventListener("mousemove", (e) => {
  const aim = (value, max) => Math.max(-max, Math.min(max, value));
  const x = aim((e.clientX / innerWidth - 0.28) * 26, 10), y = aim((e.clientY / innerHeight - 0.4) * 26, 9);
  document.querySelectorAll(".m-pupils").forEach((p) => { p.style.transform = "translate(" + x + "px," + y + "px)"; });
});`;

// Draws the typed digits in the six boxes, and the mascot hops with each one
const codeBoxes = `
const input = document.getElementById("code"), boxes = [...document.querySelectorAll(".auth-cells span")];
let typed = 0;
const draw = () => {
  const here = document.activeElement === input ? Math.min(input.value.length, 5) : -1;
  boxes.forEach((box, i) => { box.textContent = input.value[i] || ""; box.classList.toggle("auth-here", i === here); });
};
input.addEventListener("input", () => {
  input.value = input.value.replace(/[^0-9]/g, "").slice(0, 6);
  draw();
  if (input.value.length === typed) return;
  typed = input.value.length;
  const bad = document.querySelector(".auth-bad");
  if (bad) {
    bad.classList.remove("auth-bad");
    document.getElementById("code-help").textContent = "";
    document.querySelector(".auth-mascot > div").innerHTML = document.getElementById("calm").innerHTML;
  }
  const body = document.querySelector(".m-body");
  body.classList.remove("m-hop");
  body.getBoundingClientRect();
  body.classList.add("m-hop");
});
input.addEventListener("focus", draw);
input.addEventListener("blur", draw);
draw();`;

export const codeScreens: CodeProviderOptions["request"] = async (_req, state, form, error) => {
  if (state.type === "start") {
    const bad = error?.type === "invalid_claim";
    return page(
      "Sign in to jobnai",
      bad ? "oops" : "hello",
      html`<form method="post" class="auth-stack">
<div class="auth-intro">
<h1>Sign in to jobnai</h1>
<p>We’ll email you a six-digit code. If you’re new, the same step creates your account.</p>
</div>
<div class="auth-field${bad ? " auth-bad" : ""}">
<label for="email">Email address</label>
<input id="email" class="auth-input" type="email" name="email" required autofocus autocomplete="email" placeholder="name@example.com" value="${form?.get("email")?.toString() ?? ""}"${bad ? raw(' aria-invalid="true" aria-describedby="email-help"') : ""}>
${bad ? html`<div id="email-help" class="auth-help" role="alert">Enter a full email address, like name@example.com.</div>` : ""}
</div>
<button class="auth-button" name="action" value="request">Email me a code</button>
</form>`,
    );
  }

  const bad = error?.type === "invalid_code";
  const help = bad
    ? "That code doesn’t match. Use the one in our latest email."
    : state.resend
      ? "New code sent. Earlier codes no longer work."
      : "Nothing yet? Check your spam folder.";
  return page(
    "Enter your code",
    bad ? "oops" : "mail",
    html`<div>
<form method="post" class="auth-stack">
<div class="auth-intro">
<h1>Check your inbox</h1>
<p>We sent a code to <strong>${state.claims.email}</strong></p>
<a class="auth-text" href="authorize">Use a different email</a>
</div>
<div class="auth-field${bad ? " auth-bad" : ""}">
<label for="code">Six-digit code</label>
<div class="auth-code">
<div class="auth-cells" aria-hidden="true">${raw("<span></span>".repeat(6))}</div>
<input id="code" name="code" type="text" inputmode="numeric" pattern="[0-9]{6}" title="Six digits" maxlength="6" required autofocus autocomplete="one-time-code" aria-describedby="code-help"${bad ? raw(' aria-invalid="true"') : ""}>
</div>
<div id="code-help" class="auth-help" role="status">${help}</div>
</div>
<button class="auth-button" name="action" value="verify">Sign in</button>
</form>
<form method="post">
<input type="hidden" name="email" value="${state.claims.email}">
<button class="auth-button auth-quiet" name="action" value="resend">Send a new code</button>
</form>
<noscript><style>.auth-cells{display:none}.auth-code input{position:static;height:52px;padding:0 16px;border:1px solid #8790a6;border-radius:10px;opacity:1}</style></noscript>
${bad ? html`<template id="calm">${raw(mascot("mail"))}</template>` : ""}
</div>`,
    { short: true, script: codeBoxes },
  );
};

/** Shown when the browser no longer has the sign-in it started, e.g. after a day. */
export const expiredScreen = () =>
  page(
    "Sign-in expired",
    "oops",
    html`<div class="auth-intro">
<h1>This sign-in has expired</h1>
<p>Go back to jobnai and sign in again to get a new code.</p>
</div>`,
    { status: 400 },
  );
