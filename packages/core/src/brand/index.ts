// The jobnai look, shared by the web app and the auth server, which renders its
// own pages. Everything here is fixed markup: never put user input into it.

const FUR = "#ffb765";
const SKIN = "#fff0da";
const NAVY = "#111a33";
const CORAL = "#f2735a";
const BLUE = "#8fa8ff";

type Part =
  | "leftDown" | "leftUp" | "rightDown" | "rightUp" | "rightWave" | "holding"
  | "eyes" | "happy" | "smile" | "calm";

const moods = {
  /** Welcome and sign-in */
  hello: { parts: ["leftDown", "rightWave", "eyes", "smile"], look: [6, 1] },
  /** Searching and job details */
  find: { parts: ["leftDown", "eyes", "calm"], look: [5, 2] },
  /** Refining a CV for a job */
  tailor: { parts: ["holding", "eyes", "calm"], look: [3, 10] },
  /** Autopilot is sending applications */
  apply: { parts: ["leftUp", "rightWave", "eyes", "smile"], look: [8, -7] },
  /** Autopilot is on, nothing to do */
  relax: { parts: ["leftDown", "rightDown", "calm"], look: [0, 0] },
  /** Sign-in codes and replies */
  mail: { parts: ["holding", "eyes", "calm"], look: [8, 3] },
  /** Errors and missing pages */
  oops: { parts: ["eyes"], look: [0, -4] },
  /** Interviews and finished tasks */
  yay: { parts: ["leftUp", "rightUp", "happy", "smile"], look: [0, 0] },
} satisfies Record<string, { parts: Part[]; look: [number, number] }>;

export type Mood = keyof typeof moods;

const line = (d: string, color: string, width: number) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const at = (x: number, y: number, turn: number, scale: number, inner: string) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${scale})">${inner}</g>`;
const flip = (inner: string) => `<g transform="matrix(-1 0 0 1 480 0)">${inner}</g>`;
const hand = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="21" fill="${SKIN}"/>`;
const arm = (d: string, x: number, y: number) => line(d, FUR, 34) + hand(x, y);
const paw = (x: number, y: number, turn: number) =>
  at(x, y, turn, 1, `<rect x="-38" y="-34" width="76" height="70" rx="33" fill="${FUR}"/><g opacity=".28">${line("M-13-30v24M13-30v24", NAVY, 5)}</g>`);
const paperPlane = `<g stroke="${NAVY}" stroke-width="3" stroke-linejoin="round"><path d="M-30 4L32-18L8 24L-4 10Z" fill="#fff"/><path d="M32-18L-4 10L-6 25L8 24Z" fill="${BLUE}"/></g>`;
const flying = (x: number, y: number, turn: number, scale: number, delay: number) =>
  at(x, y, turn, scale, `<g class="m-fly" style="animation-delay:${delay}s">${paperPlane}</g>`);
const confetti = (x: number, y: number, turn: number, color: string, delay: number) =>
  `<g class="m-bit" style="animation-delay:${delay}s"><rect x="${x}" y="${y}" width="17" height="10" rx="3" transform="rotate(${turn} ${x + 8} ${y + 5})" fill="${color}"/></g>`;

const armDown = arm("M182 320Q140 338 146 376", 146, 382);
const armUp = arm("M184 322Q108 326 78 268", 74, 258);
const armHolding = arm("M184 320Q142 344 174 366", 180, 366);

/** The mascot as SVG markup. It fills its parent and needs `brandCss` to move. */
export function mascot(mood: Mood) {
  const { look } = moods[mood];
  const parts: Part[] = moods[mood].parts;
  const part = (name: Part, markup: string) => (parts.includes(name) ? markup : "");
  const when = (name: Mood, markup: string) => (mood === name ? markup : "");
  const eye = (x: number) => `<circle cx="${x}" cy="184" r="33" fill="#fff"/>`;
  const pupil = (x: number) =>
    `<circle cx="${x}" cy="184" r="19" fill="${NAVY}"/><circle cx="${x + 7}" cy="176" r="6.5" fill="#fff"/>`;

  return `<svg aria-hidden="true" viewBox="0 26 480 422" width="100%" height="100%" preserveAspectRatio="xMidYMax meet" style="display:block;overflow:visible">
<ellipse cx="240" cy="426" rx="118" ry="13" fill-opacity=".2"/>
${when("apply", flying(420, 96, -14, 1.1, 0) + flying(70, 150, -24, 0.9, 1.2) + flying(424, 190, 4, 0.8, 2.3))}
${when("yay", confetti(60, 150, 24, "#fff", 0) + confetti(112, 66, -30, CORAL, 0.05) + confetti(354, 58, 35, BLUE, 0.02) + confetti(408, 130, -18, "#fff", 0.08) + confetti(34, 214, 60, BLUE, 0.04) + confetti(436, 212, 50, CORAL, 0.1) + confetti(232, 34, 12, "#ffd84d", 0.06))}
<g class="m-body m-${mood}">
<g class="m-tail">${line("M196 384C136 412 58 396 56 340C55 296 112 292 112 330", FUR, 18)}${when("hello", at(72, 292, -18, 1.05, paperPlane))}</g>
<g fill="${SKIN}"><ellipse cx="202" cy="414" rx="33" ry="15"/><ellipse cx="278" cy="414" rx="33" ry="15"/></g>
<path d="M240 262c52 0 76 46 76 92c0 38-28 60-76 60s-76-22-76-60c0-46 24-92 76-92Z" fill="${FUR}"/><circle cx="240" cy="358" r="47" fill="${SKIN}"/>
${part("leftDown", armDown)}${part("leftUp", armUp)}${part("rightDown", flip(armDown))}${part("rightUp", flip(armUp))}${part("rightWave", `<g class="m-wave">${flip(armUp)}</g>`)}
<g fill="${FUR}"><circle cx="126" cy="190" r="37"/><circle cx="354" cy="190" r="37"/></g><g fill="${CORAL}" fill-opacity=".6"><circle cx="126" cy="190" r="20"/><circle cx="354" cy="190" r="20"/></g>
${line("M240 92Q236 64 214 58M240 92Q244 58 268 52", FUR, 16)}
<path d="M240 82c72 0 114 46 114 106s-46 104-114 104s-114-44-114-104s42-106 114-106Z" fill="${FUR}"/>
<path d="M240 144c20-22 84-16 84 38c0 16-6 24-6 36c0 34-34 58-78 58s-78-24-78-58c0-12-6-20-6-36c0-54 64-60 84-38Z" fill="${SKIN}"/>
<g fill="${CORAL}" fill-opacity=".5"><ellipse cx="180" cy="232" rx="14" ry="9"/><ellipse cx="300" cy="232" rx="14" ry="9"/></g>
${part("eyes", `<g class="m-eyes">${eye(202)}${eye(278)}<g class="m-pupils" style="transform:translate(${look[0]}px,${look[1]}px)">${pupil(202)}${pupil(278)}</g></g>`)}
${part("happy", line("M178 192q24-34 48 0M254 192q24-34 48 0", NAVY, 11))}
${when("relax", `<path d="M160 162h160q2 46-34 46q-30 0-38-32h-16q-8 32-38 32q-36 0-34-46Z" fill="${NAVY}" stroke="${NAVY}" stroke-width="8" stroke-linejoin="round"/>${line("M182 176l-8 14M270 176l-8 14", "#fff", 6)}`)}
<path d="M228 214h24q4 0 2 4q-5 9-14 9t-14-9q-2-4 2-4Z" fill="${NAVY}"/>
${part("smile", `<path d="M206 238h68q-3 32-34 32t-34-32Z" fill="${NAVY}" stroke="${NAVY}" stroke-width="5" stroke-linejoin="round"/><path d="M220 262q20-16 40 0q-18 14-40 0Z" fill="${CORAL}"/>`)}
${part("calm", line("M216 242q24 22 48 0", NAVY, 8))}
${when("oops", line("M218 254q22-18 44 0", NAVY, 8) + line("M188 322Q84 292 176 204", FUR, 34) + paw(198, 186, 12) + line("M292 322Q396 306 318 246", FUR, 34) + paw(290, 226, -14))}
${when("mail", at(240, 352, 0, 1, `<rect x="-46" y="-32" width="92" height="64" rx="9" fill="#fff" stroke="${NAVY}" stroke-width="4"/>${line("M-42-26L0 7L42-26", NAVY, 4)}`))}
${when("tailor", at(240, 348, 0, 1, `<rect x="-38" y="-48" width="76" height="96" rx="9" fill="#fff" stroke="${NAVY}" stroke-width="4"/><circle cx="-18" cy="-27" r="9" fill="${CORAL}"/>${line("M0-31h22M0-20h14", NAVY, 5)}${line("M-24-2h48M-24 12h48M-24 26h30", "#aeb7cf", 5)}`))}
${part("holding", armHolding + flip(armHolding))}
${when("tailor", at(312, 336, -52, 1, `<path d="M-34 0l20-10h62v20h-62Z" fill="#ffd84d" stroke="${NAVY}" stroke-width="4" stroke-linejoin="round"/><path d="M-34 0l20-10v20Z" fill="${NAVY}"/>`))}
${when("find", `<circle cx="278" cy="184" r="48" fill="#fff" stroke="${CORAL}" stroke-width="12"/><circle cx="278" cy="184" r="28" fill="${NAVY}"/><circle cx="289" cy="172" r="9" fill="#fff"/>${line("M313 222L346 262", CORAL, 18)}${line("M298 324Q372 326 352 280", FUR, 34)}${hand(346, 264)}`)}
</g></svg>`;
}

/** The mascot's face, used as the logo. `apps/web/src/app/icon.svg` is a copy. */
export const logo = `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="26" height="22" viewBox="0 0 48 41"><g fill="${FUR}"><circle cx="6.5" cy="21" r="6.5"/><circle cx="41.5" cy="21" r="6.5"/><path d="M24 2c13 0 18 8 18 19s-7 19-18 19s-18-8-18-19s5-19 18-19Z"/></g><path d="M24 13c4-5 14-3 14 6c0 3-1 4-1 7c0 6-6 11-13 11s-13-5-13-11c0-3-1-4-1-7c0-9 10-11 14-6Z" fill="${SKIN}"/><g fill="${NAVY}"><circle cx="17.5" cy="20" r="3.6"/><circle cx="30.5" cy="20" r="3.6"/><path d="M18 27h12q-.5 6-6 6t-6-6Z"/></g></svg>`;

/** Contents of the navy `<section class="auth-panel">` beside every auth form. */
export const authPanel = (mood: Mood) => `<div class="auth-logo">${logo}<span>jobnai</span></div>
<div class="auth-mascot"><div>${mascot(mood)}</div></div>
<div><p class="auth-headline">Put your job search on autopilot.</p>
<p class="auth-pitch">See the full details of every job. jobnai tailors your CV to each description, then applies for you.</p></div>`;

/** Styles for `mascot` and for the auth screens on both sides. */
export const brandCss = `
@keyframes m-breathe{50%{transform:translateY(-3px) scaleY(1.012)}}
@keyframes m-blink{0%,93%,100%{transform:scaleY(1)}96.5%{transform:scaleY(.06)}}
@keyframes m-wave{0%,60%,100%{transform:rotate(0)}12%,36%{transform:rotate(13deg)}24%,48%{transform:rotate(-9deg)}}
@keyframes m-sway{50%{transform:rotate(7deg)}}
@keyframes m-fly{0%{transform:translate(-64px,74px) scale(.4);opacity:0}26%,78%{transform:none;opacity:1}100%{transform:translate(64px,-34px);opacity:0}}
@keyframes m-hop{30%{transform:translateY(-22px) scaleY(1.04)}62%{transform:scaleY(.94)}}
@keyframes m-shake{15%,55%{transform:translateX(-12px) rotate(-2.5deg)}35%,75%{transform:translateX(12px) rotate(2.5deg)}}
@keyframes m-jump{35%{transform:translateY(-28px) scaleY(1.05)}70%{transform:scaleY(.92)}}
@keyframes m-pop{from{transform:translate(0,130px) scale(0)}}
.m-body{transform-origin:240px 412px;animation:m-breathe 3.6s ease-in-out infinite}
.m-body.m-oops{animation:m-shake .6s ease-in-out}
.m-body.m-yay{animation:m-jump .7s ease-in-out 3}
.m-body.m-hop{animation:m-hop .38s ease-out}
.m-eyes{transform-origin:240px 184px;animation:m-blink 4.6s infinite}
.m-pupils{transition:transform .16s ease-out}
.m-wave{transform-origin:304px 318px;animation:m-wave 3s ease-in-out infinite}
.m-tail{transform-origin:196px 384px;animation:m-sway 3.2s ease-in-out infinite}
.m-fly{animation:m-fly 3.6s ease-in-out infinite}
.m-bit{animation:m-pop .7s cubic-bezier(.2,.8,.3,1) backwards}
@media (prefers-reduced-motion:reduce){[class^="m-"]{animation:none!important;transition:none!important}}

.auth{min-height:100dvh;display:flex;flex-direction:column;background:#fcfcfd;color:${NAVY};font-family:var(--font-geist-sans,Geist),"Helvetica Neue",Arial,sans-serif;font-size:16px;line-height:1.5;-webkit-font-smoothing:antialiased}
.auth *{box-sizing:border-box}
.auth p,.auth h1{margin:0}
.auth-panel{flex:1 1 auto;min-width:0;padding:24px;display:flex;flex-direction:column;gap:20px;background:${NAVY};color:#fff}
.auth-logo{display:flex;align-items:center;gap:10px;font-size:20px;font-weight:600;letter-spacing:-.02em}
.auth-mascot{position:relative;flex:1 1 auto;min-height:190px}
.auth-mascot>div{position:absolute;inset:0}
.auth-headline{max-width:12em;font-size:28px;line-height:1.06;font-weight:500;letter-spacing:-.035em;text-wrap:balance}
.auth .auth-pitch{max-width:480px;margin-top:10px;color:#b7c0dc;text-wrap:pretty}
.auth-main{min-width:0;padding:36px 24px 40px;display:flex;align-items:center;justify-content:center}
.auth-main>*{width:100%;max-width:384px}
.auth-stack{display:flex;flex-direction:column;gap:28px}
.auth-intro,.auth-field{display:flex;flex-direction:column;gap:10px}
.auth-field{gap:8px}
.auth h1{font-size:32px;line-height:1.12;font-weight:600;letter-spacing:-.03em}
.auth-intro p{color:#555e75;overflow-wrap:anywhere;text-wrap:pretty}
.auth-intro strong{font-weight:500;color:${NAVY}}
.auth-text{align-self:flex-start;display:flex;align-items:center;min-height:44px;margin:-8px 0 -12px;color:${NAVY};font-size:15px;font-weight:500;text-decoration:underline;text-underline-offset:4px}
.auth-text:hover{color:#3b4a7a}
.auth-field label{font-size:14px;font-weight:500}
.auth-input{width:100%;height:52px;padding:0 16px;border:1px solid #8790a6;border-radius:10px;background:#fff;color:${NAVY};font:inherit}
.auth-input::placeholder{color:#666f86;opacity:1}
.auth-help{min-height:22px;font-size:14px;line-height:22px;color:#555e75}
.auth-bad .auth-help{color:#b42318}
.auth-bad .auth-input,.auth-bad .auth-cells span{border-color:#b42318}
.auth-button{width:100%;height:52px;display:flex;align-items:center;justify-content:center;border:0;border-radius:10px;background:${NAVY};color:#fff;font:inherit;font-weight:500;text-decoration:none;cursor:pointer}
.auth-button:hover{background:#26345f}
.auth-outline,.auth-quiet{background:#fff;color:${NAVY}}
.auth-outline{border:1px solid #8790a6}
.auth-quiet{height:48px;margin-top:8px;background:none;font-size:15px}
.auth-outline:hover,.auth-quiet:hover{background:#eef0f5}
.auth-input:focus-visible,.auth-button:focus-visible,.auth-text:focus-visible{outline:3px solid #7f9bff;outline-offset:2px}
.auth-code{position:relative}
.auth-cells{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}
.auth-cells span{height:60px;display:flex;align-items:center;justify-content:center;border:1px solid #8790a6;border-radius:10px;background:#fff;font:500 24px "Geist Mono",Menlo,monospace}
.auth-cells .auth-here{border-color:${NAVY};box-shadow:0 0 0 3px #7f9bff}
.auth-code input{position:absolute;inset:0;width:100%;height:100%;padding:0;border:0;opacity:0;font-size:16px;cursor:text}
.auth-user{display:flex;align-items:center;gap:14px;padding:18px 0;border:solid #d9dde7;border-width:1px 0;font-weight:500}
.auth-user span:first-child{flex:none;width:44px;height:44px;display:flex;align-items:center;justify-content:center;border-radius:10px;background:${FUR};font-size:18px;font-weight:600}
.auth-user span:last-child{min-width:0;overflow-wrap:anywhere}
@media (max-width:899px){.auth-short .auth-mascot{min-height:150px}.auth-short .auth-pitch{display:none}}
@media (min-width:900px){
.auth{flex-direction:row}
.auth-panel{flex:1 1 520px;padding:clamp(24px,4.4vw,56px);gap:clamp(20px,3.4vw,44px)}
.auth-headline{font-size:clamp(26px,3.5vw,46px)}
.auth-main{flex:1 1 380px;padding:36px 24px}
}
`;
