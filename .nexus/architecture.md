# Architecture

_This document is auto-assembled from the per-cluster HLDs produced
in the HLD phase. It is the canonical architectural reference for the
code-generation worker agents._

## Module map (condensed from HLD)

This HLD covers the Provider Network and Care Management capabilities for the CSNP (Chronic Condition Special Needs Plan) web application, focusing on provider network configuration, PCP assignment, r
## 1. System Overview
### 1. Business Context and Drivers
The CSNP (Chronic Condition Special Needs Plan) web application is designed to address the unique operational, regulatory, and member-centric challenges faced b
### 2. Solution Scope and Boundaries
The scope of this solution is tightly focused on the provider network and care management domains within the CSNP application. The system enables administrators
On the care management side, the application introduces event-based triggers (such as hospital admissions and care gaps), auto-enrollment into care programs, care manager assignment, care plan generat
Explicitly out of scope are advanced analytics, custom reporting, real-time integration with external provider or care management systems, native mobile support, and any real backend or database beyon
### 3. Execution Model and User Personas
The execution model is that of a modern, single-page web application (SPA) built with React.js, Vite, and Tailwind CSS. All business logic, state management, and data persistence are handled client-si
- **Payer Operations Administrator**: Responsible for configuring the provider network, assigning PCPs, managing referrals, and enforcing network restrictions. This persona requires robust, auditable 
- **Care Manager**: Engages with event-based triggers (e.g., hospital admissions, care gaps), manages care program enrollment, assigns care managers, generates care plans, and coordinates care team wo
- **Regulatory/Compliance Stakeholder**: Reviews the system for adherence to CMS requirements, auditability, and data masking. This persona is primarily interested in traceability, simulated audit tra
- **Demo/QA User**: Validates the system’s flows, edge cases, and UI/UX against PRD requirements. This persona is critical for pipeline alignment and stakeholder buy-in.
### 4. Key Technologies and Tooling
The technology stack is deliberately constrained to maximize speed, maintainability, and pipeline compatibility, while delivering a professional-grade user expe
- **React.js**: Chosen for its component-based architecture, rich ecosystem, and strong alignment with modern frontend development practices. React enables rapid prototyping, reusable UI components, a
- **Vite**: Selected as the build tool for its blazing-fast development server, instant hot module replacement, and optimized production builds. Vite’s zero-config philosophy reduces setup overhead an
- **Tailwind CSS**: Adopted for all styling to ensure a modern, consistent, and accessible UI. Tailwind’s utility-first approach enables granular control over spacing, alignment, and color, supporting
- **localStorage / In-Memory Repository**: All data persistence is handled via localStorage (for cross-session persistence) and in-memory structures (for transient state). This approach eliminates bac
- **Mock API Layer**: Simulated integrations with external systems (e.g., provider directories, care management platforms, HL7/API) are implemented via a mock API layer. This layer returns pre-defined
- **Vercel**: The deployment target is Vercel, chosen for its seamless integration with frontend frameworks, instant preview environments, and zero-config hosting. This enables rapid deployment, stake
The table below summarizes the technology choices and their justifications:
<table>
      <th>Technology</th>
      <th>Purpose</th>
      <th>Justification</th>
      <th>Trade-offs</th>
    </tr>
  </thead>
      <td>React.js</td>
      <td>UI framework</td>
      <td>Component-based, rapid prototyping, strong ecosystem</td>
      <td>No TypeScript; less compile-time safety</td>
    </tr>
      <td>Vite</td>
      <td>Build tool</td>
      <td>Fast dev server, instant HMR, optimized builds</td>
      <td>Smaller community than Webpack; less mature plugin ecosystem</td>
    </tr>
      <td>Tailwind CSS</td>
      <td>Styling</td>
      <td>Utility-first, consistent, accessible, rapid UI iteration</td>
      <td>Steeper learning curve for new devs; verbose classNames</td>
    </tr>
      <td>localStorage / In-Memory</td>
      <td>Persistence</td>
      <td>No backend needed, instant demo, pipeline-aligned</td>
      <td>No cross-device sync; limited to browser storage quotas</td>
    </tr>
      <td>Mock API Layer</td>
      <td>Simulated integrations</td>
      <td>Enables end-to-end flow validation, no real network calls</td>
      <td>No real-time data; not suitable for production</td>
    </tr>
      <td>Vercel</td>
      <td>Hosting</td>
      <td>Zero-config, instant previews, frontend-optimized</td>
      <td>Not suitable for backend workloads</td>
    </tr>
  </tbody>
</table>
### 5. Major Constraints and Assumptions
The system is designed within a set of explicit constraints and foundational assumptions, each of which shapes the architecture and execution model:
- **No Real Backend or External Services**: All integrations are mocked. There is no real backend, API, or database. This constraint is non-negotiable for pipeline alignment and rapid prototyping. It 
- **PII Masking and Fake Data**: All personally identifiable information (PII) is masked or replaced with obviously fake values. This is both a compliance requirement and a risk mitigation strategy, e
- **Authentication-Free, Open Access**: The application requires no login or authentication. This lowers barriers for demos and stakeholder validation but means that no user-specific customization or 
- **Frontend-Only, JavaScript-Only**: The entire application is implemented in JavaScript (no TypeScript), using React functional components and hooks. This simplifies onboarding and ensures compatibi
- **localStorage/In-Memory Persistence**: All data is stored in localStorage or in-memory. This enables instant demo-readiness and eliminates backend dependencies but means that data is not shared acr
- **Simulated Integrations**: All external system interactions (e.g., provider directories, care management platforms, HL7/API) are simulated via UI hints and mock API responses. This supports pipelin
- **Accessibility and Performance**: The UI must comply with WCAG 2.1 AA standards and all actions must respond within 2 seconds. This is both a regulatory and user experience requirement, and is achi
- **No Advanced Analytics or Custom Reporting**: These features are explicitly out of scope for this release, focusing the solution on core operational and regulatory flows.
- **Pipeline Alignment**: All design decisions are made with pipeline demonstration, stakeholder validation, and rapid iteration as primary goals. This means that some production-grade concerns (e.g.,
The following table summarizes the major constraints and their architectural impact:
<table>
      <th>Constraint</th>
      <th>Rationale</th>
      <th>Architectural Impact</th>
    </tr>
  </thead>
      <td>No backend/external services</td>
      <td>Pipeline alignment, rapid demo, security</td>
      <td>All logic and data in frontend; no real-time sync</td>
    </tr>
      <td>PII masking/fake data</td>
      <td>Compliance, risk mitigation</td>
      <td>All PII fields masked in UI and logs</td>
    </tr>
      <td>Authentication-free access</td>
      <td>Demo-readiness, stakeholder validation</td>
      <td>No user-specific state or audit trails</td>
    </tr>
      <td>localStorage/in-memory only</td>
      <td>No backend, instant persistence</td>
      <td>Data limited to browser; no cross-device sync</td>
    </tr>
      <td>Frontend-only, JS-only</td>
      <td>Pipeline compatibility, team skillset</td>
      <td>No TypeScript, no server-side logic</td>
    </tr>
      <td>Simulated integrations</td>
      <td>Pipeline alignment, no external dependencies</td>
      <td>Mock API layer, UI hints for all integrations</td>
    </tr>
      <td>Accessibility & performance</td>
      <td>Regulatory, user experience</td>
      <td>WCAG 2.1 AA, <2s UI response time</td>
    </tr>
  </tbody>
</table>
---
## 2. Architecture Style and Rationale
### 1. Selected Architectural Pattern
The architecture for the Provider Network and Care Management solution within the CSNP web application is best described as a **Frontend-Centric Modular Monolith** with a strong emphasis on **Pipeline
### 2. Justification and Alignment with Constraints
#### Alignment with Business and Technical Constraints
The selection of a frontend-centric modular monolith is a direct response to the project’s unique constraints and business drivers:
- **No Real Backend or External Services**: The PRD and epic (SCRUM-21156) explicitly prohibit any real backend, APIs, or external integrations. All data must reside in the browser (localStorage/in-me
- **Pipeline Alignment**: The architecture must enable rapid, repeatable demos and pipeline validation, supporting mocked flows for provider network setup, PCP assignment, care management triggers, an
- **Frontend-Only Technology Stack**: The mandated use of React.js, Vite, and Tailwind CSS, with JavaScript only (no TypeScript), further reinforces the need for a frontend-centric approach. All busin
- **Open Access and PII Masking**: With no authentication and strict PII masking requirements, the architecture must ensure that all data is fake/masked and that no sensitive information is ever expos
- **Regulatory and Operational Requirements**: The solution must support regulatory compliance (e.g., CMS auditability, eligibility validation, care management triggers) and operational efficiency for
#### Quality Attribute Alignment
- **Performance**: By eliminating network round-trips and server-side processing, the SPA can deliver sub-2-second response times for all UI actions, meeting NFR-002.
- **Scalability**: While browser-based, the architecture supports thousands of records and 1,000+ users (NFR-006) by leveraging efficient in-memory structures and localStorage. There is no backend bot
- **Accessibility**: The use of modern frontend frameworks and Tailwind CSS enables strict adherence to WCAG 2.1 AA standards (NFR-003).
- **Auditability and Compliance**: All audit trails and compliance features are simulated via UI hints, with no risk of real PII exposure (NFR-005, NFR-008).
- **Developer Velocity and Testability**: The modular monolith pattern, combined with mocked integrations, allows for rapid development, easy mocking of edge cases (e.g., retro eligibility updates, ca
#### Data Flow and Integration Simulation
All data flows originate and terminate within the browser. For example, when a user assigns a PCP or triggers a care management event, the action updates in-mem
### 3. Tradeoff Analysis
The chosen architecture offers several advantages, but also introduces tradeoffs that must be carefully managed. Below is a detailed analysis of the key tradeof
#### Advantages
- **Simplicity and Speed**: With all logic in the frontend, there is no need for API design, backend deployment, or network troubleshooting. Developers can focus on business logic and UI/UX, accelerat
- **Deterministic Testing**: Mocked integrations and local state make it easy to simulate edge cases, regression scenarios, and compliance flows without external dependencies.
- **Cost Efficiency**: No backend infrastructure or cloud services are required. Hosting on Vercel is trivial and low-cost.
- **Security by Design**: With no real PII, no authentication, and no external calls, the attack surface is minimal. PII masking is enforced at the UI and data layer.
- **Pipeline and Demo Alignment**: The architecture is perfectly suited for pipeline validation, stakeholder demos, and rapid prototyping, as required by the PRD and epic.
#### Disadvantages and Mitigations
- **Scalability Limits**: Browser-based storage (localStorage/in-memory) is not suitable for very large datasets or concurrent multi-user editing. However, the target scale (thousands of records, 1,00
- **No Real-Time Collaboration**: All state is local to the user’s browser. There is no support for real-time collaboration or multi-user workflows. This is acceptable given the demo-only, open-access
- **Limited Persistence Guarantees**: localStorage is subject to browser quotas and can be cleared by users. For pipeline and demo use, this is an acceptable risk.
- **No Backend-Driven Security or Business Logic**: All validation and enforcement must occur client-side. This increases the importance of rigorous frontend QA and code review, but is manageable give
- **Not Production-Ready for Real Data**: The architecture is not suitable for production use with real member data, external integrations, or regulatory reporting. This is explicitly out of scope for
#### Structured Comparison Table
<table>
  <tr><th>Attribute</th><th>Frontend-Centric Modular Monolith</th><th>Microservices/Backend API</th><th>Serverless SPA with BFF</th></tr>
  <tr><td>Data Persistence</td><td>localStorage/in-memory (browser)</td><td>Database (server)</td><td>Cloud DB (serverless)</td></tr>
  <tr><td>Integration</td><td>Mocked/UI hints only</td><td>Real APIs, services</td><td>API Gateway, Lambda, etc.</td></tr>
  <tr><td>Security</td><td>PII masked, open access</td><td>AuthN/AuthZ, PII controls</td><td>Cloud IAM, AuthN</td></tr>
  <tr><td>Performance</td><td>Sub-2s (no network)</td><td>Network latency</td><td>Variable (cold starts)</td></tr>
  <tr><td>Scalability</td><td>Browser-limited</td><td>Horizontally scalable</td><td>Auto-scaling</td></tr>
  <tr><td>Compliance</td><td>Simulated only</td><td>Full audit/reporting</td><td>Cloud audit/logging</td></tr>
  <tr><td>Cost</td><td>Minimal (Vercel static)</td><td>Infra, ops, support</td><td>Pay-per-use</td></tr>
  <tr><td>Developer Velocity</td><td>High (no backend)</td><td>Slower (full stack)</td><td>Medium</td></tr>
</table>
### 4. Rejected Alternatives
Several alternative architectural patterns were considered and explicitly rejected due to misalignment with project constraints and business needs:
#### a) Microservices or Multi-Tier Architecture
A traditional microservices or three-tier architecture (frontend, backend API, database) was ruled out because:
- The PRD and epic prohibit any real backend, APIs, or external services.
- The cost and complexity of deploying and maintaining backend infrastructure are unjustified for a demo/pipeline solution.
- Security and compliance requirements are better met by keeping all data and logic in the browser, with no risk of real PII exposure.
#### b) Serverless SPA with Backend-for-Frontend (BFF)
A serverless SPA pattern, where the frontend interacts with a lightweight BFF (e.g., Node.js on Vercel/Netlify) for data orchestration, was also rejected:
- Even a minimal BFF would violate the “no backend” constraint.
- The need for real-time integration, authentication, and cloud persistence is out of scope.
- All integrations are to be mocked, making a BFF unnecessary overhead.
#### c) Static Site Generation (SSG) or JAMstack
While SSG/JAMstack (e.g., Next.js static export) could be used for purely static content, the dynamic, stateful nature of provider network configuration, PCP assignment, and care management flows requ
#### d) State Machine-Driven UI or Low-Code Platforms
State machine-driven UIs (e.g., XState) or low-code platforms were considered for rapid prototyping, but were rejected due to:
- The need for fine-grained control over UI/UX, data masking, and simulated integrations.
- The requirement to strictly use React.js, Vite, and Tailwind CSS (no external platforms or abstractions).
#### e) Progressive Web App (PWA) with Offline Sync
A PWA with offline sync was deemed unnecessary, as the demo/pipeline use case does not require offline support or background sync. The complexity of service workers and sync logic is not justified.
#### Summary Table: Alternatives and Reasons for Rejection
<table>
  <tr><th>Alternat
…(module map truncated)

## Implementation Plan summaries

_Detailed LLD lives in `.nexus/` per-cluster files and is read by_
_workers as needed; the summary below is for orchestration._

<!-- LLD :: LLD_oSho3vPvQaKnnnfJNxJtYg -->
{'markdown_string': '<!-- LLD generated via section-split flow -->\n\nThis Low-Level Design (LLD) document details the "Provider Network & Care Management" cluster for the CSNP (Chronic Condition Special Needs Plan) web application. The cluster enables comprehensive provider network configuration (IDs, contracts, specialties), PCP assignment, referral management, network restriction enforcement, and simulated eligibility/clinical data exchange. It further integrates care management workflows, including event-based triggers (hospital admission, care gaps), auto-enrollment into care programs, care manager assignment, care plan generation, alerts, Health Risk Assessments (HRA), and care team collaboration. All integrations are mocked, and data is persisted in localStorage or in-memory, with strict PII masking throughout the UI and logs. The design prioritizes accessibility (WCAG 2.1 AA), performance (<2s response), and robust error handling for simulated failures. Key integration points include simulated interactions with the Benefits/Claims cluster for provider-driven claims and care-related benefits, and dependency on eligibility status from the Eligibility/Enrollment cluster for care program enrollment. This LLD specifies component boundaries, API contracts, data schemas, class decomposition, sequence flows, error taxonomy, and configuration keys, ensuring the system is implementation-ready, resilient, and easily extensible for future enhancements.\n\n## 1. Component Overview & Scope\n\n### 1.1 Purpose & Business Value\n\nThe Provider Network & Care Management cluster is a foundational module within the CSNP (Chronic Condition Special Needs Plan) web application. Its primary purpose is to enable payer operations, care management teams, and administrators to:\n- Configure and maintain the provider network (IDs, contracts, specialties)\n- Assign Primary Care Providers (PCPs) to members\n- Manage referral workflows and enforce network restrictions\n- Simulate eligibility and clinical data exchange with providers\n- Integrate care management workflows, including event-based triggers (hospital admission, care gaps), auto-enrollment into care programs, care manager assignment, care plan generation, alerts, Health Risk Assessments (HRA), and care team collaboration\n\n**Business Value:**\n- Ensures regulatory compliance by enforcing network restrictions and PCP/referral logic\n- Reduces operational errors by providing a single source of truth for provider and care management data\n- Enables proactive, event-driven care management for high-risk members, improving outcomes and reducing costs\n- Supports rapid demo and pipeline alignment through mocked integrations and localStorage/in-memory persistence\n- Guarantees privacy and security by masking all PII in UI and logs\n\nThis cluster is critical for demonstrating the end-to-end CSNP lifecycle, from provider setup to member care plan execution, in a secure, accessible, and performant manner.\n\n### 1.2 Component Inventory Map\n\nThe cluster is decomposed into the following concrete components, each mapped to a distinct functional boundary:\n\n<table>\n  <tr><th>Component</th><th>Key Responsibilities</th><th>File/Folder Path</th></tr>\n  <tr><td>ProviderNetworkConfig</td><td>Provider add/edit/delete, contract & specialty management, validation, PII masking, pagination</td><td>src/components/provider/ProviderNetworkConfig.jsx</td></tr>\n  <tr><td>PCPAssignment</td><td>Assign PCP to member, enforce in-network logic, display assignment history</td><td>src/components/provider/PCPAssignment.jsx</td></tr>\n  <tr><td>ReferralManager</td><td>Initiate/manage referrals, specialty selection, network restriction enforcement</td><td>src/components/provider/ReferralManager.jsx</td></tr>\n  <tr><td>NetworkRestrictionService</td><td>Central logic for in/out-of-network validation, error messaging</td><td>src/services/NetworkRestrictionService.js</td></tr>\n  <tr><td>EligibilityExchangeMock</td><td>Simulate eligibility/clinical data exchange with providers</td><td>src/services/EligibilityExchangeMock.js</td></tr>\n  <tr><td>CareManagementTrigger</td><td>Detect/process event triggers (admission, care gaps), deduplication</td><td>src/components/care/CareManagementTrigger.jsx</td></tr>\n  <tr><td>CareProgramEnrollment</td><td>Auto-enroll members, assign care managers, display status</td><td>src/components/care/CareProgramEnrollment.jsx</td></tr>\n  <tr><td>CarePlanGenerator</td><td>Generate/view individualized care plans, HRA integration</td><td>src/components/care/CarePlanGenerator.jsx</td></tr>\n  <tr><td>CareTeamCollaboration</td><td>Simulate care team workflows, alerts, and task management</td><td>src/components/care/CareTeamCollaboration.jsx</td></tr>\n  <tr><td>PIIMaskingUtil</td><td>Mask/fake all PII fields for UI/logs</td><td>src/utils/PIIMaskingUtil.js</td></tr>\n  <tr><td>LocalStorageRepository</td><td>Abstracted data persistence for all entities</td><td>src/services/LocalStorageRepository.js</td></tr>\n  <tr><td>AccessibilityHelper</td><td>WCAG 2.1 AA compliance utilities</td><td>src/utils/AccessibilityHelper.js</td></tr>\n</table>\n\n[DIAGRAM_COMPONENT_MAP]\n\n### 1.3 System Context & Ownership\n\n- **Cluster Ownership:** Provider Network & Care Management cluster is owned by the "CSNP Product Engineering" team, with direct responsibility for provider, referral, and care management flows.\n- **Integration Context:**\n  - **Upstream:** Receives eligibility status from the Eligibility/Enrollment cluster (mocked API)\n  - **Downstream:** Sends provider-driven claims and care-related benefit triggers to the Benefits/Claims cluster (mocked API)\n  - **Lateral:** Simulates clinical data exchange with external care management platforms (e.g., GuidingCare) via UI hints and mock APIs\n- **Persistence:** All data is stored in localStorage or in-memory, with no real backend or external services\n- **Security & Privacy:** All PII is masked/fake; no real member/provider data is present\n- **Accessibility:** All UI and flows are designed for WCAG 2.1 AA compliance\n\n### 1.4 In-Scope vs Out-of-Scope Responsibilities\n\n<table>\n  <tr><th>In-Scope</th><th>Out-of-Scope</th></tr>\n  <tr><td>\n    <ul>\n      <li>Provider network configuration (IDs, contracts, specialties)</li>\n      <li>PCP assignment and referral management</li>\n      <li>Network restriction enforcement</li>\n      <li>Simulated eligibility/clinical data exchange</li>\n      <li>Care management triggers (admission, care gaps)</li>\n      <li>Auto-enrollment into care programs</li>\n      <li>Care manager assignment</li>\n      <li>Care plan generation and HRA</li>\n      <li>Care team collaboration (alerts, tasks)</li>\n      <li>PII masking in UI/logs</li>\n      <li>Accessibility (WCAG 2.1 AA)</li>\n      <li>Performance (<2s response)</li>\n      <li>Mocked integrations and localStorage/in-memory persistence</li>\n    </ul>\n  </td><td>\n    <ul>\n      <li>Eligibility validation logic (owned by Eligibility/Enrollment cluster)</li>\n      <li>Benefit package configuration (owned by Benefits/Claims cluster)</li>\n      <li>Claims adjudication (owned by Benefits/Claims cluster)</li>\n      <li>Compliance/audit reporting (UI hints only; not full reporting)</li>\n      <li>Advanced analytics or custom reporting</li>\n      <li>Real backend, database, or external APIs</li>\n      <li>Authentication/SSO</li>\n      <li>Native mobile app</li>\n    </ul>\n  </td></tr>\n</table>\n\n### 1.5 Key Non-Functional Requirements\n\n<table>\n  <tr><th>NFR</th><th>Requirement</th><th>Target/Constraint</th></tr>\n  <tr><td>Performance</td><td>All UI actions must respond within 2 seconds</td><td>&lt;2s for all user actions</td></tr>\n  <tr><td>Accessibility</td><td>UI must comply with WCAG 2.1 AA standards</td><td>WCAG 2.1 AA</td></tr>\n  <tr><td>Security & Privacy</td><td>All PII masked/fake in UI/logs; no real PII</td><td>PII masking ut
