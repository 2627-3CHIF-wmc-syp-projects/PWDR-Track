<style>
    :root {
      /* Colours taken from the PWDR Track mind map */
      --blue: #3b6fe0; --purple: #8b4cf0; --green: #00b85c;
      --orange: #ee8a30; --ice: #8db4f5; --snow: #f1f5fb;
      --r-background-color: #0f1420;
      --r-heading-font: "Segoe UI", system-ui, sans-serif;
      --r-main-font: "Segoe UI", system-ui, sans-serif;
      --r-heading-text-transform: none;
      --r-heading-color: #fff;
      --r-main-font-size: 36px;
    }
    /* Background: night sky over the mountains */
    .reveal-viewport {
      background:
        radial-gradient(ellipse at 20% 0%, rgba(59,111,224,0.28), transparent 55%),
        radial-gradient(ellipse at 90% 100%, rgba(139,76,240,0.22), transparent 55%),
        linear-gradient(180deg, #0c1222 0%, #121a2e 100%);
    }
    .reveal h1, .reveal h2 { font-weight: 800; letter-spacing: -0.03em; }
    .accent {
      background: linear-gradient(90deg, var(--ice), #b9f3d2);
      -webkit-background-clip: text; background-clip: text; color: transparent;
    }
    .muted { color: #9aa3b2; }
    .small { font-size: 0.7em; }
    .reveal .slide-number { background: transparent; color: #6f7a8f; }

    .mountain { display: block; margin: 0 auto 30px; width: 320px; height: auto; }

    /* Cards: frosted glass */
    .cards { display: flex; gap: 24px; justify-content: center; margin-top: 34px; }
    .card {
      flex: 1; text-align: left; padding: 28px 24px; border-radius: 20px;
      background: linear-gradient(160deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02));
      border: 1px solid rgba(255,255,255,0.10);
      box-shadow: 0 12px 30px rgba(0,0,0,0.35), inset 0 3px 0 var(--c, var(--blue));
    }
    .card h3 { margin: 0 0 12px; font-size: 1.05em; color: #fff; text-transform: none; }
    .card p { margin: 0; font-size: 0.7em; color: #c9d0dc; line-height: 1.4; }
    .card .icon {
      font-size: 1.3em; width: 64px; height: 64px; display: grid; place-items: center;
      border-radius: 16px; margin-bottom: 16px;
      background: color-mix(in srgb, var(--c, var(--blue)) 22%, transparent);
    }

    /* Flow: pills */
    .flow { display: flex; align-items: center; justify-content: center; gap: 18px; margin-top: 40px; }
    .flow .step {
      border-radius: 999px; padding: 14px 30px; font-size: 0.75em; font-weight: 600;
      background: color-mix(in srgb, var(--c) 18%, transparent);
      border: 2px solid var(--c);
    }
    .flow .arrow { font-size: 1.2em; color: #5b6578; }

    /* Comparison table */
    .compare {
      width: 94%; margin: 24px auto 0; font-size: 0.55em;
      border-collapse: separate; border-spacing: 0; border-radius: 18px; overflow: hidden;
      background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08);
    }
    .compare th, .compare td { padding: 12px 14px; border-bottom: 1px solid rgba(255,255,255,0.06); text-align: center; }
    .compare th { color: #9aa3b2; font-weight: 600; background: rgba(255,255,255,0.04); }
    .compare th:first-child, .compare td:first-child { text-align: left; padding-left: 24px; }
    .compare tr:last-child td { border-bottom: none; }
    .compare tr.highlight td { background: linear-gradient(90deg, rgba(59,111,224,0.30), rgba(0,184,92,0.18)); }
    .compare .us { color: #fff; font-weight: 800; }
    .yes { color: var(--green); font-weight: 700; } .no { color: #4a5263; }

    .big { font-size: 2.4em; font-weight: 800; line-height: 1.1; letter-spacing: -0.03em; }
</style>

<h1 style="font-size:4em;">PWDR <span class="accent">Track</span></h1>
<p class="muted" style="font-size:1.4em;">A social ski tracker</p>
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
<div class="icon">📍</div><h3>Recordings</h3><p>in a tracking app, separate from everything else</p>
</div>
<div class="card fragment" style="--c:var(--orange)">
<div class="icon">📷</div><h3>Photos</h3><p>somewhere in the camera roll</p>
</div>
<div class="card fragment" style="--c:var(--purple)">
<div class="icon">💬</div><h3>Group chat</h3><p>where the plan and the jokes get lost</p>
</div>
<div class="card fragment" style="--c:var(--green)">
<div class="icon">📈</div><h3>Season</h3><p>no overview of your own progress or your friends' runs</p>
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
<tr><td>Tracking app <span class="muted small">(GPS)</span></td><td class="yes">✔</td><td class="yes">✔</td><td class="no">–</td><td class="no">–</td><td class="no">–</td></tr>
<tr><td>Group chat</td><td class="no">–</td><td class="no">–</td><td class="yes">✔</td><td class="yes">✔</td><td class="no">–</td></tr>
<tr><td>Photo gallery</td><td class="no">–</td><td class="no">–</td><td class="no">–</td><td class="yes">✔</td><td class="no">–</td></tr>
<tr class="fragment highlight"><td class="us">PWDR Track</td><td class="yes">✔</td><td class="yes">✔</td><td class="yes">✔</td><td class="yes">✔</td><td class="yes">✔</td></tr>
</table>
<div class="flow fragment">
<div class="step" style="--c:var(--blue)">first run</div>
<div class="arrow">→</div>
<div class="step" style="--c:var(--orange)">whole ski day</div>
<div class="arrow">→</div>
<div class="step" style="--c:var(--green)">whole season</div>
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
<div class="icon">🎿</div><h3>Record</h3>
<p>Start and stop your ski day with one tap, the app records your route</p>
</div>
<div class="card" style="--c:var(--orange)">
<div class="icon">📊</div><h3>Review</h3>
<p>Route, duration, distance and vertical metres, per day and for the whole season</p>
</div>
<div class="card" style="--c:var(--green)">
<div class="icon">🤝</div><h3>Share</h3>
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
<div class="card" style="--c:var(--green)"><div class="icon">👥</div><h3>Clans</h3><p>your ski crew, up to 10 members</p></div>
<div class="card" style="--c:var(--blue)"><div class="icon">🏔️</div><h3>Weekly ranking</h3><p>vertical metres, kilometres and activities</p></div>
<div class="card" style="--c:var(--orange)"><div class="icon">🖼️</div><h3>Activity image</h3><p>share your day outside the app</p></div>
</div>
<aside class="notes">
Small groups can create a clan with up to ten members and compare themselves in a weekly
ranking by vertical metres, kilometres skied and completed activities. Your day can also be
exported as an image for social media.
</aside>

---

<h2>Your location.<br><span class="accent">Your decision.</span></h2>
<div class="flow">
<div class="step" style="--c:var(--purple)">🔒 Private</div>
<div class="arrow">→</div>
<div class="step" style="--c:var(--blue)">👥 Friends only</div>
<div class="arrow">→</div>
<div class="step" style="--c:var(--green)">🌍 Public</div>
</div>
<p class="fragment muted" style="margin-top:40px;">Every new activity starts <b style="color:#fff">private</b>.</p>
<aside class="notes">
A ski track is location history, so privacy matters. Every new activity is private by default.
You decide whether it stays private, goes to your friends, or becomes public, and the backend
checks these permissions on every single request.
</aside>

---

<svg class="mountain" viewBox="0 0 320 170" style="width:200px" aria-hidden="true">
<polygon points="0,170 120,30 180,100 230,50 320,170" fill="#1f2a3f"/>
<polygon points="120,30 98,56 112,52 122,62 134,48 144,58" fill="var(--snow)"/>
<polygon points="230,50 214,70 226,66 236,74 246,68" fill="var(--snow)"/>
</svg>
<h2>Thank you!</h2>
<p class="muted">Questions?</p>
