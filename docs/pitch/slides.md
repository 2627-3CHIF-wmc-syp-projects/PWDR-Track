<style>
    :root {
      /* PWDR Track colour palette (dark mode), see docs/design/COLOR-PALETTE.md */
      --bg: #0B0B0A; --surface: #171716; --surface-2: #242421;
      --hairline: #363632; --outline: #8E8E85;
      --text: #F5F5F0; --text-2: #B8B8AF;
      --accent: #D4F000; --on-accent: #0F0F0F;
      --good: #3FD16F; --warning: #FFA640; --danger: #FF6B5B;
      --blue: #4DA3FF; --red: #FF5A5F;

      /* League Spartan, variable weight */
      --w-light: 300; --w-regular: 400; --w-medium: 500; --w-bold: 600;

      --r-background-color: #0B0B0A;
      --r-heading-font: "League Spartan", system-ui, sans-serif;
      --r-main-font: "League Spartan", system-ui, sans-serif;
      --r-heading-text-transform: none;
      --r-heading-color: #F5F5F0;
      --r-main-color: #F5F5F0;
      --r-main-font-size: 36px;
      --r-heading-font-weight: 500;
    }
    .reveal, .reveal h1, .reveal h2, .reveal h3, .reveal p, .reveal td, .reveal th {
      font-family: "League Spartan", system-ui, sans-serif;
      font-weight: var(--w-light);
    }
    .reveal-viewport { background: var(--bg); }
    .reveal h1, .reveal h2 { font-weight: var(--w-medium); letter-spacing: -0.02em; }
    .accent { color: var(--accent); }
    .muted { color: var(--text-2); }
    .small { font-size: 0.7em; }
    .reveal .slide-number { background: transparent; color: var(--outline); font-weight: var(--w-regular); }

    .mountain { display: block; margin: 0 auto 30px; width: 320px; height: auto; }

    /* Cards */
    .cards { display: flex; gap: 24px; justify-content: center; margin-top: 34px; }
    .card {
      flex: 1; text-align: left; padding: 28px 24px; border-radius: 20px;
      background: var(--surface);
      border: 1px solid var(--hairline);
      box-shadow: inset 0 4px 0 var(--c, var(--accent));
    }
    .card h3 { margin: 0 0 12px; font-size: 1.05em; font-weight: var(--w-medium); color: var(--text); text-transform: none; }
    .card p { margin: 0; font-size: 0.7em; color: var(--text-2); line-height: 1.4; }
    .card .icon {
      width: 64px; height: 64px; display: grid; place-items: center;
      border-radius: 16px; margin-bottom: 16px;
      background: var(--surface-2); color: var(--c, var(--accent));
    }
    /* Single-colour line icons, coloured through currentColor */
    .card .icon svg {
      width: 32px; height: 32px; fill: none; stroke: currentColor;
      stroke-width: 2; stroke-linecap: round; stroke-linejoin: round;
    }

    /* Flow: pills */
    .flow { display: flex; align-items: center; justify-content: center; gap: 18px; margin-top: 40px; }
    .flow .step {
      border-radius: 999px; padding: 14px 30px; font-size: 0.75em; font-weight: var(--w-medium);
      background: var(--surface);
      border: 2px solid var(--c);
    }
    .flow .arrow { font-size: 1.2em; color: var(--outline); }

    /* Comparison table */
    .compare {
      width: 94%; margin: 24px auto 0; font-size: 0.55em;
      border-collapse: separate; border-spacing: 0; border-radius: 18px; overflow: hidden;
      background: var(--surface); border: 1px solid var(--hairline);
    }
    .reveal .compare th, .reveal .compare td { padding: 12px 14px; border: none; text-align: center; }
    .compare th { color: var(--text-2); font-weight: var(--w-medium); background: var(--surface-2); }
    .compare th:first-child, .compare td:first-child { text-align: left; padding-left: 24px; }
    .compare tr.highlight td { background: var(--accent); color: var(--on-accent); }
    .compare .us { font-weight: var(--w-bold); }
    .yes { color: var(--good); font-weight: var(--w-bold); } .no { color: var(--outline); }
    .compare tr.highlight .yes { color: var(--on-accent); }
    .compare .check { width: 1.3em; height: 1.3em; vertical-align: middle; fill: none; stroke: currentColor; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }

    .reveal .big { font-size: 2.4em; font-weight: var(--w-bold); line-height: 1.1; letter-spacing: -0.02em; }
    .reveal h1 { font-weight: var(--w-bold); }
    .reveal .subtitle { font-weight: var(--w-medium); }
</style>

<h1 style="font-size:4em;">PWDR <span class="accent">Track</span></h1>
<p class="muted subtitle" style="font-size:1.4em;">A social ski tracker</p>
<aside class="notes">
Hi, we are presenting PWDR Track, pronounced "Powder Track". It's a social ski tracker for
recreational skiers and small groups of friends.
</aside>

---

<p class="big">Every ski day<br>is worth remembering.</p>
<p class="big fragment muted">Most of it is lost<br>by the evening.</p>
<aside class="notes">
Every ski day with friends is worth remembering: the runs, the views, the moments together.
But by the evening, most of it is already lost, because the day is spread across different apps
and nobody has the full picture.
</aside>

---

<h2>The problem isn't the skiing.<br><span class="accent">It's keeping the day together.</span></h2>
<div class="cards">
<div class="card fragment" style="--c:var(--blue)">
<div class="icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg></div><h3>Recordings</h3><p>in a tracking app, separate from everything else</p>
</div>
<div class="card fragment" style="--c:var(--warning)">
<div class="icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z"/><circle cx="12" cy="13" r="3"/></svg></div><h3>Photos</h3><p>somewhere in the camera roll</p>
</div>
<div class="card fragment" style="--c:var(--red)">
<div class="icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg></div><h3>Group chat</h3><p>where the plan and the jokes get lost</p>
</div>
<div class="card fragment" style="--c:var(--good)">
<div class="icon"><svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg></div><h3>Season</h3><p>no overview of your own progress or your friends' runs</p>
</div>
</div>
<aside class="notes">
Activity recordings, photos, group chats and resort websites all live in different places.
Sharing a complete overview with friends takes several separate steps, and following your own
progress over the season is even harder.
</aside>

---

<h2>Record. Review. Share.<br><span class="accent">In one app.</span></h2>
<table class="compare">
<tr><th></th><th>Record offline</th><th>Day &amp; season stats</th><th>Choose audience</th><th>Photos</th><th>Group ranking</th></tr>
<tr><td>Tracking app <span class="muted small">(GPS)</span></td><td class="yes"><svg class="check" viewBox="0 0 24 24" aria-label="yes"><path d="M20 6 9 17l-5-5"/></svg></td><td class="yes"><svg class="check" viewBox="0 0 24 24" aria-label="yes"><path d="M20 6 9 17l-5-5"/></svg></td><td class="no">–</td><td class="no">–</td><td class="no">–</td></tr>
<tr><td>Group chat</td><td class="no">–</td><td class="no">–</td><td class="yes"><svg class="check" viewBox="0 0 24 24" aria-label="yes"><path d="M20 6 9 17l-5-5"/></svg></td><td class="yes"><svg class="check" viewBox="0 0 24 24" aria-label="yes"><path d="M20 6 9 17l-5-5"/></svg></td><td class="no">–</td></tr>
<tr><td>Photo gallery</td><td class="no">–</td><td class="no">–</td><td class="no">–</td><td class="yes"><svg class="check" viewBox="0 0 24 24" aria-label="yes"><path d="M20 6 9 17l-5-5"/></svg></td><td class="no">–</td></tr>
<tr class="fragment highlight"><td class="us">PWDR Track</td><td class="yes"><svg class="check" viewBox="0 0 24 24" aria-label="yes"><path d="M20 6 9 17l-5-5"/></svg></td><td class="yes"><svg class="check" viewBox="0 0 24 24" aria-label="yes"><path d="M20 6 9 17l-5-5"/></svg></td><td class="yes"><svg class="check" viewBox="0 0 24 24" aria-label="yes"><path d="M20 6 9 17l-5-5"/></svg></td><td class="yes"><svg class="check" viewBox="0 0 24 24" aria-label="yes"><path d="M20 6 9 17l-5-5"/></svg></td><td class="yes"><svg class="check" viewBox="0 0 24 24" aria-label="yes"><path d="M20 6 9 17l-5-5"/></svg></td></tr>
</table>
<div class="flow fragment">
<div class="step" style="--c:var(--blue)">first run</div>
<div class="arrow">→</div>
<div class="step" style="--c:var(--warning)">whole ski day</div>
<div class="arrow">→</div>
<div class="step" style="--c:var(--good)">whole season</div>
</div>
<aside class="notes">
Today you need several tools for this: a tracking app, a group chat, a photo gallery. We combine
recording, statistics, sharing, photos and group comparisons in one app, from your first run to the
end of the season.
</aside>

---

<h2>Our Solution</h2>
<div class="cards">
<div class="card" style="--c:var(--blue)">
<div class="icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/></svg></div><h3>Record</h3>
<p>Start and stop your ski day with one tap, the app records your route</p>
</div>
<div class="card" style="--c:var(--warning)">
<div class="icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg></div><h3>Review</h3>
<p>Route, duration, distance and vertical metres, per day and for the whole season</p>
</div>
<div class="card" style="--c:var(--good)">
<div class="icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4"/><path d="m15.4 6.5-6.8 4"/></svg></div><h3>Share</h3>
<p>Share selected activities with exactly the people you choose</p>
</div>
</div>
<aside class="notes">
PWDR Track brings it all into one place. You record your ski day, review it with daily and
seasonal statistics, and share the activities you want with your friends.
</aside>

---

<h2>Skiing is better together.<br><span class="accent">So is comparing.</span></h2>
<div class="cards">
<div class="card" style="--c:var(--good)"><div class="icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></div><h3>Clans</h3><p>your ski crew, up to 10 members</p></div>
<div class="card" style="--c:var(--blue)"><div class="icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 3 4 8 5-5 5 15H2L8 3Z"/></svg></div><h3>Weekly ranking</h3><p>vertical metres, kilometres and activities</p></div>
<div class="card" style="--c:var(--warning)"><div class="icon"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/></svg></div><h3>Activity image</h3><p>share your day outside the app</p></div>
</div>
<aside class="notes">
Small groups can create a clan with up to ten members and compare themselves in a weekly
ranking by vertical metres, kilometres skied and completed activities. Your day can also be
exported as an image for social media.
</aside>

---

<h2>Your location.<br><span class="accent">Your decision.</span></h2>
<div class="flow">
<div class="step" style="--c:var(--red)">Private</div>
<div class="arrow">→</div>
<div class="step" style="--c:var(--blue)">Friends only</div>
<div class="arrow">→</div>
<div class="step" style="--c:var(--good)">Public</div>
</div>
<p class="fragment muted" style="margin-top:40px;">Every new activity starts <b style="color:var(--text)">private</b>.</p>
<aside class="notes">
A ski track is location history, so privacy matters. Every new activity is private by default.
You decide whether it stays private, goes to your friends, or becomes public, and the backend
checks these permissions on every single request.
</aside>

---

<h2>Thank you!</h2>
<p class="muted">Questions?</p>
