---
theme: none
title: AI writes the code, so who writes the proof?
info: |
  E2E testing in AI-assisted development.
  Karate Labs 2nd User Conference, FOST Paris, 3 December 2026.
author: Pier-Jean Malandrino
colorSchema: light
aspectRatio: 16/9
canvasWidth: 1280
transition: fade
mdc: true
drawings:
  persist: false
fonts:
  provider: none
  sans: IBM Plex Sans
  serif: Source Serif 4 Variable
  mono: IBM Plex Mono
exportFilename: who-writes-the-proof
bare: true
---

<div class="absolute top-0 bottom-0 right-0" style="left: 34%"><CoverField /></div>

<div class="relative z-10 h-full flex flex-col justify-between" style="max-width: 560px">
  <div class="label muted">Karate Labs 2nd User Conference · Paris · 03.12.2026</div>
  <div>
    <h1 style="font-size: 68px">AI writes the code,<br>so <em>who writes the proof?</em></h1>
    <div class="label mt-8" style="letter-spacing:.16em">E2E testing in AI-assisted development</div>
  </div>
  <div class="rule-t pt-5 flex gap-10">
    <div>
      <div class="serif" style="font-size: 24px">Pier-Jean Malandrino</div>
      <div class="label muted mt-1">UI Product Strategy & AI Advisor · Karate Labs</div>
      <div class="label muted">CTO · SCUB</div>
    </div>
  </div>
</div>

<!--
[0:00] Title, then straight to the next slide.
Set the contract for the next 20 minutes: numbers first, then what a pipeline can look like, then one conclusion.
(The figure on the right: a lattice of changes, a verification plane sweeping through it. Green proven, red caught, grey never looked at. That is the talk.)
-->

---

<h1>Pier-Jean Malandrino</h1>
<div class="serif mt-2" style="font-size: 30px; line-height: 1.2; color: var(--ink-2)">Software architect &amp; independent researcher</div>

<div class="who">
  <div>
    <div class="role">CTO</div>
    <div class="name">SCUB</div>
    <div class="what">80-person<br>services company</div>
    <img src="/qr/linkedin.svg" alt="QR code: LinkedIn profile">
    <div class="url">in/pier-jean-malandrino</div>
  </div>
  <div>
    <div class="role">Advisor</div>
    <div class="name">Karate Labs</div>
    <div class="what">UI product strategy<br>and AI</div>
    <img src="/qr/karate.svg" alt="QR code: karatelabs.io">
    <div class="url">karatelabs.io</div>
  </div>
  <div>
    <div class="role">Open source</div>
    <div class="name">Docling Studio</div>
    <div class="what">document intelligence<br>for AI agents</div>
    <img src="/qr/docling-studio.svg" alt="QR code: Docling Studio on GitHub">
    <div class="url">scub-france/docling-Studio</div>
  </div>
  <div>
    <div class="role">Open source</div>
    <div class="name">LLVQ-Tetra</div>
    <div class="what">2-bit LLM weights,<br>in Rust</div>
    <img src="/qr/llvq-tetra.svg" alt="QR code: LLVQ-Tetra on GitHub">
    <div class="url">pjmalandrino/llvq-tetra</div>
  </div>
</div>

<style>
.who { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); column-gap: 36px; margin-top: 34px; }
.who > div { border-top: 2px solid var(--ink); padding-top: 14px; }
.who .role { font-family: var(--mono); font-size: 18px; font-weight: 600; line-height: 1.2; letter-spacing: .08em; text-transform: uppercase; color: var(--ink); }
.who .name { font-family: var(--serif); font-size: 40px; font-weight: 450; line-height: 1.1; letter-spacing: -.025em; white-space: nowrap; margin-top: 8px; }
.who .what { font-family: var(--serif); font-size: 21px; line-height: 1.25; color: var(--ink-2); margin-top: 8px; }
.who img { display: block; width: 100%; aspect-ratio: 1; margin-top: 18px; }
.who .url { font-family: var(--mono); font-size: 14px; line-height: 1.2; color: var(--ink-2); white-space: nowrap; margin-top: 10px; }
</style>

<!--
[0:30] Thirty seconds, no more. CTO of SCUB, an 80-person services company. Advisor at Karate Labs on UI product strategy and AI, so I am not neutral, say it.
Docling Studio: the open source project I started, built with coding agents. That is where the question of this talk comes from.
LLVQ-Tetra: 2-bit quantization of LLM weights, in Rust. One sentence, do not explain the Leech lattice.
Leave the QR codes up a few seconds: LinkedIn, Karate Labs, then the two repos.
-->

---

<h1>One year on GitHub.</h1>

<div class="absolute" style="left: 40px; right: 40px; top: 150px; bottom: 120px"><GrowthBars /></div>

<div class="src">GitHub, Octoverse 2026 · 12 months to 30 Sept. · 2025 dashed, 2026 solid</div>

<!--
[1:00] Platform data, not a survey. The previous year grew by roughly a quarter to a third. This year everything is close to three times bigger.
Commits 12.9B to 34.3B. Merged PRs 538M to 1.3B. CI jobs 14.0B to 45.4B.
Keep the CI number in mind, it comes back when we talk about the Infra seat.
-->

---
clicks: 1
---

<div class="absolute top-0 bottom-0" style="left: 46%; right: 0"><AgentSphere /></div>

<div class="relative z-10" style="max-width: 560px">
  <h1>Agents now open<br>the pull requests.</h1>
  <div class="mt-14 flex items-end gap-6">
    <div class="tint-blue" style="font-size: 190px; line-height: .85"><CountUp :to="$clicks >= 1 ? 40 : 17" :duration="1.6" /><span class="num" style="font-size: 110px">%<span v-if="$clicks >= 1">+</span></span></div>
  </div>
  <div class="label mt-5">of pull requests started by an agent</div>
  <div class="mt-6 flex gap-8 mono" style="font-size: 14px">
    <span :class="$clicks >= 1 ? 'muted' : ''">● 03.2026 · 17%</span>
    <span :class="$clicks >= 1 ? 'tint-blue' : 'muted'">● 09.2026 · 40%+</span>
  </div>
  <div v-click="1" class="mt-10 rule-t pt-4 flex items-baseline gap-4">
    <span class="num" style="font-size: 54px">110M</span><span class="label">agent PRs · September alone</span>
  </div>
</div>

<div class="src">GitHub, Octoverse 2026</div>

<!--
[2:30] Six months. That is the speed of the shift. This is not autocomplete any more, it is agents opening the change themselves.
Click: from 17% in March to over 40% in September. 110 million of them in September alone.
-->

---
clicks: 1
---

<h1>More code per developer,<br>in bigger pieces.</h1>

<div class="grid mt-24" style="grid-template-columns: 1fr 1fr; gap: 0">
  <div class="pr-12">
    <div class="num tint-blue" style="font-size: 200px; line-height: .85">×<CountUp :to="3.5" :from="1" :decimals="1" /></div>
    <div class="label mt-8">code per developer · 12 months</div>
  </div>
  <div class="pl-12 rule-l">
    <div class="num tint-blue" style="font-size: 200px; line-height: .85">×<CountUp :to="1.8" :from="1" :decimals="1" :delay="0.3" /></div>
    <div class="label mt-8">size of a pull request</div>
  </div>
</div>

<div v-click="1" class="mt-14 serif" style="font-size: 38px">Bigger pieces <em class="tint-red">to review.</em></div>

<div class="src">Greptile, State of AI Coding Q2 2026 (vendor data) · DX sees the same trend</div>

<!--
[3:30] Lines changed per developer: 6,032 to 20,972 in twelve months, ×3.5. Median PR: 68 to 122 lines, ×1.8. DX sees the same, 44 to 72.
Say it out loud: lines of code is a debatable metric, and Greptile measures its own customers. But it points the same way as GitHub.
Oral only: Google says 75% of its new code is now AI-generated (Pichai, April 2026, as reported by the press), up from 25% in October 2024.
Click: bigger pieces to review. Keep that in mind, the review numbers come two slides later.
-->

---
bare: true
---

<div class="absolute" style="left: 38%; right: -60px; top: 40px; bottom: 20px"><CostSurface /></div>

<div class="relative z-10 h-full flex flex-col justify-center" style="max-width: 520px">
  <h1 style="font-size: 104px; line-height: .95">Code got<br><em>cheap.</em></h1>
  <div class="label mt-10">Writing it is no longer the constraint.</div>
</div>


<!--
[4:30] Pause here. This is the hinge of the talk. Everything we organised around, estimates, prioritisation, cutting scope, assumed code was the expensive part.
-->

---
clicks: 1
---

<h1>Throughput is up. <span v-click="1" class="tint-red">So is everything else.</span></h1>

<div class="absolute" style="left: 0; right: 0; top: 140px; bottom: 60px"><ScaleBalance /></div>

<div class="src">Faros, AI Engineering Report 2026 · 22,000 developers (vendor data) · cube size = level vs before</div>

<!--
[5:30] Left pan: what we wanted. +66% epics completed per developer, +34% task throughput. Let the room enjoy it.
Click: the costs drop in. +243% incidents per pull request, +54% bugs per developer, median review time ×5, +31% pull requests merged with no review. The balance tips.
Exact figures: +33.7% task throughput, +242.7% incidents-to-PR ratio. Faros is a vendor, name it.
The last two cubes are the ones that matter for us: review takes five times longer, and more changes skip it entirely.
-->

---

<h1>Two more signals, same direction.</h1>

<div class="grid mt-24" style="grid-template-columns: 1fr 1.25fr 1fr; gap: 0">
  <div class="pr-10">
    <div class="label muted">DORA 2025</div>
    <div class="mt-8 flex items-center gap-5"><span class="num tint-blue" style="font-size: 84px">↑</span><div><div class="serif" style="font-size: 30px">throughput</div><div class="label muted">AI now improves it</div></div></div>
    <div class="mt-4 flex items-center gap-5"><span class="num tint-red" style="font-size: 84px">↑</span><div><div class="serif tint-red" style="font-size: 30px">instability</div><div class="label muted">AI still increases it</div></div></div>
  </div>
  <div class="px-10 rule-l">
    <div class="label muted">refactoring (moved code)</div>
    <div class="mt-4"><Slope :from="21" :to="3.8" from-label="21%" to-label="3.8%" from-year="2022" to-year="2026" :max="24" /></div>
  </div>
  <div class="pl-10 rule-l">
    <div class="label muted">duplicated code, since 2023</div>
    <div class="num tint-red mt-8" style="font-size: 120px">+<CountUp :to="81" :delay="0.4" />%</div>
  </div>
</div>

<div class="src">Google DORA 2025 (survey) · GitClear 2026 (vendor data)</div>

<!--
[7:00] DORA is a survey, GitClear is vendor telemetry. Different methods, same picture: we add fast, we consolidate less, stability pays.
-->

---

<h1>We produce changes faster<br>than we can <em>verify</em> them.</h1>

<div class="grid mt-8" style="grid-template-columns: 300px 1fr; gap: 56px; align-items: end">
  <div class="pb-8">
    <div class="num tint-red" style="font-size: 150px">#1</div>
    <div class="label mt-4">bottleneck named by devs and leaders</div>
    <div class="serif mt-3" style="font-size: 26px; line-height: 1.25">reviewing and validating<br>AI-generated code</div>
  </div>
  <div><GapChart /></div>
</div>

<div class="src">Qodo, State of AI Code Quality 2026 (vendor survey) · chart is schematic</div>

<!--
[8:30] This is the problem statement. Not "AI writes bad code". The verification step was sized for human-speed output and nobody resized it.
-->

---
bare: true
---

<div class="h-full flex items-center gap-16">
  <div class="num tint-blue" style="font-size: 300px; line-height: .8">§2</div>
  <div class="rule-l pl-12">
    <h1 style="font-size: 64px">What an agentic<br>pipeline can look like.</h1>
    <div class="mt-8 flex items-baseline gap-4"><span class="num" style="font-size: 64px">4</span><span class="label">seats · 1 human upstream</span></div>
  </div>
</div>

<!--
[9:00] Be explicit: this is the blueprint we are setting up, not a production report. I come back to that.
-->

---
clicks: 4
---

<h1>Four seats.</h1>

<div class="absolute" style="left: 0; right: 0; top: 130px; bottom: 90px"><SeatsPipeline /></div>

<div v-click="3" class="absolute label" style="left: 80px; right: 80px; bottom: 64px; text-align: center; font-size: 14px">
  <span class="tint-violet">Engineering</span> and <span class="tint-green">QA</span> read the same source, at the same time.
</div>

<!--
[9:30] One click per seat. The four seats are the four trades of a project team.
A human still does discovery. Product turns it into a PRD and stories.
Engineering and QA are side by side, not one after the other. That is the point of the drawing.
Infra: remember the 45 billion CI jobs.
-->

---

<h1>Four seats, four contracts.</h1>

<div class="mt-16">
<table class="contracts">
  <thead><tr><th style="width: 22%">Seat</th><th style="width: 30%">Reads</th><th>Produces</th></tr></thead>
  <tbody>
    <tr><td class="seat tint-sky">Product</td><td class="mono">PM discovery</td><td>PRD · user stories · board</td></tr>
    <tr><td class="seat tint-violet">Engineering</td><td class="mono">user stories</td><td>design · code · review · pre-release audit</td></tr>
    <tr class="hl"><td class="seat tint-green">QA</td><td class="mono tint-green"><b>the PRD or the OpenAPI spec</b></td><td>acceptance tests · campaigns per delivery</td></tr>
    <tr><td class="seat tint-amber">Infra</td><td class="mono">what is about to ship</td><td>environments · CI capacity · deploy · rollback</td></tr>
  </tbody>
</table>
</div>

<style>
.contracts td { font-size: 21px; }
.contracts .seat { font-family: var(--serif); font-size: 28px; font-weight: 520; }
.contracts td.mono { font-size: 16px; padding-top: 22px; }
.contracts tr.hl td { background: rgba(11, 138, 98, .07); }
.contracts tr.hl td:first-child { box-shadow: inset 3px 0 0 var(--green); padding-left: 14px; }
</style>

<!--
[12:00] What each seat reads matters more than what it produces. Look at the QA line: it reads the PRD, or the OpenAPI contract for an API. Never the code.
[TO CONFIRM, PJ] The Infra line is a proposal, its scope is not settled in the blueprint.
-->

---
clicks: 1
---

<h1>So who writes the proof?</h1>
<div class="serif mt-3" style="font-size: 34px; color: var(--ink-2)">Not the seat that wrote the code.</div>

<div class="mt-20"><ProofLanes /></div>

<!--
[13:30] This is the answer to the title, keep it short. If the seat that writes the code also writes the tests, a green build tells you the code agrees with itself.
Row 1: same seat writes code and tests. Green only means the code agrees with itself.
Click: the QA seat writes tests from the PRD, or from the OpenAPI spec, and runs them end to end against the real UI and API. Green now means the product does what was asked.
-->

---
clicks: 1
---

<h1>Equip the engineering seat.</h1>

<div class="grid mt-20" style="grid-template-columns: 460px 1fr; gap: 64px; align-items: center">
  <div>
    <div class="num tint-violet" style="font-size: 190px; line-height: .85">−<CountUp :to="85" :delay="0.5" :duration="1.6" />%</div>
    <div class="label mt-6">development time</div>
  </div>
  <div><Shrink :to="15" /></div>
</div>

<div v-click="1" class="mt-14 serif" style="font-size: 38px">The bottleneck moves to <em class="tint-green">verification.</em></div>

<div class="src">Our field observation, teams with a properly tooled engineering seat · not a published study</div>

<!--
[14:30] What we see on teams where the engineering seat is properly equipped: development time down about 85%.
[TO CONFIRM, PJ] Scope of the figure: which teams, which period, how it was measured. Say it is our observation, not a study.
Click: when building takes a fraction of the time, verification is what is left. That is the next slide.
-->

---
clicks: 1
---

<h1>Why the QA seat sets the pace.</h1>

<div class="grid grid-cols-2 mt-8" style="gap: 0">
  <div class="pr-10">
    <div class="label tint-red rule-b pb-2">Without it · one human gate</div>
    <div class="flex gap-8 mt-3 items-baseline">
      <span><span class="num tint-red" style="font-size: 44px">×5</span> <span class="label muted ml-1">review time</span></span>
      <span><span class="num tint-red" style="font-size: 44px">+31%</span> <span class="label muted ml-1">merged unreviewed</span></span>
    </div>
    <QueueSim mode="human" />
  </div>
  <div v-click="1" class="pl-10 rule-l">
    <div class="label tint-green rule-b pb-2">Should be designed for · tests from the spec</div>
    <div class="flex gap-8 mt-3 items-baseline">
      <span><span class="num tint-green" style="font-size: 44px">every</span> <span class="label muted ml-1">change tested</span></span>
      <span><span class="num tint-green" style="font-size: 44px">∝</span> <span class="label muted ml-1">scales with volume</span></span>
    </div>
    <QueueSim mode="lanes" />
  </div>
</div>

<div class="src">Faros 2026 (left figures) · simulation is schematic, same arrival rate on both sides</div>

<!--
[15:00] Left side is measured (Faros): review takes five times longer, more changes merge with no review at all. Right side is what it should be designed for, not something we measured.
Every change meets acceptance tests written from the PRD. Humans read the intent and the evidence, not every line. Verification scales with the volume, like the code does.
The volume is not going down. The only question is which part of the pipeline absorbs it.
-->

---
clicks: 2
---

<h1>QA is no longer a luxury.</h1>

<div class="mt-8"><Inversion /></div>

<div v-click="2" class="mt-8 text-center">
  <span class="serif" style="font-size: 44px; font-weight: 520">Agentic QA is the only way to <em class="tint-green">keep the pace.</em></span>
</div>


<!--
[17:30] Slow down. When code was expensive, every hour went to building, we could not afford anything else, QA was the first thing we cut.
Click: now that code is cheap, a feature can be built on demand, we cannot afford not to ship it. Verification is the scarce resource.
Click: last line. Then stop talking.
-->

---
bare: true
---

<div class="h-full flex flex-col justify-between">
  <div>
    <h1 style="font-size: 120px">Thank you.</h1>
    <div class="serif mt-6" style="font-size: 26px">Pier-Jean Malandrino <span class="muted">· Karate Labs · SCUB</span></div>
    <div class="label mt-8">My QA seat: <span class="tint-green">Karate Agent</span> <span class="muted">· other tools can fill it</span></div>
  </div>
  <div class="rule-t pt-5 flex items-baseline gap-8">
    <span class="num tint-blue" style="font-size: 64px">14:00</span>
    <div>
      <div class="label muted">The conversation continues · this room · panel</div>
      <div class="serif" style="font-size: 30px; font-style: italic">“Nobody read this code. Ship it?”</div>
    </div>
  </div>
</div>

<!--
[19:00] One line: for the QA seat, I use Karate Agent. It is what I know, other tools can fill the same seat. What matters is the seat, not the brand.
Questions until 11:55.
-->

---

<h1>Sources.</h1>

<ol class="refs mt-8">
  <li><b>GitHub</b>, Octoverse 2026, 28 Oct. 2026 · <a href="https://github.blog/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/">github.blog</a></li>
  <li><b>Greptile</b>, The State of AI Coding, Q2 2026, 2 Jul. 2026 · <a href="https://www.greptile.com/reports/state-of-ai-coding">greptile.com</a> <span class="muted">· vendor</span></li>
  <li><b>DX</b>, AI-authored code has nearly doubled, but so has PR size, 2026 · <a href="https://getdx.com/blog/ai-authored-code-has-nearly-doubled/">getdx.com</a> <span class="muted">· vendor</span></li>
  <li><b>Google</b>, Sundar Pichai at Cloud Next, 22 Apr. 2026 · 75% of new code, as reported by the press</li>
  <li><b>Faros</b>, AI Engineering Report 2026: The Acceleration Whiplash · <a href="https://www.faros.ai/research/ai-acceleration-whiplash">faros.ai</a> <span class="muted">· vendor</span></li>
  <li><b>Google DORA</b>, State of AI-assisted Software Development 2025 · <a href="https://dora.dev">dora.dev</a></li>
  <li><b>GitClear</b>, The Maintainability Gap: AI Code Quality in 2026, Jun. 2026 · <a href="https://gitclear.com/the_ai_code_quality_maintainability_gap">gitclear.com</a> <span class="muted">· vendor</span></li>
  <li><b>Qodo</b>, 2026 State of AI Code Quality · <a href="https://www.qodo.ai/state-of-ai-code-quality-report/">qodo.ai</a> <span class="muted">· vendor</span></li>
</ol>

<div class="src">Vendor figures come from their own customers or surveys.</div>

<style>
.refs { list-style: none; counter-reset: r; padding: 0; margin: 0; columns: 1; }
.refs li { counter-increment: r; position: relative; font-size: 17px; padding: 9px 0 9px 52px; border-top: 1px solid var(--rule); }
.refs li::before { content: '[' counter(r) ']'; position: absolute; left: 0; top: 12px; font-family: var(--mono); font-size: 13px; color: var(--blue); }
</style>
