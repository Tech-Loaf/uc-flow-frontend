# DESIGN.md

The visual system of the **UC-Flow** frontend (**University of the Cordilleras Research & Innovation SuperAgent Harness**, built on DeerFlow 2.0), as it ships today. It records what the code already does so new UI matches it. The source of truth stays in code: tokens in `src/styles/globals.css`, branding primitives in `src/components/branding/uc-brand.tsx`, and UI primitives in `src/components/ui/`. When this file and the code disagree, fix one of them in the same change.

## Surfaces

The app has three surfaces that share one UC institutional token set:

| Surface            | Routes                             | Character                                                                                                                  |
| ------------------ | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Workspace (app UI) | `/workspace/*`, `/login`, `/setup` | Dense, calm, research-focused. UC Forest Green primary actions, Heritage Gold status accents, and tabbed artifact viewing. |
| Docs               | `/[lang]/docs/*` (Nextra 4)        | Reading-first. Nextra theme with the UC-Flow `Header` in place of Nextra's navbar.                                         |
| Landing and blog   | `/`, `/blog/*`                     | Crisp White + UC Forest Green + Heritage Gold editorial theme with full dark-mode support via `--df-*` and `--uc-*` tokens. |

## Color & Theme Policy

- **Default Theme:** **Light Mode** (`defaultTheme="light"`, `enableSystem={false}` in `src/app/layout.tsx`) with an instant **Dark Mode toggle** in the landing header, workspace sidebar header, and Appearance settings (`next-themes` with `attribute="class"`). Every new component must be checked in both Light and Dark modes.
- **UC Institutional Brand Palette:** Defined on `:root` and `.dark` in `src/styles/globals.css` and mapped into Tailwind CSS v4 via `@theme inline` (`bg-background`, `text-foreground`, `bg-primary`, `border-border`, ...):
  - **Primary — UC Forest Green:** `#0B4A23` (light) / `#2DA65C` & `#167A3D` (dark) for primary CTAs, active tabs, sidebar accents, and completed states.
  - **Secondary / Institutional Accent — UC Heritage Gold:** `#D4AF37` / `#B48D18` (light) and `#E8C149` (dark) via `--uc-gold`, `--uc-gold-strong`, and `--uc-gold-soft` for institutional badges (`UC`, `Zero Data Egress`), active/running sandbox pills, and crest accents.
  - **Neutrals — Crisp White & Cordillera Charcoal:** Cool-tinted off-white canvas (`#FAFCFA` / `#FFFFFF` cards) in Light Mode; deep Cordillera obsidian (`#101713` / `#151F19` cards) in Dark Mode.
  - **Charts:** `--chart-1..5` harmonize UC Forest Green (`#0B4A23` / `#39C06F`), Heritage Gold (`#D4AF37` / `#E8C149`), Pine (`#2A7B4C`), Mountain Slate (`#4C5D53`), and Warm Gold (`#E5B526`).

| Token                  | Light (Default)              | Dark (`.dark`)                | Use                                            |
| ---------------------- | ---------------------------- | ----------------------------- | ---------------------------------------------- |
| `--uc-green`           | `#0b4a23`                    | `#167a3d`                     | Brand fills, seal accents, primary headers     |
| `--uc-green-strong`    | `#073619`                    | `#39c06f`                     | High-contrast brand text, hover emphasis       |
| `--uc-gold`            | `#d4af37`                    | `#e8c149`                     | Institutional badges, gold accents, indicators |
| `--uc-gold-soft`       | `#fdf7e3`                    | `rgba(232, 193, 73, 0.14)`    | Running sandbox badges, privacy callouts       |
| `--background`         | `oklch(0.99 0.004 145)`      | `#101713`                     | Workspace page canvas                          |
| `--foreground`         | `oklch(0.18 0.015 152)`      | `#f2f7f4`                     | Primary body text                              |
| `--card` / `--popover` | `oklch(1 0 0)`               | `#151f19`                     | Raised surfaces, menus, dialogs, panels        |
| `--primary`            | `#0b4a23`                    | `#2da65c`                     | Primary buttons, active nav, strongest CTA     |
| `--primary-foreground` | `#ffffff`                    | `#071b0e`                     | Text on primary buttons                        |
| `--secondary`          | `#edf4ef`                    | `#1c2a22`                     | Secondary buttons, soft chips                  |
| `--muted-foreground`   | `#4c5d53`                    | `#9cb0a4`                     | Secondary text, captions, timestamps           |
| `--sidebar`            | `#f4f8f5`                    | `#121b16`                     | Workspace navigation sidebar                   |
| `--border` / `--input` | `#d9e4dd` / `#cad8cf`        | `rgba(217,236,223, 0.12/0.16)`| Hairlines, field borders                       |
| `--ring`               | `#136131`                    | `#39c06f`                     | Keyboard focus outlines                        |
| `--run-attention`      | `#b48d18`                    | `#e8c149`                     | In-progress / attention markers                |
| `--run-completed`      | `#136131`                    | `#39c06f`                     | Completed runs and verified status             |
| `--destructive`        | `oklch(0.577 0.245 27.325)`  | `oklch(0.704 0.191 22.216)`   | Errors, destructive confirmations              |

Rules:

- Use semantic Tailwind tokens (`bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `bg-primary`, `border-border`) and UC CSS variables (`var(--uc-gold)`, `var(--uc-gold-soft)`, `var(--uc-green-strong)`) rather than hardcoded hex values in app UI.
- Tints use opacity modifiers (`bg-primary/10`, `border-[var(--uc-gold)]/45`) or `color-mix()` so they adapt cleanly across Light and Dark modes.
- Filled CTA buttons with white text on landing surfaces must use `--df-cta` / `--df-cta-fg` (`#0B4A23` light, `#167A3D` dark) rather than `--df-accent` so WCAG AA contrast holds in Dark Mode.

## Branding Assets & Official UC Seal

- **Official Seal Asset:** `public/branding/uc-official-seal.png` (natural dimensions `1920 × 2485`, portrait aspect ratio `~0.773`). Also wired as favicon/shortcut/apple icon in `src/app/layout.tsx`.
- **Reusable Brand Components (`src/components/branding/uc-brand.tsx`):**
  - `<UCCrestMark size={...} className="h-* w-auto" />` — Always preserve the vertical Kalasag aspect ratio using `h-* w-auto` (never square `size-*` classes, which trigger Next.js `<Image>` aspect-ratio warnings). Automatically applies a crisp backing pill (`dark:bg-white/95 dark:rounded-md dark:p-0.5`) in Dark Mode so the deep forest green seal remains legible on dark surfaces.
  - `<UCFlowWordmark compact? showSubtitle? />` — Official UC seal + `Newsreader` `UC-Flow` wordmark + optional `UC` gold badge and `University of the Cordilleras` subtitle. Used in landing header/footer, mobile nav, workspace sidebar header, public share pages, and `/login` & `/setup`.
  - `<UCFlowLoader label? compact? />` — Animated UC seal + gold pulse loader for long-running research/sandbox states.
  - `<StreamingIndicator />` (`src/components/workspace/streaming-indicator.tsx`) — Three bouncing dots alternating UC Forest Green and UC Heritage Gold.

## Typography

- **Sans** (`--font-sans`): Platform UI stack (`ui-sans-serif, system-ui`) for workspace and docs controls. The landing surface layers **DM Sans** (`--font-landing-sans` / `.font-landing-sans`) for clean editorial body copy.
- **Serif** (`Newsreader` via `--font-landing-serif` / `.font-landing-serif`, and Tailwind `font-serif`): Reserved for the **UC-Flow wordmark**, landing hero display headline, numbered editorial section headings, workspace welcome headline, and page-level institutional titles (e.g. Sub-Agent Builder header). Do not use it for dense controls or body text.
- **Mono** (`JetBrains Mono` via `--font-mono` / `font-mono`): Eyebrows, badges, model IDs (`uc-qwen2.5-72b`), sandbox terminal logs, `SKILL.md` frontmatter, filesystem paths, and token counts.
- Dark mode sets `font-weight: 300` on `.dark` to offset light-on-dark bloom. Don't fight it with per-component weights.
- UI text is `text-sm` (14px); reading text is `text-base` (16px); avoid body copy smaller than 14px.

## Shape, Spacing & Elevation

- **Radius:** `--radius` is 10px (`0.625rem`). `rounded-md` (8px) for controls, `rounded-lg` (10px) for cards and panels, `rounded-xl` / `rounded-2xl` for large containers/dialogs, `rounded-full` for hero CTAs and status pills.
- **Spacing:** Tailwind's 4px scale. Page gutters are `px-4` on mobile and `px-6` on desktop workspace headers.
- **Width:** `.container-md` steps `40/48/64/80rem`; workspace chat panes use `--container-width-{xs,sm,md,lg}`.
- **Elevation:** Borders before shadows. `shadow-xs` on subtle cards/buttons, `shadow-lg` only on overlays (sheets, dialogs, menus).

## Components & UC Workspace Patterns

Build from `src/components/ui/` (Shadcn on Radix) before writing new primitives (`Button`, `Input`, `Textarea`, `Select`, `Dialog`, `Sheet`, `DropdownMenu`, `Command`, `Tooltip`, `Tabs`, `Switch`, `Badge`, `Card`, `Progress`, `ScrollArea`, `Empty`, `Skeleton`, `Sonner`). Never hand-edit generated files in `src/components/ui/` or `src/components/ai-elements/`.

### UC-Flow Domain Patterns
- **Sandbox & Sub-Agent Status Bar (`src/components/workspace/uc-sandbox-status-bar.tsx`):** Sits immediately below the chat header (`mt-12`). Uses a gold-tinted pill (`bg-[var(--uc-gold-soft)]`) while provisioning/running and a green-tinted pill (`bg-primary/10 text-primary`) when ready/completed. Clicking the Sub-Agents pill expands a 3-column responsive card grid with `Progress` bars and active model badges.
- **Research Deliverables Pane (`src/components/workspace/uc-deliverables-panel.tsx`):** Right-hand split panel (`lg:flex w-[46%] max-w-2xl`) with a 4-tab `TabsList` (**Markdown**, **PDF**, **Plots**, **Sandbox**). Always apply `[&_[data-radix-scroll-area-viewport]>div]:!block` on Markdown `ScrollArea` containers so long headings/paragraphs wrap instead of clipping horizontally.
- **Model Locality Badges (`model-settings-page.tsx`, `uc-vllm-panel.tsx`, `agent-card.tsx`):** Distinguish local on-premise `vLLM` models (`border-primary/30 bg-primary/10 text-primary`, `On-Premise · UC vLLM`) from external `Cloud API` models (`variant="outline"`).
- **No-Code Builders (`uc-agent-builder-dialog.tsx`, `uc-skill-builder-dialog.tsx`):** Lead with a soft-green UC Starter Templates bar (`border-primary/20 bg-primary/[0.04]`) so non-technical faculty and students can populate realistic examples in one click, and separate `Save Draft` (`variant="outline"`) from `Publish` (`variant="default"`).
- **Buttons:** One `default` (UC Forest Green) primary button per section/dialog footer; secondary actions use `outline` or `ghost`.
- **Icons:** `lucide-react` at `size-3.5` or `size-4` inside controls.

## Docs (Nextra)

- The docs layout renders the UC-Flow landing `Header` instead of Nextra's navbar and omits Nextra's `<Head>`, so Nextra search styles in `src/styles/globals.css` map directly to app tokens (`--popover`, `--accent`, `--foreground`).
- Mobile docs search uses Headless UI's `Portal.Group` targeting the mobile sheet content (`src/components/landing/mobile-nav.tsx`).

## Motion

- Short, functional transitions: `transition-colors` (150–200ms) on hover, Radix enter/exit animations, and `tw-animate-css` utilities.
- Named animations live in `@theme` in `globals.css` (`fade-in`, `fade-in-up`, `loading-bar`, `bouncing`, `skeleton-entrance`, `df-flow-dash`).
- Always respect `prefers-reduced-motion` for looping or moving elements.

## Accessibility

- Every input has a visible `<label>` or an `aria-label`; placeholders are hints, not labels.
- Icon-only buttons (including the Light/Dark theme toggle and panel close buttons) must include `aria-label`.
- Keep visible keyboard focus rings (`focus-visible:ring-ring/50`).
- Touch targets in mobile-only UI are at least `44px` tall.
- Maintain WCAG AA (`>= 4.5:1`) text contrast in both Light and Dark modes.

## Copy

- Clear academic and institutional utility language tailored to UC faculty, researchers, and students.
- User-visible workspace strings live in `src/core/i18n/locales/` (`en-US.ts` and `zh-CN.ts`).
- Use the typographic ellipsis (`…`) in placeholders and loading states.

## Known Exceptions

- **File-format identity tiles** in `workspace/file-type-icon.tsx` use paired light/dark tints in `globals.css` (green sheets, blue docs, orange slides, purple data); surrounding controls still use semantic tokens.
- **Landing-scoped editorial tokens (`--df-*`)** in `globals.css` provide the UC landing surface's Crisp White (`#FAFCFA` / `#F1F6F2` / `#FFFFFF`), UC Forest Green (`#0B4A23` light / `#39C06F` dark), and 24px dot-matrix background (`.landing-dot-bg`).
- **Sandbox terminal block** inside `uc-deliverables-panel.tsx` intentionally stays dark forest obsidian (`#0E1712`) in both Light and Dark modes so shell output (`$ command` in gold, success in emerald, info in sky) reads like a real terminal.
- **Legacy decorative utilities** (`.golden-text`, `.ambilight`, `aurora-text`, `flickering-grid`) remain only where referenced by workspace welcome/auth surfaces and are not used on the landing page.
