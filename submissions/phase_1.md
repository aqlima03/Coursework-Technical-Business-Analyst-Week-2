# Phase 1 Objective

Phase 1 will deliver a customer self-service portal that allows customers to verify their identity, view outstanding account information and submit promises to pay.

The initial release will focus on reducing avoidable calls to collections representatives, improving payment commitment capture and strengthening data accuracy and auditability.

The portal will also provide manual escalation routes for customers who cannot complete the self-service process. Automated routing and complex collections decisions will remain outside Phase 1.

# Included Capabilities

| Capability | Business justification | Week 1 opportunity |
|---|---|---|
| Identity verification | Ensures customers access the correct account securely. | Customer self-service |
| Customer account summary | Reduces avoidable calls by allowing customers to view outstanding balances. | Reduced manual contact |
| Promise-to-pay capture | Allows customers to submit payment commitments directly through the portal. | Improved payment commitment capture |
| Commitment confirmation | Confirms that customer submissions have been received and recorded. | More reliable commitment management |
| Data validation | Reduces incomplete or incorrect customer submissions. | Improved data quality |
| Audit logging | Records customer actions, timestamps and changes to support Daniel's compliance requirements. | Better traceability and accountability |
| Basic management reporting | Tracks portal usage, payment commitments and customer adoption. | Improved operational reporting |
| Manual exception handling | Gives customers a route to human support when self-service cannot resolve their issue. | Reduced operational disruption |

The opportunity descriptions should be checked against the exact ranking and labels in the Week 1 ROI model before final approval.

# Manual Exception Handling

Automated case routing is excluded, but the portal must account for situations where customers cannot complete the normal journey.

| Scenario | Expected system behaviour |
|---|---|
| Identity verification fails | Prevent account access and direct the customer to a representative. |
| Customer disputes their balance | Stop promise-to-pay submission and refer the case for manual review. |
| Customer needs assistance | Provide a clear route to collections support. |
| Legal or compliance concern | Flag the case for compliance/legal review. |
| Manager intervention required | Refer the case to a manager for review. |
| Legacy database unavailable | Display an error, prevent incomplete submissions and provide alternative contact instructions. |

These scenarios must appear consistently in three deliverables:

- **Camunda To-Be workflow:** Shows the main journey and all manual exception paths.
- **Jira backlog:** Includes separate user stories and acceptance criteria for each escalation scenario.
- **Annotated prototype:** Shows the relevant error messages, referral instructions and escalation screens.

# Excluded Capabilities

| Capability | Reason for exclusion |
|---|---|
| Automated specialist case routing | Requires complex decision rules. Manual escalation covers these cases initially. |
| Advanced payment-plan selection | May require affordability assessments and additional approvals. |
| Automated payment processing | Requires payment-provider integration and further security and compliance work. |
| Automated collections decisions | Disputes, vulnerability and complex cases require human judgement. |
| AI-driven customer interactions | Adds technical and compliance complexity before the basic portal has been tested. |
| Advanced SMS and multi-channel automation | Can be considered after the initial portal has demonstrated value. |

# Assumptions

The proposed scope depends on the following assumptions:

1. Existing customer and debt account information can be accessed from the legacy database.
2. The database provides a supported method of retrieving customer records and outstanding balances.
3. A controlled method exists to record promise-to-pay commitments against the correct customer account.
4. Customer identity verification can use an approved authentication mechanism.
5. Compliance and data protection stakeholders will approve the proposed customer-facing processes.
6. Collections representatives will participate in requirements reviews, testing and training.
7. Customers can access the portal and retain an alternative route to contact representatives.
8. Phase 1 can be delivered without replacing the existing collections platform.

These assumptions must be checked before development commitments are made.

# Legacy Database Dependencies and Ownership

The existing 20-year-old database is a major technical dependency. The following capabilities rely on access to it.

| Capability | Dependency | Assumption to validate |
|---|---|---|
| Identity verification | Read access to customer records. | Customer identifiers are accurate and accessible. |
| Account summary | Read access to balances and account status. | Information can be retrieved securely and reliably. |
| Promise-to-pay | Write-back access to record customer commitments. | A supported method exists to save commitments against the correct account. |
| Audit logging | Storage of customer actions and changes. | An approved audit store is available if the legacy database cannot support this. |
| Management reporting | Access to portal activity and commitment information. | Data can be extracted without affecting database performance. |

## Database validation and ownership plan

Each assumption must be recorded in the Jira backlog with the following information:

- Assumption being tested.
- Related user story or capability.
- Named owner.
- Person responsible for validating the assumption.
- Target validation date.
- Validation outcome and evidence.
- Any follow-up action required.

| Assumption | Owner | Validated by | Target validation date | Status |
|---|---|---|---|---|
| Customer records can be accessed. | TBC | TBC | 9 December | Pending |
| Account balances can be retrieved. | TBC | TBC | 9 December | Pending |
| Promise-to-pay commitments can be written back. | TBC | TBC | 9 December | Pending |
| Audit information can be stored securely. | TBC | TBC | 9 December | Pending |
| Reporting data can be extracted safely. | TBC | TBC | 9 December | Pending |

**Open item: Database access owner**

The person responsible for legacy database access has not yet been identified.

The project team will:
1. Ask Gareth to identify the correct database access contact.
2. If Gareth cannot confirm, ask Daniel.
3. If neither knows, retain the ownership question as an open Jira item.
4. Flag the unresolved ownership issue in the executive briefing.

No database access owner will be assumed until the correct contact has been confirmed.

## Technical validation required

Before development begins, the technical contact must confirm:

- Whether the database supports APIs or another approved integration method.
- Available read and write permissions.
- Accuracy and completeness of customer records.
- Expected response times and database capacity.
- How failed integrations and incomplete submissions will be handled.

If direct write-back is unavailable, an alternative controlled recording mechanism must be agreed before promise-to-pay functionality is released.

# ADKAR Risks and Mitigations

| Stakeholder | Main adoption risk | Mitigation |
|---|---|---|
| Customers | Confusing screens cause abandoned submissions and more calls. | Use a clear mobile-friendly design, field validation and confirmation messages. |
| Collections representatives | Staff bypass the portal because it adds work or lacks useful functionality. | Involve representatives in testing, provide training and include manual escalation. |
| Managers and compliance | Lack of confidence in data accuracy and audit records. | Introduce mandatory validation, audit logging and regular reporting. |

Staff feedback and portal adoption will be reviewed during the pilot.

# Revised Deliverables Schedule

| Date | Deliverable | Estimated effort | Potential blocker |
|---|---|---|---|
| 8 December | To-Be workflow, including manual exception paths. | 4 hours | Agreement on escalation responsibilities and exception handling. |
| 9 December | Jira backlog, database dependencies and ownership checks. | 5 hours | Database access contact and technical assumptions still need confirmation. |
| 10 December | Annotated prototype and one-page executive deck storyline. | 5–6 hours | Prototype must match the agreed workflow and backlog. |
| 11 December | Prototype refinement, consistency checks, executive deck and speaker notes. | 4–5 hours | Outstanding feedback or changes to the agreed scope. |
| 12 December | Presentation recording and final submission review. | 2–3 hours | Recording availability and final approval. |

## Executive deck preparation

To avoid starting the presentation from scratch on 11 December, a one-page storyline will be drafted on 10 December.

It will cover:

1. The current collections problem.
2. The business opportunity.
3. The recommended Phase 1 scope.
4. Technical dependencies and operational risks.
5. The proposed delivery approach and decision required.

The full Pyramid Principle presentation, speaker notes and visual design will be completed on 11 December.

The prototype remains the priority on 10 December. The storyline will stay to one page so it does not take time away from the prototype.

# Delivery Contingency

If the schedule slips, the team will protect the core customer journey and compliance requirements.

**Must remain in Phase 1:**
- Identity verification.
- Customer account summaries.
- Promise-to-pay capture.
- Manual exception and escalation paths.
- Data validation and audit logging.

**Can be simplified or deferred:**
- Advanced dashboard filters.
- Additional reporting visuals.
- Non-essential interface styling.
- Additional customer engagement features.

The team will reduce visual polish and secondary reporting features before removing core functionality or compliance controls.

# Why This Scope Is Credible

The proposed scope addresses the main opportunities identified during Week 1: reducing avoidable customer contact, improving payment commitment capture and strengthening data quality. Promise-to-pay is included to meet Gareth's operational requirements, while identity verification, validation, audit logging and reporting address Daniel's requirements.

The existing collections platform will remain in place, reducing the amount of change required. The main technical uncertainty is the 20-year-old database, particularly whether it supports the read access and promise-to-pay write-back the portal needs. The project will identify the database access owner through Gareth or Daniel and validate the technical assumptions before development commitments are made.

Priya's feedback has been incorporated through manual exception paths, story-level database dependencies, explicit ownership checks and additional time for refinement. The one-page executive storyline will also be prepared ahead of the full presentation, leaving 11 December for final deck preparation rather than starting from scratch.

