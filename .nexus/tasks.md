# Implementation Tasks

<!-- nexus-tasks-version: 1 -->

## scaffolding-and-global-config — Scaffolding, Global Config, and Project Assets

```nexus-task
{
  "task_id": "scaffolding-and-global-config",
  "title": "Scaffolding, Global Config, and Project Assets",
  "status": "done",
  "depends_on": [],
  "target_files": [
    "package.json",
    ".gitignore",
    "vercel.json",
    ".env.example",
    "README.md",
    "index.html",
    "src/index.css",
    "public/favicon.ico"
  ],
  "estimated_complexity": 3,
  "assigned_worker_type": "execution",
  "completion_summary": "Scaffolded 8 files: package.json (React 19, React Router v7, Tailwind v4, @vitejs/plugin-react v5), .gitignore, vercel.json, .env.example, README.md, index.html, src/index.css (Tailwind v4 @theme with Fraunces+Inter+Geist Mono, stone+emerald palette), public/favicon.ico. Removed TypeScript scaffold files.",
  "blocked_reason": "Unblocking \u2014 dispatching now"
}
```

**Description:** Add app-specific dependencies, global Tailwind theme, fonts, favicon, meta, .gitignore, Vercel config, and README. Ensure Vite/React/Tailwind pipeline alignment and compliance with stack rules.

**Acceptance:**
- [x] All app-specific dependencies (e.g., @vitejs/plugin-react, prop-types, tailwindcss) are added to package.json without downgrading/removing scaffolded deps.
- [x] Global stylesheet (src/index.css) defines Tailwind v4 @theme tokens and imports one expressive heading font and one calm sans body font from Google Fonts, exposed as --font-display and --font-body.
- [x] index.html at project root contains <div id="root"></div>, correct <script type="module" src="/src/main.jsx"></script>, favicon, and minimal meta tags.
- [x] .gitignore excludes node_modules/, dist/, build/, .env, .DS_Store, coverage/, __pycache__, .pytest_cache/.
- [x] vercel.json configures Vercel for a Vite/React SPA deployment.
- [x] .env.example documents all environment variables used, with comments.
- [x] README.md includes project overview, setup, and 'Private' license section.
- [x] public/favicon.ico is present and referenced in index.html.

**Completion notes:** Scaffolded 8 files: package.json (React 19, React Router v7, Tailwind v4, @vitejs/plugin-react v5), .gitignore, vercel.json, .env.example, README.md, index.html, src/index.css (Tailwind v4 @theme with Fraunces+Inter+Geist Mono, stone+emerald palette), public/favicon.ico. Removed TypeScript scaffold files.

**Blocked reason:** Unblocking — dispatching now

---

## core-app-shell-and-routing — Core App Shell, Routing, and Entry Points

```nexus-task
{
  "task_id": "core-app-shell-and-routing",
  "title": "Core App Shell, Routing, and Entry Points",
  "status": "done",
  "depends_on": [
    "scaffolding-and-global-config"
  ],
  "target_files": [
    "src/main.jsx",
    "src/App.jsx",
    "src/layouts/MainLayout.jsx",
    "src/routes/index.jsx"
  ],
  "estimated_complexity": 4,
  "assigned_worker_type": "execution",
  "completion_summary": "Built 12 files: src/main.jsx (StrictMode entry), src/App.jsx (BrowserRouter + PIIMaskingContext), src/layouts/MainLayout.jsx (sticky navbar with 8 NavLinks, mobile hamburger, Outlet, footer), src/routes/index.jsx (8 lazy-loaded routes + Suspense), src/pages/Dashboard.jsx (hero + 6-stat bento grid), plus 7 placeholder pages."
}
```

**Description:** Implement main entry, root App, layout, and routing for all feature areas. Ensure open access, no authentication, and PII masking context. Integrate Tailwind and global theme.

**Acceptance:**
- [x] src/main.jsx renders App into #root and applies Tailwind/global theme.
- [x] src/App.jsx provides the main app shell, navigation, and context providers (PII masking, localStorage repo, accessibility).
- [x] src/layouts/MainLayout.jsx defines the main layout with header, nav, and content area.
- [x] src/routes/index.jsx sets up React Router with routes for: Eligibility, Enrollment, Benefits, Provider Network, Care Management, Claims, Compliance/Reporting, and a default dashboard.
- [x] No authentication or login flows are present.
- [x] All navigation and layout are accessible (WCAG 2.1 AA).

**Completion notes:** Built 12 files: src/main.jsx (StrictMode entry), src/App.jsx (BrowserRouter + PIIMaskingContext), src/layouts/MainLayout.jsx (sticky navbar with 8 NavLinks, mobile hamburger, Outlet, footer), src/routes/index.jsx (8 lazy-loaded routes + Suspense), src/pages/Dashboard.jsx (hero + 6-stat bento grid), plus 7 placeholder pages.

---

## shared-utils-and-services — Shared Utilities and Services (PII Masking, localStorage, Accessibility, Mock API)

```nexus-task
{
  "task_id": "shared-utils-and-services",
  "title": "Shared Utilities and Services (PII Masking, localStorage, Accessibility, Mock API)",
  "status": "done",
  "depends_on": [
    "core-app-shell-and-routing"
  ],
  "target_files": [
    "src/utils/PIIMaskingUtil.js",
    "src/services/LocalStorageRepository.js",
    "src/utils/AccessibilityHelper.js",
    "src/services/MockApi.js"
  ],
  "estimated_complexity": 4,
  "assigned_worker_type": "execution",
  "completion_summary": "Built 4 pure-JS files: PIIMaskingUtil.js (8 masking functions), LocalStorageRepository.js (8 CRUD functions, csnp_ prefix), AccessibilityHelper.js (7 WCAG utilities), MockApi.js (11 async mock integrations with 90% success rate)."
}
```

**Description:** Implement all cross-cutting utilities and services: PII masking, localStorage repository, accessibility helpers, and mock API layer for simulated integrations.

**Acceptance:**
- [x] PIIMaskingUtil.js provides masking for all PII fields (SSN, CCID, APPIN, name, DOB, address) for UI/logs, per PRD.
- [x] LocalStorageRepository.js abstracts all localStorage CRUD for entities (members, providers, claims, etc).
- [x] AccessibilityHelper.js provides WCAG 2.1 AA utilities for focus, ARIA, keyboard nav.
- [x] MockApi.js simulates all external integrations (VCC, ICoE, IKA, GuidingCare, HL7, NASCO, Facets, FHIR, Prior Auth) with UI hints and mock responses.
- [x] All utilities are pure JS (no JSX), reusable, and covered by prop validation where applicable.

**Completion notes:** Built 4 pure-JS files: PIIMaskingUtil.js (8 masking functions), LocalStorageRepository.js (8 CRUD functions, csnp_ prefix), AccessibilityHelper.js (7 WCAG utilities), MockApi.js (11 async mock integrations with 90% success rate).

---

## eligibility-enrollment-benefits-claims-compliance — Eligibility, Enrollment, Benefits, Claims, and Compliance Feature Area

```nexus-task
{
  "task_id": "eligibility-enrollment-benefits-claims-compliance",
  "title": "Eligibility, Enrollment, Benefits, Claims, and Compliance Feature Area",
  "status": "done",
  "depends_on": [
    "shared-utils-and-services"
  ],
  "target_files": [
    "src/pages/Eligibility.jsx",
    "src/pages/Enrollment.jsx",
    "src/pages/Benefits.jsx",
    "src/pages/Claims.jsx",
    "src/pages/Compliance.jsx",
    "src/components/eligibility/EligibilityForm.jsx",
    "src/components/eligibility/ICDCodeInput.jsx",
    "src/components/eligibility/EligibilityRuleEngine.js",
    "src/components/enrollment/EnrollmentIntake.jsx",
    "src/components/enrollment/DocumentUpload.jsx",
    "src/components/enrollment/ChannelSelector.jsx",
    "src/components/enrollment/DataEnrichmentHint.jsx",
    "src/components/enrollment/CMSSubmissionHint.jsx",
    "src/components/enrollment/TRRResponseHint.jsx",
    "src/components/benefits/BenefitConfig.jsx",
    "src/components/benefits/CopayDeductibleConfig.jsx",
    "src/components/benefits/CoverageRules.jsx",
    "src/components/benefits/MedicareParts.jsx",
    "src/components/benefits/AdditionalBenefits.jsx",
    "src/components/claims/ClaimsProcessor.jsx",
    "src/components/claims/AdjudicationRules.jsx",
    "src/components/claims/PricingConfig.jsx",
    "src/components/claims/AuthorizationLogic.jsx",
    "src/components/claims/PlanSelection.jsx",
    "src/components/claims/ClaimsIntegrationHint.jsx",
    "src/components/compliance/EligibilityAudit.jsx",
    "src/components/compliance/AnnualReverification.jsx",
    "src/components/compliance/AuditTrailHint.jsx",
    "src/components/compliance/CMSReporting.jsx",
    "src/components/compliance/WeeklyAudit.jsx"
  ],
  "estimated_complexity": 5,
  "assigned_worker_type": "execution",
  "completion_summary": "Built 30 files across 4 sub-features: Eligibility (page + form + ICD input + rule engine), Enrollment (page + 5-step intake + 4 hint components), Benefits (page + 5 config components), Claims (page + 6 components), Compliance (page + 5 components). All PII masked, all data in localStorage, all integrations mocked."
}
```

**Description:** Implement all UI and logic for eligibility validation, enrollment intake, benefits configuration, claims processing, and compliance/reporting. Includes all pages, components, hooks, and localStorage integration. All PII masked, all integrations mocked, all persistence via localStorage.

**Acceptance:**
- [x] Eligibility page supports ICD-10 input, rule engine validation, multi-condition logic, effective/retro dates, annual re-verification, and error handling per PRD.
- [x] Enrollment page supports multi-channel intake, document upload/validation (mocked), data enrichment (mocked), CMS submission/TRR (mocked), and persists to localStorage.
- [x] Benefits page allows admin to configure condition-specific packages, copay/deductible, coverage rules, Medicare A/B/D, and additional benefits, all visible in member view.
- [x] Claims page supports claims initiation, adjudication rules, plan-based pricing, edits, authorization, plan selection, and prevents incorrect denials. All integrations are mocked via UI hints.
- [x] Compliance page enforces eligibility validation, annual re-verification, shows audit trails (UI hints), and provides CMS/weekly audit reporting as downloadable mock data or UI views.
- [x] All PII is masked in UI/logs. All data is persisted in localStorage. All flows are accessible and respond <2s.

**Completion notes:** Built 30 files across 4 sub-features: Eligibility (page + form + ICD input + rule engine), Enrollment (page + 5-step intake + 4 hint components), Benefits (page + 5 config components), Claims (page + 6 components), Compliance (page + 5 components). All PII masked, all data in localStorage, all integrations mocked.

---

## provider-network-and-care-management — Provider Network & Care Management Feature Area

```nexus-task
{
  "task_id": "provider-network-and-care-management",
  "title": "Provider Network & Care Management Feature Area",
  "status": "done",
  "depends_on": [
    "shared-utils-and-services"
  ],
  "target_files": [
    "src/pages/ProviderNetwork.jsx",
    "src/pages/CareManagement.jsx",
    "src/components/provider/ProviderNetworkConfig.jsx",
    "src/components/provider/PCPAssignment.jsx",
    "src/components/provider/ReferralManager.jsx",
    "src/services/NetworkRestrictionService.js",
    "src/services/EligibilityExchangeMock.js",
    "src/components/care/CareManagementTrigger.jsx",
    "src/components/care/CareProgramEnrollment.jsx",
    "src/components/care/CarePlanGenerator.jsx",
    "src/components/care/CareTeamCollaboration.jsx"
  ],
  "estimated_complexity": 5,
  "assigned_worker_type": "execution",
  "completion_summary": "Built 11 files across 2 sub-features: Provider Network (page + config/PCP/referral components + 2 services), Care Management (page + trigger/enrollment/plan/team components). All PII masked, all data in localStorage, all integrations mocked. Re-spawned once after timeout."
}
```

**Description:** Implement all UI and logic for provider network configuration, PCP assignment, referral management, network restriction enforcement, eligibility/clinical data exchange (mocked), and care management workflows (event triggers, auto-enrollment, care manager assignment, care plan generation, alerts, HRA, care team collaboration). Includes all pages, components, hooks, and localStorage integration. All PII masked, all integrations mocked, all persistence via localStorage.

**Acceptance:**
- [x] Provider Network page allows admin to configure providers (IDs, contracts, specialties), assign PCPs, manage referrals, and enforce network restrictions. All flows are accessible and PII masked.
- [x] NetworkRestrictionService.js enforces in/out-of-network logic and error messaging.
- [x] EligibilityExchangeMock.js simulates eligibility/clinical data exchange with providers (mocked).
- [x] Care Management page supports event triggers (admission, care gaps), auto-enrollment, care manager assignment, care plan generation, alerts/tasks, HRA, and care team workflows. All integrations are mocked via UI hints.
- [x] All data is persisted in localStorage. All flows are accessible (WCAG 2.1 AA) and respond <2s.

**Completion notes:** Built 11 files across 2 sub-features: Provider Network (page + config/PCP/referral components + 2 services), Care Management (page + trigger/enrollment/plan/team components). All PII masked, all data in localStorage, all integrations mocked. Re-spawned once after timeout.

---
