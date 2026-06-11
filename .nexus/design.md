# CSNP Provider Network & Care Management — Design.md

This file is the **single source of truth** for UI design, component recipes, and taste standards for the CSNP (Chronic Condition Special Needs Plan) Provider Network & Care Management cluster. Every worker MUST read and apply these rules before writing code. All specifics (palette, typography, spacing, motion, states, accessibility, component recipes) are **binding** and measurable. If the PRD, HLD, or LLD is silent, this file decides.

---

## 0. Anti-Slop Manifesto

**NEVER ship generic AI UI**:
- No Inter/system-ui on white.
- No purple-to-pink gradients.
- No three-card-centred layouts.
- No shadow-md/rounded-md everywhere.
- No emoji icons.
- No "Get Started" blue buttons.
- No placeholder-only labels.
- No default ease-in-out everywhere.

**Every screen must commit to a clear, intentional aesthetic direction,** reflecting the seriousness and regulatory context of payer operations. For CSNP, the tone is: **modern, editorial, professional, accessible, and pipeline-aligned**.

---

## 1. Typography

### 1.1 Font Pairing

**Expressive display + calm sans body.**
- **Display:** Fraunces (serif, editorial, accessible, pairs well with healthcare context)
- **Body:** Söhne (modern sans, clear, professional)
- **Mono:** Geist Mono (data, code, prices)

**Declare in `src/index.css` as Tailwind v4 tokens:**
```css
:root {
  --font-display: 'Fraunces', serif;
  --font-body: 'Söhne', sans-serif;
  --font-mono: 'Geist Mono', monospace;
}
```

**Never use Inter, Roboto, Arial, or system-ui as primary.**

### 1.2 Typography Scale

| Role      | Tailwind Class                      | Use                                   |
|-----------|-------------------------------------|---------------------------------------|
| Display   | `text-6xl md:text-7xl lg:text-8xl`  | Hero h1, landing headline             |
| H1        | `text-4xl md:text-5xl`              | Section headers                       |
| H2        | `text-2xl md:text-3xl`              | Subsections                           |
| H3        | `text-xl`                           | Card titles, tertiary headers         |
| Body L    | `text-lg leading-relaxed`           | Hero subhead, intro                   |
| Body      | `text-base leading-relaxed`         | Default prose                         |
| Body S    | `text-sm leading-relaxed`           | Meta, captions                        |
| Mono      | `font-mono text-sm tabular-nums`    | Data, prices, IDs                     |

**Weights:**
- Display: `font-semibold` or `font-bold` (`600-700`), `tracking-tight`/`tracking-tighter`.
- Body: `font-normal` (`400`), relaxed line-height.
- Labels: `font-medium` (`500`).

**Line length:**
- Prose: `max-w-prose` or `max-w-[65ch]`.
- Never edge-to-edge paragraphs.

**Accessibility:**
- Heading hierarchy must be sequential (`h1 → h2 → h3`), no skips.
- Data tables: `tabular-nums` for stable columns.

---

## 2. Colour

### 2.1 Palette

**Warm neutrals + one accent.**
- **Neutrals:** Tailwind `stone` ramp.
  - Canvas: `stone-50` (`#FAFAF9`)
  - Surface: `stone-100`/`stone-200`
  - Text: `stone-900` (`#1C1917`)
  - Borders: `stone-200`/`stone-300`
- **Accent:** Emerald (`#10B981`/`emerald-600`) — chosen for healthcare, trust, and vibrancy.

**Define as CSS variables in `src/index.css`:**
```css
:root {
  --color-bg: #FAFAF9;          /* stone-50 */
  --color-surface: #F5F5F4;     /* stone-100 */
  --color-surface-2: #E7E5E4;   /* stone-200 */
  --color-text: #1C1917;        /* stone-900 */
  --color-text-muted: #78716C;  /* stone-500 */
  --color-border: #E7E5E4;      /* stone-200 */
  --color-accent: #10B981;      /* emerald-600 */
  --color-accent-fg: #F0FDF4;   /* emerald-50 */
  --color-success: #059669;     /* emerald-700 */
  --color-warning: #F59E42;     /* orange-500 */
  --color-danger: #DC2626;      /* red-600 */
  --color-focus: #10B981;       /* emerald-600 */
}
```

**Dark Mode:**
- Surfaces drop one tonal step.
- Accent hue stays, but saturation drops 10–15%.
- Contrast is checked separately.

**Contrast (WCAG 2.1 AA):**
- Body text vs background: ≥ 4.5:1
- Large text: ≥ 3:1
- Icons/disabled: ≥ 3:1
- Focus ring vs adjacent: ≥ 3:1

**Functional colour is never the only signal** — error = icon + label, success = check icon.

### 2.2 Forbidden Defaults

- Pure `#000` on pure `#fff`
- Tailwind purple-to-pink gradients
- Ad-hoc hex codes in components (always use tokens)

---

## 3. Spacing & Layout

### 3.1 Spacing Rhythm

**8pt rhythm ONLY** — use Tailwind’s scale.

| Tier     | Token                        | Use                                  |
|----------|------------------------------|--------------------------------------|
| Tight    | `space-y-3` / `gap-3`        | Inside cards, inline meta            |
| Default  | `space-y-6` / `gap-6`        | Between paragraphs, list items       |
| Section  | `space-y-12 py-16 md:py-24`  | Between top-level sections           |
| Hero     | `py-24 md:py-32 lg:py-40`    | Landing hero, only once              |

**Generous default** — add MORE space if unsure.

**Container width:**
- `max-w-6xl px-6 mx-auto` (content)
- `max-w-7xl` (dashboard)

### 3.2 Layout Patterns

**Preferred:**
- Editorial split: grid (`grid-cols-12`), asymmetric (`col-span-7`/`col-span-5`)
- Bento grid: `grid-cols-6`, varied `col-span`
- Hero + sidebar
- Sticky aside
- Magazine: asymmetric overlap, oversized headings

**Banned:**
- Centred stack with three identical feature cards
- Solid `bg-white` hero
- "Trusted by" logo strips with no evidence

---

### 3.3 Hero / Landing Page

**Binding rules:**
- Display headline ≥ `text-6xl md:text-7xl lg:text-8xl`, `tracking-tighter leading-[0.95]`, font-display (Fraunces)
- Asymmetric layout: editorial split, magazine overlap, hero+sticky aside, bento above-the-fold
- Background has depth: gradient mesh (3 stops, large blur), noise overlay, decorative SVG, shader canvas
- One primary CTA only, secondary as ghost link
- Social proof (stat strip, logo wall, pull-quote) above or just after the fold
- Concrete copy: headline names OUTCOME, not product category
- Hero motion staged: title → body → CTA (80–200ms stagger)
- Above-the-fold height: `min-h-[100svh]` (≥700px laptop)
- No explicit scroll cue — next section peeks above the fold

**Banned hero defaults:**
- `bg-gradient-to-r from-purple-500 to-pink-500`
- Centred column with two buttons
- Floating phone mockup
- Emoji in headline
- "AI-powered" as value prop
- Generic stock photo
- Tailwind purple as only accent

---

## 4. Components

### 4.1 Corner Radius Identity

- Modern/editorial: `rounded-2xl` for cards, `rounded-xl` for buttons
- NEVER mix `rounded-md` and `rounded-2xl`

### 4.2 Shadow Scale

| Level | Class                                            | Use            |
|-------|--------------------------------------------------|----------------|
| Flat  | `shadow-none ring-1 ring-stone-200`              | Default cards  |
| Lift  | `shadow-lg hover:shadow-xl transition-shadow`    | Interactive    |
| Modal | `shadow-2xl`                                     | Dialogs        |

### 4.3 Component Recipes

#### Button

```html
<!-- Primary Button -->
<button class="px-5 py-2.5 rounded-xl bg-stone-900 text-stone-50
               hover:bg-stone-800 focus-visible:outline-none
               focus-visible:ring-2 focus-visible:ring-stone-900
               focus-visible:ring-offset-2 transition-colors
               text-sm font-medium active:scale-[0.97]">
  Continue
</button>

<!-- Secondary Button -->
<button class="px-5 py-2.5 rounded-xl ring-1 ring-stone-300
               bg-white hover:bg-stone-50 text-stone-900
               focus-visible:ring-2 focus-visible:ring-stone-900
               focus-visible:ring-offset-2 transition-colors
               text-sm font-medium active:scale-[0.97]">
  Cancel
</button>
```
- Min touch target: 44×44px (`py-2.5`)
- `cursor-pointer`
- Focus ring: `focus-visible:ring-2`
- Disabled: `opacity-50 cursor-not-allowed aria-disabled="true"`
- Loading: spinner + disabled, label remains

#### Input

```html
<label class="block text-sm font-medium text-stone-900 mb-2">Member ID</label>
<input type="text"
       class="w-full rounded-xl bg-white ring-1 ring-stone-200
              focus:ring-2 focus:ring-accent focus:ring-offset-2
              px-4 py-2.5 text-base leading-relaxed
              shadow-sm transition-colors"
       aria-label="Member ID" />
<div class="mt-1 text-sm text-stone-500">Enter masked member ID (e.g., ****1234)</div>
<!-- Error -->
<div class="mt-1 text-sm text-danger flex items-center">
  <svg ... class="w-4 h-4 mr-1" /> Invalid Member ID
</div>
```
- Label above field, helper below
- Error: icon + message below
- Min height: 44px mobile
- `type=` for mobile keyboard (email/tel/number)
- Inline validation on blur

#### Card

```html
<div class="rounded-2xl bg-white p-6 md:p-8
            ring-1 ring-stone-200
            shadow-sm hover:shadow-lg hover:ring-stone-300
            hover:-translate-y-0.5 transition-all duration-200">
  <!-- Card content -->
</div>
```

#### Modal

```html
<div class="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
  <div class="rounded-2xl bg-white shadow-2xl ring-1 ring-stone-200
              p-8 max-w-lg w-full scale-95 opacity-0 animate-modal-in">
    <!-- Modal content -->
  </div>
</div>
```
- Animate scale from `0.96 → 1` + fade
- Backdrop fades to 40–60% opacity

#### Toast

```html
<div class="fixed bottom-6 right-6 bg-stone-900 text-stone-50 px-4 py-3
            rounded-xl shadow-lg ring-1 ring-stone-900/10
            flex items-center gap-3 animate-toast-in"
     aria-live="polite">
  <svg ... class="w-5 h-5 text-accent" />
  <span>Care plan generated successfully</span>
</div>
```
- Slide-in from edge, spring motion
- Auto-dismiss in 3–5s

#### Skeleton

```html
<div class="rounded-2xl bg-stone-100 animate-pulse w-full h-10
            relative overflow-hidden">
  <div class="absolute inset-0 bg-gradient-to-r from-stone-100 via-stone-200 to-stone-100
              animate-shimmer"></div>
</div>
```
- Shimmer overlay for loading

#### Icon (SVG)

- Use Lucide/Heroicons (stroke width 1.5 or 2, consistent)
- Never emoji as structural icon

---

## 5. Motion

### 5.1 Durations & Easing

- Micro: 150–200ms
- Normal: 200–300ms
- Complex: 300–400ms
- Never >500ms
- Enter/reveal: `ease-out` (`cubic-bezier(0.16, 1, 0.3, 1)`)
- Exit/dismiss: `ease-in`
- Never `linear` or default `ease-in-out`

### 5.2 Animate Only `transform` & `opacity`

- No animation of `width`/`height`/`top`/`left`

### 5.3 Stagger & Reduced Motion

- List/grid entrances: 30–50ms stagger
- Wrap all animation with `motion-reduce:` variant

### 5.4 Premier Motion Touches

- Button press scale: `active:scale-[0.97] duration-100`
- Card lift: `hover:-translate-y-0.5 hover:shadow-xl duration-200`
- Hero image ken-burns: `scale(1) → scale(1.04)` over 8–12s
- Number count-up: stat cards animate `0 → final` over 600ms
- Skeleton shimmer: gradient overlay + `animate-pulse`
- Reveal-on-scroll: `opacity-0 translate-y-4 → opacity-100 translate-y-0`
- Underline grow on link hover: gradient underline expands
- Magnetic CTA: tilt 2–4° toward cursor (landing only)
- Carousel/tab indicator: underline slides, not fade
- Toast slide-in: spring from edge, exit faster
- Modal scale-from-trigger: scale + fade
- Input focus halo: `focus:ring-2 ring-accent/40` + border shift
- Disabled crossfade: opacity `1 → 0.5` over 150ms
- Form error shake: `translateX(-4, 4, -4, 0)` over 200ms
- Checkbox/toggle spring: SVG tick draws in, thumb springs
- Drag affordance: item lifts on pointerdown
- Route transitions: crossfade + slide 8px
- Cursor follower: accent dot follows cursor, scales up on hover (optional)
- Marquee/text scroll: slow infinite pill row, pause on hover
- Chart bar grow-in: `height: 0 → final` with stagger
- Theme toggle morph: sun/moon rotates, morphs

**Reduced motion:** All above must wrap with `motion-reduce:transition-none`.

---

## 6. States

Every data-fetching or computing component MUST handle:

| State    | What to render                                              |
|----------|------------------------------------------------------------|
| Loading  | Skeleton matching final shape (≤300ms = no spinner)        |
| Empty    | Friendly heading + explanation + primary CTA               |
| Error    | Heading naming failure + retry + secondary "help" link     |
| Success  | Inline confirmation (toast/check icon/colour flash)        |

Toasts: `aria-live="polite"`, never steal focus.

---

## 7. Accessibility

- Semantic HTML: `<button>`, `<a>`, `<nav>`, `<main>`, never `<div onClick>`
- Icon-only buttons: `aria-label`
- Focus ring visible on EVERY interactive element
- Tab order matches visual order
- Heading hierarchy sequential
- Form errors: `role="alert"` or `aria-live`
- After submit error: focus first invalid field
- Support `prefers-reduced-motion`, dynamic text scaling
- Colour never only signal — pair with icon/text

---

## 8. Responsive

**Breakpoints (Tailwind defaults):**

| Token | Width   | Target              |
|-------|---------|---------------------|
| (default) | 0      | mobile portrait      |
| `sm:`    | 640px   | large phone landscape|
| `md:`    | 768px   | tablet               |
| `lg:`    | 1024px  | small laptop         |
| `xl:`    | 1280px  | desktop              |
| `2xl:`   | 1536px  | large desktop        |

**Mobile-first.** Write mobile rule first, scale up.

- No horizontal scroll on mobile (test at 375px width)
- Container gutters: `px-4 md:px-6 lg:px-8`
- Hero text shrinks: `text-4xl md:text-5xl lg:text-7xl`

---

## 9. Layout vs Page Contract

**ONE file owns layout chrome** (`App.jsx` or `src/layouts/RootLayout.jsx`):
- Renders `<Navbar />`, `<Sidebar />`, `<Footer />`, container, `<Outlet />`
- Page files (`src/pages/**`) render ONLY content, never chrome
- No duplicate navbars, logos, backgrounds, sticky bars
- Custom chrome = separate layout (e.g., `MarketingLayout.jsx`), never inline

---

## 10. Uniqueness Rules

- Stat/metric arrays: unique `label` and `key`
- List rendering: stable unique React `key`
- Route paths: unique
- Sidebar nav items: unique by `to`
- Form field names: unique within form

---

## 11. PII Masking

- All PII fields (SSN, CCID, APPIN, member name, DOB, address): masked/fake
- Never real PII in UI or logs
- Masking examples:
  - Name: 'Jane Doe' → 'Member 1234'
  - SSN: 'XXX-XX-1234'
  - CCID: '****1234'

# Craft — Design Quality Standard (BINDING)

This is the single source of truth for HOW every UI file in this codebase
must look and feel. Every worker reads this before writing markup, styles,
or component code. The rules are concrete and measurable. When the LLD or
PRD is silent on a visual decision, this file decides.

> Goal: ship interfaces that look like a senior designer made them on
> purpose — not interfaces that look like an LLM generated them by default.

---

## 0. Anti-Slop Manifesto

Default LLM output is generic, centred, purple-gradient, Inter on white,
shadow-md, rounded-md, three-card grid. We do not ship that. Every screen
must commit to a clear aesthetic direction (editorial, brutalist,
high-end-agency, soft-luxury, industrial-utilitarian, etc.) and execute
that direction with precision.

If a screen could belong to any AI-generated SaaS demo, it is wrong.

**Banned defaults (do not use unless PRD/design.md overrides explicitly):**

- `font-family: Inter, Roboto, Arial, system-ui` as the brand voice
- purple-to-pink gradients on white backgrounds
- pure `#000` on pure `#fff`
- centred card stack with three feature columns and a CTA at the bottom
- `bg-gradient-to-r from-purple-500 to-pink-500`
- `rounded-md` everywhere
- icon = emoji (🚀 ⚡ 🎨)
- "Get Started" buttons that are just `bg-blue-500 text-white`
- placeholders used as the only label on inputs
- the same animation easing (`ease-in-out`) on everything

---

## 1. Typography (binding)

**Pairing rule:** one display/serif/expressive heading face + one calm
sans body face. Never use a single font for everything.

**Scale (Tailwind tokens — use these, not arbitrary values):**

| Role | Class | Use |
|---|---|---|
| Display | `text-6xl md:text-7xl` | hero h1 once per page |
| H1 | `text-4xl md:text-5xl` | section headers |
| H2 | `text-2xl md:text-3xl` | subsection |
| H3 | `text-xl` | card titles |
| Body L | `text-lg leading-relaxed` | hero subhead, intro |
| Body | `text-base leading-relaxed` | default |
| Body S | `text-sm leading-relaxed` | meta, captions |
| Mono | `font-mono text-sm` | code, data, prices |

**Weights:** display 600-700 with tight tracking (`tracking-tight` /
`tracking-tighter`). Body 400. Labels 500. Never use 800/900 as
default — they shout.

**Line length:** body prose `max-w-prose` or `max-w-[65ch]`. Never
edge-to-edge paragraphs on desktop.

**Line height:** body `leading-relaxed` (1.625). Headings `leading-tight`
(1.25). Never `leading-normal` (1.5) on display type.

**Numbers in data tables / prices / timers:** `tabular-nums` to stop
column jitter.

**Suggested font families** (pick ONE pairing per project, declare in
design.md or the global stylesheet):

- *Editorial* — Fraunces / Söhne (or Inter Tight as cheap fallback)
- *Modern Agency* — Geist / Geist Mono
- *Soft Luxury* — Cormorant Garamond / Manrope
- *Industrial* — Space Grotesk / JetBrains Mono *(use sparingly — overused)*
- *Brutalist* — Archivo Black / IBM Plex Mono

Use Google Fonts or self-host. Add `font-display: swap`.

---

## 2. Colour (binding)

**Palette rule:** ONE expressive accent + ONE warm neutral family +
small set of semantic tokens. Never invent ad-hoc hex values inside
components.

**Neutrals:** prefer `stone` / `slate` / `zinc` warm scales over Tailwind's
default `gray`. Pure `#fff` is too cold — use `stone-50` (`#FAFAF9`) for
canvas and `stone-900` (`#1C1917`) for body text.

**Accent rule:** pick ONE accent hue that carries the brand. Use it
sparingly — links, primary CTA, focus rings, key data points. If every
button is the accent colour, the accent is dead.

**Contrast (non-negotiable):**

- Body text vs background: ≥ 4.5:1
- Large text (≥18pt or 14pt bold): ≥ 3:1
- Icons and disabled text: ≥ 3:1
- Focus ring vs adjacent surface: ≥ 3:1

**Semantic tokens** (declare in the global stylesheet's Tailwind v4 `@theme`
block as `--color-*` tokens — NOT a `tailwind.config.js`; reference through the
generated token utilities, never raw hex inside components):

```
--color-bg          (canvas)
--color-surface     (cards, panels)
--color-surface-2   (elevated)
--color-text        (body)
--color-text-muted  (secondary)
--color-border      (dividers)
--color-accent      (primary CTA, links)
--color-accent-fg   (text on accent)
--color-success
--color-warning
--color-danger
--color-focus       (focus ring)
```

**Dark mode:** design light/dark together. Dark mode is NOT inverted
light mode — desaturate, drop one tonal step on surfaces, keep accent
hue but reduce saturation 10-15%. Test contrast independently.

**Functional colour must never be the only signal.** Error rows also
get an icon + label. Success states also get a check icon. Colour-blind
users exist.

---

## 3. Spacing & Layout (binding)

**8-pt rhythm.** All padding, gap, margin step in 4px / 8px units.
Use Tailwind's spacing scale (`p-4`, `gap-6`, `py-16`) — never raw `px`.

**Section spacing tiers** (pick a tier and stick to it within the page):

| Tier | Token | Use |
|---|---|---|
| Tight | `space-y-3` / `gap-3` | inside cards, inline meta |
| Default | `space-y-6` / `gap-6` | between paragraphs, list items |
| Section | `space-y-12 py-16 md:py-24` | between top-level sections |
| Hero | `py-24 md:py-32 lg:py-40` | landing hero, only once |

**Generous default.** When in doubt, add MORE space. Cramped is the #1
signal of generic AI output.

**Container width:** `max-w-6xl px-6 mx-auto` for content. `max-w-7xl`
for dashboards. Never edge-to-edge text on desktop.

**Layout patterns to prefer over centred-card-on-white:**

1. **Editorial split** — large display text left, body + CTA right,
   asymmetric column widths (e.g. `grid-cols-12` with `col-span-7` / `col-span-5`).
2. **Bento grid** — uneven tiles, 2-3 visual weights per row, varies
   density. Tailwind `grid-cols-6` with `col-span-{2,3,4}` mixes.
3. **Hero + sidebar** — dashboard pattern with persistent left nav,
   content takes the rest.
4. **Sticky aside** — long-form content with `sticky top-24` table of
   contents on the right.
5. **Magazine** — asymmetric overlap, oversized headings break the grid,
   small caption text on the margin.

**Banned layouts:** centred stack with three identical feature cards
under a hero. Use it only if PRD explicitly demands it.

### 3.0 Hero / Landing Page (BINDING — first impression rules)

Landing + hero are the #1 generic-AI-output target. Defaults look the
same across every demo on the internet. Make ours feel intentional.

**Hard rules:**

- **Display type must dominate.** Hero headline ≥ `text-6xl md:text-7xl
  lg:text-8xl` with `tracking-tighter leading-[0.95]`. Bigger than
  feels comfortable. Pair with display/serif face (Fraunces, Inter
  Tight, Söhne, GT Walsheim) — never default sans.
- **Asymmetric, never centred-card.** Use one of:
  1. *Editorial split* — display headline left (`col-span-7`), body +
     CTA + meta right (`col-span-5`). Visual line breaks across the
     grid.
  2. *Magazine* — oversized title overlaps a hero image / GIF / shader
     canvas. Sub-line offset 12-16ch from the title.
  3. *Hero + sticky aside* — long-form lead paragraph centre, persistent
     CTA / TOC stuck to the right (`sticky top-24`).
  4. *Bento above the fold* — title in one tile, social proof / metric
     tiles in others, CTA tile spans 2 columns.
- **One primary CTA only.** Visually loud. Secondary actions read as
  ghost links (`underline-offset-4 hover:underline`), not buttons.
- **Background MUST have depth.** Solid `bg-white` is forbidden. Pick:
  noise/grain overlay, gradient mesh (3 stops, large blur), low-opacity
  decorative SVG (grid / dots / lines), shader canvas (3-5 KB WebGL),
  or animated marquee strip near the top/bottom. Layer transparency
  with `mix-blend-` tasteful.
- **Hero motion (subtle, premium).** On first paint: stagger title
  lines 80ms apart, fade-up body 200ms after, CTA scale-in last. Image
  ken-burns over 8-12s. NEVER: bouncing arrows, parallax scrolling on
  body, autoplay video with sound, looping scale on CTAs.
- **Social proof on the fold.** Logo wall (5-8 grayscale logos, hover
  to colour), or a stat strip (3-4 numbers with `tabular-nums`), or a
  pull-quote with face + name. Never "Trusted by 1000+ teams" with no
  evidence.
- **Concrete copy.** Headline names the OUTCOME, not the product
  category. "Ship docs reviewers actually read" beats "AI-powered docs
  platform". Sub-line gives the proof: who/how. CTA verb leads with
  user action ("Start writing", "Open the demo").
- **Above-the-fold height ≈ 100vh on desktop, ≥ 700px on laptop.** Use
  `min-h-[100svh]` (small viewport) to avoid mobile chrome cutting it.
- **Scroll cue is implied, never explicit.** No bouncing chevron — let
  the next section show 10-15% above the fold and the user infers.

**Section flow below the hero (default — adapt to product):**

1. **Problem framing** (1-paragraph editorial). Italic display quote
   that names the user pain.
2. **Featured value triplet** — three asymmetric cards, NOT three
   identical ones. Different sizes, different content shapes
   (text-only / icon-heavy / metric-heavy).
3. **Demo / product surface** — large hero screenshot or video,
   browser-chrome'd with `rounded-2xl shadow-2xl ring-1 ring-black/5`,
   ideally with annotated callouts.
4. **Logos / social proof** — if not on fold.
5. **Feature deep-dive** — bento grid, 4-6 tiles, varied densities.
6. **FAQ / objection handling** — accordion or 2-column Q&A.
7. **Pricing or final CTA** — generous spacing, single block.
8. **Footer** — multi-column with secondary nav + brand.

**Banned hero defaults (do not ship):**

- `bg-gradient-to-r from-purple-500 to-pink-500` hero banner
- centred 60ch column with title + subtitle + two buttons
- "Get Started" + "Learn More" button pair below dead-centre title
- floating phone mockup in front of a wave / blob SVG
- emoji in headline ("🚀 Build faster")
- "AI-powered" as the primary value proposition
- generic stock photo of a smiling person at a laptop
- the same Tailwind purple as the only accent

**Worker self-check (landing + hero page):**

- [ ] headline ≥ `text-6xl` with tight tracking + display font
- [ ] layout is asymmetric (NOT centred-on-white)
- [ ] background has depth (gradient mesh / grain / pattern / shader)
- [ ] one primary CTA, secondary is ghost link
- [ ] social proof appears above or just after the fold
- [ ] copy names outcome, not product category
- [ ] hero motion is staged on first paint (no scattered bounces)
- [ ] no banned default from the list above

### 3.1 Layout vs Page Contract (BINDING — prevents duplicate chrome)

This is the #1 source of "two header" / "double navbar" bugs when many
workers generate pages in parallel without seeing each other's output.

**Layout chrome is owned by ONE file** — usually `App.jsx`,
`src/layouts/RootLayout.jsx`, or `src/components/Layout.jsx`. That file
renders `<Navbar/>`, `<Sidebar/>`, `<Footer/>`, the page wrapper
container, and `<Outlet/>` (or `{children}`). Page files render ONLY
their own content.

**Hard rules:**

- Page files (anything in `src/pages/**` or `src/routes/**`) MUST NOT
  import or render `<Navbar/>`, `<Header/>`, `<Sidebar/>`, `<Footer/>`,
  or any top-level brand wordmark.
- Page files MUST NOT add their own `min-h-screen` body wrapper, page
  background colour, or full-bleed gradient banner that conflicts with
  the layout's canvas. Pages start from `<main>` content level.
- The layout owns: navigation, auth chrome (avatar/login button),
  background, max-width container, vertical gutters. Pages fill the
  layout's slot — they don't recreate it.
- If a page truly needs custom chrome (marketing landing with no nav),
  it must use a SEPARATE layout (e.g. `MarketingLayout`) declared in
  the router. Never inline duplicate chrome inside a page.
- App.jsx / router setup is responsible for choosing which layout wraps
  which route. Workers writing page files trust the layout is there.

**Worker self-check before complete_job:**

- [ ] No `<Navbar/>`, `<Header/>`, `<Sidebar/>`, `<Footer/>` imported in
      this page.
- [ ] No second wordmark / logo at the top of this page.
- [ ] No full-width sticky bar at `top-0` (that's layout chrome).

### 3.2 Uniqueness Rules (BINDING — prevents duplicate labels / IDs)

Same isolation bug produces duplicate stat cards, duplicate sidebar
items, duplicate route definitions. Enforce uniqueness at construction:

- **Stat / metric arrays** must have unique `label` AND unique `key`.
  If you find yourself listing `["Total Users", "Total Users"]`, STOP —
  recompute from the PRD/LLD spec. Re-read the source to find what the
  second card should actually be (`Active Today`, `New This Week`,
  `Admins`, etc.).
- **List rendering** must use stable unique React keys; never `key={i}`
  for a list whose entries are themselves duplicable.
- **Route paths** declared in `App.jsx` / `router.tsx` must be unique.
  No two `<Route path="/users">` definitions.
- **Sidebar nav items** must be unique by `to` (route target).
- **Form field names** must be unique within a single form.

**Worker self-check before complete_job:**

- [ ] Every array of items I'm rendering has unique labels AND unique
      keys.
- [ ] No two stat cards / nav items / routes share the same label.

---

## 4. Components (binding)

**Corner radius:** pick ONE radius identity per project:
- Editorial / Modern → `rounded-2xl` for cards, `rounded-xl` for buttons
- Brutalist → `rounded-none` everywhere
- Soft / Playful → `rounded-3xl` for cards, `rounded-full` for buttons

Never mix `rounded-md` cards with `rounded-2xl` buttons — that's tell #1.

**Shadow scale** (declare 3 levels max, use consistently):

| Level | Class | Use |
|---|---|---|
| Flat | `shadow-none ring-1 ring-stone-200` | default cards |
| Lift | `shadow-lg hover:shadow-xl transition-shadow` | interactive cards |
| Modal | `shadow-2xl` | dialogs, popovers |

**Borders / rings:** prefer `ring-1 ring-stone-200/80` over heavy
`border-2 border-gray-300`. Hairline rings read more refined.

**Buttons:**

```html
<!-- Primary -->
<button class="px-5 py-2.5 rounded-xl bg-stone-900 text-stone-50
               hover:bg-stone-800 focus-visible:outline-none
               focus-visible:ring-2 focus-visible:ring-stone-900
               focus-visible:ring-offset-2 transition-colors
               text-sm font-medium">
  Continue
</button>

<!-- Secondary -->
<button class="px-5 py-2.5 rounded-xl ring-1 ring-stone-300
               bg-white hover:bg-stone-50 text-stone-900 ...">
  Cancel
</button>
```

- min touch target 44×44px (use `py-2.5` minimum on mobile)
- `cursor-pointer` on every clickable
- visible focus ring on EVERY interactive element (`focus-visible:ring-2`)
- disabled = `opacity-50 cursor-not-allowed` + `aria-disabled="true"`
- loading state = spinner + disabled, never hide the button label

**Inputs:**

- visible label above input (placeholder is NOT a label)
- helper text persistent under input, not just placeholder
- error message below the field, in `text-danger` + icon
- inline validation on blur, never keystroke
- mobile input height ≥ 44px
- semantic `type=` (email/tel/number) for correct mobile keyboard

**Cards:**

```
rounded-2xl bg-white p-6 md:p-8
ring-1 ring-stone-200
hover:ring-stone-300 hover:shadow-lg
transition-all duration-200
```

**Icons:** SVG only (Lucide / Heroicons). Stroke width consistent across
the product (1.5 or 2, pick one). NEVER emoji as structural icons.

---

## 5. Motion (binding)

**Durations:** micro 150-200ms, normal 200-300ms, complex 300-400ms.
Never > 500ms.

**Easing:**
- enter / reveal: `ease-out` (`cubic-bezier(0.16, 1, 0.3, 1)` for spring feel)
- exit / dismiss: `ease-in` (faster — exit ≈ 60-70% of enter duration)
- never `linear` on UI transitions
- never `ease-in-out` as the default (it's the LLM-default tell)

**Property rule:** animate `transform` and `opacity` ONLY. Never
`width` / `height` / `top` / `left` — they cause reflow and jank.

**Hover:** subtle. `hover:scale-[1.02]` on cards, `hover:shadow-lg`
transition, colour shift on buttons. Never bouncy or cartoonish.

**Stagger:** list/grid entrances stagger 30-50ms per item. Use
`animation-delay` or Motion's `delay`.

**Reduced motion:** wrap every animation with
`@media (prefers-reduced-motion: reduce)` → instant transitions, no
parallax. Tailwind has `motion-reduce:` variant — use it.

**No blocking animation.** User can always click through; animation
never holds input.

**Page load:** one orchestrated reveal beats scattered micro-interactions.
Stagger the hero in 3-4 phases on first paint.

### 5.1 Premier Motion — small touches that earn their wage

These are the little, unobvious animations that separate "shipped" from
"premium". Use them — they are cheap, low-risk, and add perceived quality.

- **Button press scale.** `active:scale-[0.97] transition-transform
  duration-100` on every primary button. The pressed state should *feel*
  pressed, not just look pressed.
- **Card lift on hover.** `transition-all duration-200 hover:-translate-y-0.5
  hover:shadow-xl`. Subtle vertical lift > naive shadow change.
- **Image / hero ken-burns.** On the hero image, slow `scale(1) → scale(1.04)`
  over 8-12s with `ease-out`. Brings static photography to life.
- **Number count-up.** Dashboard stat cards count from `0 → final` over
  ~600ms on first paint (use `motion`'s `animate` or a small RAF helper).
- **Skeleton shimmer.** Loading skeletons get a left-to-right gradient
  `animate-pulse` PLUS a slow shimmer overlay — feels alive, not frozen.
- **Reveal-on-scroll.** Section enters with `opacity-0 translate-y-4 →
  opacity-100 translate-y-0` once it crosses viewport. Use
  `IntersectionObserver` or Motion's `whileInView`. Stagger 50ms per child.
- **Underline grow on link hover.** `bg-gradient` underline expands from
  left or center — never the default `underline` toggle.
- **Magnetic CTA.** Buttons on landing/marketing pages tilt 2-4° toward
  the cursor. Motion library: `useMotionValue` + `useTransform`.
- **Carousel/tab indicator.** Active tab underline / dot SLIDES between
  positions (`layoutId` in Motion) instead of fading in-out.
- **Toast slide-in.** Toasts enter from the trigger origin or a screen
  edge with a spring (`stiffness ~ 300, damping ~ 24`), exit faster.
- **Modal scale-from-trigger.** Modals scale from `0.96 → 1` + fade.
  Backdrop fades to ~40-60% black at the same time.
- **Input focus halo.** `focus:ring-2 ring-accent/40` with a 200ms
  transition. Plus a 1px border colour shift. Tells the user where they are.
- **Disabled crossfade.** When a button toggles disabled, opacity slides
  `1 → 0.5` over 150ms — never an instant snap.
- **Form field error shake.** On submit error, the invalid input does a
  4-frame `translateX(-4, 4, -4, 0)` over 200ms. One per submit, not loop.
- **Checkbox / toggle spring.** Checkbox tick draws in (SVG `stroke-
  dashoffset` 0→100), toggle thumb springs across the track. Native HTML
  checkboxes are tell #2 of generic AI UI.
- **Drag affordance.** When draggable, item lifts (`scale-[1.02]
  shadow-2xl`) on `pointerdown`, drops back smoothly on release.
- **Route transitions.** Page navigation crossfades content + slides 8px
  in the navigation direction. 250ms. Never a hard cut.
- **Cursor follower (optional).** On landing / portfolio sites, a
  small accent-colour dot follows the cursor with `lerp` smoothing —
  scales up on interactive hover. Tasteful, not gimmicky.
- **Marquee / text scroll.** Long pill rows of logos / categories move
  horizontally on a slow infinite loop. Pauses on hover.
- **Chart bar grow-in.** Bar charts animate `height: 0 → final` on first
  paint with 50ms stagger. Lines draw with `stroke-dasharray`.
- **Theme toggle morph.** Sun/moon icon rotates and morphs (SVG
  `transition-transform rotate-180`) on theme switch.

**Respect reduced-motion.** Wrap every entry above in
`motion-reduce:transition-none motion-reduce:transform-none` or
equivalent. Honour the user, or be inaccessible.

---

## 6. States (binding — never skip)

Every component that fetches or computes data MUST handle four states.
A blank screen during load is a bug.

| State | What to render |
|---|---|
| **Loading** | Skeleton with same shape as final content (not a centred spinner). For ≤300ms operations, no spinner at all. |
| **Empty** | Friendly heading + one-line explanation + primary CTA to populate. Never an empty `<div>`. |
| **Error** | Heading naming the failure + retry action + secondary "help" link. Never just "Error". |
| **Success** | Inline confirmation (toast / check icon / colour flash). Auto-dismiss in 3-5s. |

Toasts: `aria-live="polite"`, never steal focus.

---

## 7. Accessibility (binding — non-negotiable)

- semantic HTML: `<button>` for buttons, `<a>` for links, `<nav>` for nav,
  `<main>` for main content. Never `<div onClick>`.
- every icon-only button has `aria-label`.
- focus ring visible on EVERY interactive element. Removing it is a bug.
- tab order matches visual order. Test with keyboard only.
- heading hierarchy sequential: h1 → h2 → h3. No skipping.
- form errors use `role="alert"` or `aria-live`.
- after submit error, focus the first invalid field.
- support `prefers-reduced-motion` and dynamic text scaling.
- colour is never the only signal — pair with icon or text.

---

## 8. Responsive (binding)

**Breakpoints** (Tailwind defaults — do not invent new ones):

| Token | Width | Target |
|---|---|---|
| (default) | 0 | mobile portrait |
| `sm:` | 640 | large phone landscape |
| `md:` | 768 | tablet |
| `lg:` | 1024 | small laptop |
| `xl:` | 1280 | desktop |
| `2xl:` | 1536 | large desktop |

**Mobile-first.** Write the mobile rule first, scale up. Never `md:hidden`
to hide critical content.

**No horizontal scroll on mobile.** Test at 375px width.

**Container gutters** widen with breakpoint: `px-4 md:px-6 lg:px-8`.

**Hero text shrinks**: `text-4xl md:text-5xl lg:text-7xl` (do not pin
display sizes at one value).

---

## 9. Final Acceptance Checklist (every worker self-checks)

Before calling `complete_job`, the worker confirms:

- [ ] no banned default in the file (see §0)
- [ ] typography pair declared, scale uses tokens
- [ ] palette uses semantic tokens, no raw hex in component
- [ ] contrast checked (body ≥ 4.5:1, icons ≥ 3:1)
- [ ] 8pt spacing rhythm, no random `gap-[7px]`
- [ ] corner-radius identity consistent with rest of project
- [ ] focus ring on every interactive
- [ ] all four states handled if fetching data (loading/empty/error/success)
- [ ] touch targets ≥ 44px on mobile
- [ ] motion uses transform/opacity only, ≤ 400ms, honours `motion-reduce`
- [ ] no emoji as structural icon
- [ ] tested mental render at 375px and at desktop

If any item fails, fix before completing.

---

*This file is loaded into every `design.md` deterministically. Edit it
here, not inside generated artefacts. Variants live next to it as
`craft_brutal.md`, `craft_editorial.md`, etc., selected via
`CRAFT_VARIANT` env var (default = `craft`).*