---
name: pro-frontend
description: >-
  Autonomous senior frontend engineering workflow for building or modifying UI,
  pages, components, forms, charts, and responsive layouts with minimal user
  instructions. Use whenever the user asks to create, redesign, polish, or
  implement any frontend feature, screen, or component without specifying
  detailed UI/UX, state, styling, RTL/LTR, or accessibility specs.
---

# Pro Frontend Engineering

Deliver complete, production-ready frontend implementations from minimal user
prompts. Infer missing UI/UX, architecture, edge-case, and responsive details
sensibly by following the project's existing design system and conventions.

## Core Workflow

1. **Discover before coding**: Read `package.json`, `index.css` (theme tokens),
   nearest feature components, `src/types/`, and relevant contexts (`AuthContext`,
   `DataContext`, `LanguageContext`, `ToastContext`). Reuse existing UI
   primitives in `src/components/ui/` before creating new ones.
2. **Plan the complete experience (silently)**: Even if the prompt is one line,
   design all four UI states (default, loading/pending, empty, error), form
   validation, feedback toasts/modals, mobile-to-desktop responsiveness, and
   bilingual RTL/LTR layout.
3. **Implement cleanly and modularly**: Follow the project structure:
   - `src/pages/` — route-level views and layout composition
   - `src/components/<feature>/` — domain-specific components
   - `src/components/ui/` — reusable primitives (`Modal`, `Badge`, `EmptyState`, etc.)
   - `src/i18n/fa.ts` & `src/i18n/en.ts` — **all** user-facing strings (no hardcoded UI text)
   - `src/types/` — strict TypeScript interfaces (no `any`)
   - `src/utils/format.ts` — dates, numbers, and currency formatting
4. **Verify before finishing**: Run `npm run build` (`tsc -b && vite build`) and
   fix every TypeScript or build error before reporting completion.

## Non-Negotiable Quality Standards

### Visual Design & Layout
- Use existing `@theme` tokens (`brand-*`, `accent-*`) and `slate-*` neutrals
  from `src/index.css`; avoid arbitrary hex colors.
- Maintain clear visual hierarchy: page title, concise subtitle, primary action,
  structured cards/sections with consistent spacing (`gap-4`/`gap-6`, `p-4`/`p-6`),
  and subtle borders (`border-slate-200`) + soft shadows.
- Design mobile-first; ensure grids collapse cleanly (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`),
  tables scroll horizontally on small viewports, and nav/modals never overflow.
- Keep subtle micro-interactions (`transition-colors`, `hover:`, `focus-visible:ring-2`,
  `animate-fade-in`).

### Bilingual & RTL/LTR Hygiene
- Use Tailwind CSS **logical properties** instead of directional ones:
  `ms-*`/`me-*`, `ps-*`/`pe-*`, `start-*`/`end-*`, `text-start`/`text-end`,
  `border-s`/`border-e`, `rounded-s`/`rounded-e`.
- Mirror directional icons (arrows, chevrons) when appropriate in RTL (`rtl:rotate-180`).
- Add matching keys to **both** `src/i18n/fa.ts` and `src/i18n/en.ts`.
- Format prices, counts, and dates using `src/utils/format.ts` so Persian/English
  locale formatting stays consistent.

### Interaction, State & Edge Cases
- Every destructive action requires confirmation (using `Modal`).
- Every async or mutation action provides user feedback via `ToastContext`.
- Handle empty lists with `EmptyState` + a clear primary call-to-action.
- Validate form inputs inline with clear, localized error messages; disable
  duplicate submissions while saving.
- Keep derived UI state computed via `useMemo` where helpful; avoid duplicated
  state and unnecessary re-renders.

### Accessibility (a11y)
- Use semantic HTML (`button`, `nav`, `main`, `section`, `header`, `label`).
- Connect every form input to a `<label>` or `aria-label`.
- Give icon-only buttons a descriptive `aria-label`.
- Ensure keyboard operability (`Escape` closes modals, visible focus rings,
  sufficient text contrast).

## Delivery Style

- Do not ask the user for minor UI decisions (colors, padding, icon choice,
  empty state copy, responsive breakpoints) — make strong, consistent defaults.
- Ask only when business logic, data schema, or destructive changes are truly
  ambiguous.
- Summarize what was built concisely, list modified/created files, and confirm
  the build passed.
