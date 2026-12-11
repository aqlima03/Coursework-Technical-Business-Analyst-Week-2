# Smart-Recovery — Executive Briefing Speaker Notes

## Slide 1 — Recommendation
I recommend staged mobilisation for two Phase 1 priorities: O-01 Follow-Up Ownership & Reminders, and O-02 Unified View & Auto-Status Sync.

O-01 addresses the immediate follow-up control gap. O-02 provides the trusted account information and status foundation needed to support more consistent recovery activity.

The workbook gives separate build estimates of £45,000 for O-01 and £85,000 for O-02. These are estimates, not a confirmed combined funding envelope. I am asking for approval to mobilise, complete delivery sizing and return with a confirmed budget.

## Slide 2 — Discovery: the follow-up gap
The account and tracker sample contains 3,214 unique accounts. Of these, 473 — 14.7% — have no next follow-up date.

Those accounts represent £445,757 of the £3,029,731 overdue value in the sample. That is also 14.7%.

This demonstrates a measurable operational control gap: accounts can remain overdue without a scheduled next action. It does not mean that all £445,757 will be recovered. It gives us a clear baseline against which to measure improvement.

## Slide 3 — Operational baseline
The tracker contains 58 unique recovery representatives and 3,214 unique accounts.

The observed tracker sample averages 557.6 logged hours per month. The model calculates a maximum team capacity of 7,917 productive hours per month, based on 58 representatives, 21 working days and 6.5 productive hours per day.

The 14.20× scaling factor is capped by that team capacity. It is important to distinguish the observed sample hours from the modelled team capacity; they are not the same measure.

## Slide 4 — ROI and value case
O-01 has a £45,000 build estimate and a £51,750 Year 1 cost. In the Base scenario, the model estimates £97,461 in phased uplift, £45,711 net cash, an 88.3% 12-month ROI and 6.4-month payback.

However, the Zero-Uplift scenario produces a negative £51,750 net result with no payback. The return is therefore sensitive to the uplift assumptions, which are low confidence.

O-02 has an £85,000 build estimate and a £96,475 Year 1 cost. It releases an estimated 9.54 FTE-equivalent capacity, but has no standalone Base cash payback. Finance values freed non-headcount hours at zero cash, so this must be presented as capacity rather than cash savings.

## Slide 5 — Scope and prioritisation
Phase 1 includes O-01 and O-02. Together, they establish clearer ownership, more reliable account status, next-action dates, reminders and exception handling.

The portal opportunities are deferred. O-03, Online Balance & Next-Step View, and O-04, Online Promise-to-Pay Capture, are Phase 2 opportunities. O-05, the Eligible Repayment-Plan Portal, is a later Phase 3 opportunity.

The Smart-Recovery To-Be BPMN describes a broader customer portal journey, including promise-to-pay and representative support. That is useful future-state design, but it does not change the Phase 1 funding recommendation. The foundation should be established before expanding the customer-facing scope.

## Slide 6 — Proposed To-Be portal journey
The BPMN begins when a customer enters the portal and submits identity details. Identity is checked, with one retry permitted. If verification still fails, the failure is audited and a tracked case is created for the Collections verification queue.

Once identity is verified, the portal retrieves the account summary from the legacy database. If the data is unavailable, the failure is audited and a technical incident is raised.

The customer can then choose to submit a promise-to-pay date and amount or request representative help or a payment arrangement. Promise details are validated, with one correction retry. A final validation failure is audited and sent to a tracked portal-support work item.

A valid promise is written to the account record. Successful write-back is audited with the commitment, timestamp, account reference and status. The customer is told that the promise has been recorded — not that payment has been received. Failed write-back creates an audited technical incident.

Help requests preserve the account context and referral reason before entering representative triage. The BPMN includes routes for disputes, compliance/legal cases, manager escalation and general support. Review outcomes record the decision, owner and next action. Misclassified cases return to triage with their history preserved.

Abandoned sessions are also audited, with no commitment created.

## Slide 7 — Readiness and dependencies
The project has a prioritised backlog, a Phase 4 clickable prototype and a detailed To-Be BPMN. These are design artefacts; they do not demonstrate that the portal is built, integrated or production-ready.

Before implementation, the team needs to test identity verification and retry limits, legacy account retrieval, promise validation, successful and failed write-back, audit records, abandonment and referral handling.

The BPMN also contains ownership and routing points that need resolution. The database incident owner is marked as TBC, and the compliance/legal route owner needs confirmation.

There is also a routing inconsistency: the “General support / payment-plan request” flow from RouteCase points to an incident end event, while a separate “CR Rep” flow points to GeneralReview. This needs correcting before build commitment.

## Slide 8 — Adoption and risk
The main adoption risks are staff workarounds, unclear ownership, stale account status, disruption during rollout and inappropriate contact with vulnerable customers.

Mitigations include involving representatives in the design, providing role-based training, agreeing ownership and reminder rules, reconciling account status, and routing mismatches into an exception queue.

A staged pilot will allow the team to gather feedback and resolve issues before wider rollout. Human review, suppression and escalation controls are important safeguards, particularly where customer circumstances require individual handling.

## Slide 9 — Decision and next steps
The decision requested is approval to mobilise O-01 and O-02, with an executive sponsor and named Operations, Product and IT leads.

The build estimates remain separate: £45,000 for O-01 and £85,000 for O-02. The funding envelope should be confirmed after delivery sizing rather than assumed from these estimates.

Following approval, the team should validate scope, data quality and integration requirements, resolve the BPMN ownership and routing gaps, and return with a confirmed delivery plan and budget.

The controlled pilot should measure follow-up-date completeness, overdue value without a next action, reminder outcomes, staff adoption and customer outcomes.