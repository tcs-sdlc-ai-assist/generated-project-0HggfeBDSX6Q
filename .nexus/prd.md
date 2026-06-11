# CSNP (Chronic Condition Special Needs Plan) — Horizon New Implementation

**Type**: web_app
**Audience**: B2B (payer organizations, internal operations, regulatory stakeholders)

## Business Context
This project implements a Chronic Condition Special Needs Plan (CSNP) for a payer system, supporting the end-to-end lifecycle: eligibility, enrollment, benefits configuration, care management integration, claims adjudication, provider network, and compliance/reporting. All integrations and persistence are mocked for pipeline alignment. No real backend, APIs, or external services will be used. All PII is fake/masked. All date-sensitive features use the reference date: 2024-06-11.

## Functional Requirements

### FR-001 — Eligibility Validation
Validate member eligibility for CSNP using ICD-10 diagnosis codes. Map ICD codes to CSNP rules using a rule engine. Reject enrollment if diagnosis is missing or invalid. Support multiple chronic conditions with priority logic. Support effective and retro dates. Support annual eligibility re-verification.
**Priority**: must_have | **Complexity**: medium | **Source**: original_prd
**Acceptance Criteria**:
  - User can input ICD-10 codes and system validates eligibility per CSNP rules.
  - If diagnosis is missing or invalid, enrollment is rejected with a clear error message.
  - Multiple chronic conditions are supported, with correct prioritization logic applied.
  - Effective and retro dates can be entered and processed.
  - Annual eligibility re-verification can be triggered and processed.

### FR-002 — Enrollment Intake and Processing
Support multi-channel enrollment intake (portal, paper, broker, provider). Allow document upload and validation (VCC) [Pipeline-aligned]. Perform data enrichment (ICoE) [Pipeline-aligned]. Submit application to CMS (IKA) and process TRR response [Pipeline-aligned]. Persist enrollment in localStorage [Pipeline-aligned].
**Priority**: must_have | **Complexity**: medium | **Source**: original_prd
**Acceptance Criteria**:
  - User can initiate enrollment via multiple channels (simulated in UI).
  - User can upload documents and see validation status (mocked).
  - Data enrichment is simulated via UI hints and mock API.
  - CMS submission and TRR processing are simulated via UI hints and mock API.
  - Enrollment data is persisted in localStorage.

### FR-003 — Benefits & Coverage Configuration
Configure condition-specific benefit packages. Support copay and deductible variations. Apply accurate coverage rules. Support Medicare Part A, Part B, and mandatory Part D. Provide additional benefits: specialized provider access, disease programs, transportation, telehealth, meals.
**Priority**: must_have | **Complexity**: medium | **Source**: original_prd
**Acceptance Criteria**:
  - Admin can configure benefit packages per chronic condition.
  - Copay and deductible variations are supported and displayed.
  - Coverage rules are applied accurately based on plan type and condition.
  - Medicare Parts A/B/D are represented in the UI.
  - Additional benefits are selectable and visible in the member view.

### FR-004 — Provider Network Management
Configure specialized provider network (IDs, contracts) [Pipeline-aligned]. Support PCP assignment and referrals. Handle network restrictions and out-of-network scenarios. Exchange eligibility and clinical data with providers (mocked) [Pipeline-aligned].
**Priority**: must_have | **Complexity**: medium | **Source**: original_prd
**Acceptance Criteria**:
  - Admin can configure provider network details (mocked).
  - PCP assignment and referral flows are available in the UI.
  - Network restriction logic is enforced in the UI.
  - Eligibility and clinical data exchange is simulated via UI hints and mock API.

### FR-005 — Care Management Integration
Trigger care management for CSNP members. Integrate with care management platforms (e.g., GuidingCare) via UI hints and mock API [Pipeline-aligned]. Support HL7/API-based integration (mocked) [Pipeline-aligned]. Event triggers include hospital admission and care gaps. Capabilities include auto-enrollment into care programs, care manager assignment, care plan generation, alerts/tasks creation, Health Risk Assessment (HRA), and care team workflows.
**Priority**: must_have | **Complexity**: high | **Source**: original_prd
**Acceptance Criteria**:
  - Care management is triggered for eligible members (simulated).
  - Integration with care platforms is represented via UI hints and mock API.
  - HL7/API integration is simulated via UI hints and mock API.
  - Event triggers (hospital admission, care gaps) are supported in the UI.
  - Auto-enrollment, care manager assignment, care plan generation, alerts/tasks, HRA, and care team workflows are available in the UI.

### FR-006 — Claims & Billing Processing
Start claims processing after enrollment. Apply CSNP-specific adjudication rules. Configure plan-based pricing, edits, and authorization logic. Ensure correct plan selection and benefits application. Prevent incorrect denials. Integrations with NASCO (claims) and Facets (billing) are mocked [Pipeline-aligned].
**Priority**: must_have | **Complexity**: medium | **Source**: original_prd
**Acceptance Criteria**:
  - Claims processing can be initiated for enrolled members (simulated).
  - Adjudication rules are applied per plan and condition (mocked).
  - Plan-based pricing, edits, and authorization logic are configurable in the UI.
  - Correct plan selection and benefits application are enforced.
  - No incorrect denials occur in the simulated flow.
  - Claims and billing integrations are represented via UI hints and mock API.

### FR-007 — Compliance & Reporting
Enforce CMS regulations, including eligibility validation and annual re-verification. Maintain audit trails and documentation (UI hints only). Provide CMS reporting (enrollment extracts, compliance data) and weekly C-SNP audits (mocked).
**Priority**: must_have | **Complexity**: medium | **Source**: original_prd
**Acceptance Criteria**:
  - Eligibility validation and annual re-verification are enforced in the UI.
  - Audit trails and documentation are visible as UI hints only.
  - CMS reporting and weekly audits are available as downloadable mock data or UI views.

### FR-008 — PII Masking and Fake Data [Auto-filled]
All PII fields (SSN, CCID, APPIN, member name, DOB, address) must be masked in the UI and logs. All demo/mock data must use obviously fake values. Masking strategy: e.g., 'Jane Doe', 'XXX-XX-1234', '****1234'.
**Priority**: must_have | **Complexity**: low | **Source**: default_assumption
**Acceptance Criteria**:
  - All PII fields are masked in all UI and logs.
  - No real PII is present in any mock/demo data.

### FR-009 — Authentication-Free Access [Pipeline-aligned]
No login or authentication is required. Application is fully open access for demo purposes.
**Priority**: must_have | **Complexity**: low | **Source**: default_assumption
**Acceptance Criteria**:
  - User can access all features without authentication or login prompts.

### FR-010 — Data Layer: LocalStorage Only [Pipeline-aligned]
All data persistence is handled via localStorage or in-memory mock repository. No real database is used. All PRD tables, user preferences, and dashboard/mock data are stored in localStorage.
**Priority**: must_have | **Complexity**: low | **Source**: default_assumption
**Acceptance Criteria**:
  - All data is persisted in localStorage or in-memory mock repository.
  - No real database or external persistence is used.

### FR-011 — Mocked Integrations for All External Systems [Pipeline-aligned]
All integrations (VCC, ICoE, IKA, GuidingCare, HL7, ADT, NASCO, Facets, FHIR, Prior Auth) are mocked using UI hints and mock API. No real backend, APIs, or external services are used.
**Priority**: must_have | **Complexity**: low | **Source**: original_prd
**Acceptance Criteria**:
  - All integrations are represented via UI hints and mock API responses.
  - No real network calls or external dependencies are present.

## Non-Functional Requirements

### NFR-001 — data_consistency
Ensure data consistency across all modules and flows (mocked data only).

### NFR-002 — performance
All UI actions should respond within 2 seconds [Auto-filled].
**Target**: < 2 seconds for all UI actions

### NFR-003 — accessibility
UI must comply with WCAG 2.1 AA accessibility standards [Auto-filled].
**Target**: WCAG 2.1 AA

### NFR-004 — security
Standard web security best practices. All data is mock/fake. No real backend or PII is present [Auto-filled].

### NFR-005 — auditability
Maintain auditability and traceability (UI hints only).

### NFR-006 — scalability
Support initial launch for ~100 users, scaling to 1,000+ users; data volume: thousands of records [Auto-filled].
**Target**: 1,000+ users; thousands of records

### NFR-007 — reliability
Prevent data loss across integrations (mocked only).

### NFR-008 — simulated_processing
Support real-time and batch processing (simulated in UI only).

## Tech Stack
- **Frontend**: React.js + Vite [Pipeline-aligned]
- **Database**: localStorage [Pipeline-aligned]
- *Specified by user*: True

## In Scope
- Eligibility validation and mapping
- Enrollment intake and processing (mocked)
- Benefits and coverage configuration
- Provider network management (mocked)
- Care management integration (mocked)
- Claims and billing processing (mocked)
- Compliance and reporting (mocked)
- PII masking and fake data
- Authentication-free access
- LocalStorage-based persistence
- Mocked integrations for all external systems

## Out of Scope
- Advanced analytics
- Custom reporting
- Real backend or database
- Real SSO/authentication
- Native mobile app

## Assumptions
- All integrations are mocked
- All PII is fake/masked
- No authentication required
- All data is demo/mock only
- No live deployment

## Constraints
- No real backend, APIs, or external services
- No TypeScript
- No real database; use localStorage only
- All PII masked/fake
- Strictly use React.js, Vite, Tailwind CSS

## Additional Context
- All backend, integrations, and persistence are mocked for pipeline alignment. No real backend, APIs, or external services will be used. All PII is fake/masked. All date-sensitive features use the reference date: 2024-06-11.
- UI/UX expectation: Modern, clean, visually appealing UI (not basic/default). Proper spacing, alignment, colors, and component styling. Professional look & feel, not just functional design. Strict adherence to PRD screens, layout, and field structure.
- Language & file conventions: JavaScript only (no TypeScript). .jsx for components/pages, .js for utilities/services. Clean, reusable code. Functional components only. Use React Hooks.
- Styling: Tailwind CSS only. No separate CSS/SCSS files. Use only index.css and tailwind.config.js. Styling via className only.
- State management: useState, useEffect.
- Data layer: localStorage/in-memory mock repository for all PRD tables, user preferences, dashboard/mock data.
- Testing & QA: Key areas include eligibility validation, enrollment processing, benefit assignment, care management triggers, claims adjudication, provider network behavior, CMS compliance. Edge cases: multiple chronic conditions, retro eligibility updates, mid-year plan changes, delayed diagnosis feeds. Common defects: incorrect eligibility classification, missing diagnosis validation, wrong benefit assignment, care management trigger failures, incorrect claim denials, compliance issues.
- Risks: AEP timeline readiness, provider data issues, billing/EOB delays, resource constraints. Critical gaps: Model of Care not finalized, care management vendor selection pending, platform readiness, benefit/package differentiation incomplete.
- CSNP types reference: C-SNP (chronic condition), D-SNP (dual Medicare/Medicaid), I-SNP (institutionalized/long-term care).
- Appendix: Workshop content (challenge prompts, value stream mapping, process improvement templates, analysis frameworks) included for completeness, not functional requirements.
- V1 vs. future scope: Advanced analytics and custom reporting deferred to future releases.