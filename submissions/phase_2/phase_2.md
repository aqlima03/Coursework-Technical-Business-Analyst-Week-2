# Purpose

The To-Be process map shows how debt recovery will work after introducing the Smart-Recovery portal.

The main change is that customers can access their account information and submit a promise-to-pay without needing to contact a collections representative. When something goes wrong, the portal records the issue and creates a case for the relevant team.

The workflow also defines how customer referrals are handled, how cases are assigned and how important actions are recorded.

# Actors

The BPMN diagram contains three lanes:

| Actor | Responsibility |
|---|---|
| Customer | Enters identity details, reviews their account, submits a promise-to-pay or requests assistance. |
| Portal | Verifies identity, retrieves account information, validates submissions, records failures and creates referrals. |
| Collections Representative | Reviews referrals, classifies cases, routes them to the appropriate owner and records decisions. |

Other roles involved in the exception and referral paths include the disputes case owner, compliance/legal case owner, collections manager, technical support/database owner and collections verification owner.

# Main Workflow

## Customer access and identity verification

The process starts when the customer enters the Smart-Recovery portal and provides their identity details.

The portal checks whether the information is valid.

There are two possible outcomes:

- **Verified:** The customer moves to account retrieval.
- **Not verified:** The customer is given one opportunity to correct their details and try again.

If the second attempt fails, the portal records the failure and creates a case for the Collections verification queue. The verification owner then reviews the case and contacts the customer.

This prevents failed verification attempts from being left without follow-up.

## Account retrieval

Once the customer's identity is verified, the portal retrieves their account summary from the legacy database.

The system checks whether the information is available.

- **Available:** The customer can review their account summary.
- **Unavailable:** The portal records the database error and creates a technical incident.

The technical support team or confirmed database owner investigates the issue and records the resolution or workaround.

The database access owner is still marked as requiring confirmation in the BPMN.

## Customer reviews their account

After the account information is retrieved, the customer can review their outstanding balance.

They then have two main options:

1. Submit a promise-to-pay.
2. Request help from a collections representative, including assistance with a payment arrangement.

The customer can also leave the session. If this happens, the portal records the abandonment and the last completed step. No promise-to-pay is created.

## Promise-to-pay submission

If the customer chooses to submit a promise-to-pay, they enter a proposed payment date and amount.

The portal checks that the date, amount and required fields are valid.

If the information is valid, the process moves to saving the promise-to-pay.

If the information is invalid, the customer can correct the details and retry once.

If the second attempt also fails, the portal records the validation failure, including the reason, and creates a tracked support work item. The portal support owner then investigates and follows up.

## Saving the promise-to-pay

After successful validation, the portal attempts to write the promise-to-pay to the customer's account record.

The system checks whether the write-back was successful.

- **Successful:** The portal records an audit entry containing the commitment, timestamp, account reference and status. It then confirms to the customer that their promise-to-pay has been recorded.
- **Unsuccessful:** The portal records the failed write-back and creates a technical incident for investigation.

The process ends successfully once the commitment has been recorded and confirmation has been provided.

Importantly, the confirmation means that the promise-to-pay has been saved. It does not mean that the customer has already made the payment.

# Customer Assistance and Case Management

If the customer requests assistance instead of submitting a promise-to-pay, the portal records the referral reason and preserves the relevant customer and account information.

It then creates a tracked referral and sends it to the collections representative.

## Case triage

The collections representative reviews the referral and classifies the case.

The BPMN includes the following review categories:

| Case category | Responsible role | Action |
|---|---|---|
| Dispute | Disputes case owner | Reviews the outstanding balance and supporting evidence. |
| Compliance/legal | Compliance/legal case owner | Reviews the case. The route owner needs confirmation from Daniel Okoye. |
| Manager escalation | Collections manager | Reviews the escalation and decides what intervention is required. |
| General support/payment-plan request | Assigned collections representative | Handles the customer's request. |

## Review outcome

After the relevant review, the outcome is recorded.

There are two possible outcomes:

- **Resolved or decision recorded:** The representative audits the assigned owner, category, decision and next action. The case is then closed or a next action is assigned to a named role.
- **Incorrect classification or wrong owner:** The case is returned to triage with a reason. Its previous history is preserved so that the representative can review and reassign it.

This creates a record of who handled the case and what needs to happen next.

# Exception Handling

The process includes specific routes for situations where the normal workflow cannot be completed.

| Exception | What happens | Follow-up |
|---|---|---|
| Identity verification fails twice | Failure is recorded and a tracked case is created. | Collections verification owner reviews it. |
| Account information unavailable | Database error and failed operation are recorded. | Technical incident is investigated. |
| Customer abandons session | Last completed step is recorded. | Session ends without creating a commitment. |
| Promise-to-pay is invalid twice | Validation failure and reason are recorded. | Portal support work item is created. |
| Promise-to-pay write-back fails | Failed operation is recorded. | Technical incident is created and investigated. |
| Case is incorrectly classified | Case is returned to triage with its history preserved. | Collections representative reviews it again. |

Each exception has a defined follow-up rather than simply ending when something goes wrong.

# Audit and Record Keeping

The portal records important activities throughout the process.

These include:

- Final identity verification failures.
- Database errors and failed operations.
- Abandoned customer sessions.
- Customer referral reasons.
- Promise-to-pay validation failures.
- Successful promise-to-pay submissions.
- Failed write-back attempts.

For referred cases, the collections representative also records the assigned owner, category, decision and next action.

These records provide a history of what happened during each case and make it easier to identify where an issue occurred.

# How the To-Be Process Improves the Current Workflow

The proposed process addresses several problems identified in the existing debt recovery workflow.

| Current problem | Proposed change |
|---|---|
| Customers rely on representatives for account information. | Customers can review their account summary through the portal. |
| Payment commitments require manual handling. | Customers can submit a promise-to-pay through self-service. |
| Invalid information can delay processing. | The portal validates submissions and allows one correction attempt. |
| Failed activities can be difficult to track. | The portal records failures and creates tracked work items or incidents. |
| Cases can be passed between teams without clear ownership. | Referrals are classified and routed to specific review roles. |
| There is limited visibility of previous actions. | Audit records capture important activities and decisions. |

# Measurable Outcomes Linked to Week 1 Pain Points

The To-Be BPMN process is designed to address the key operational challenges identified during Week 1. The following measurable outcomes demonstrate how the proposed improvements will reduce inefficiencies and improve Smart-Recovery's debt recovery process:

| Week 1 pain point | Proposed measurable outcome |
|---|---|
| High levels of manual administration    |   Reduce manual processing time by 40% through workflow automation. |
| Delays in customer communication    |   Reduce customer response and notification delays by 50% through automated communications. |
| Inefficient payment processing  |   Reduce payment processing time by 30% through streamlined payment handling. |
| Poor visibility of case progress    |	Achieve 100% visibility of case status through centralised case management and tracking. |
| Inconsistent follow-ups and missed actions  |	Reduce missed follow-ups by 60% through automated reminders and task allocation. |
| Low debt recovery efficiency    |	Increase successful debt recovery rates by 15% through improved case prioritisation and payment management. |

These outcomes provide measurable targets for evaluating the success of the proposed To-Be process. Each improvement directly addresses a pain point identified during Week 1, helping Smart-Recovery reduce operational inefficiencies, improve customer experience and increase overall debt recovery performance. The percentages represent proposed targets to be validated during implementation, rather than measured results.

# Summary

The proposed Smart-Recovery workflow allows customers to access their account information, submit a promise-to-pay and request assistance through one portal.

The portal handles identity verification, account retrieval, submission validation and audit recording. Cases that require further attention are sent to the collections team for review.

The process also includes retry limits and separate exception routes for verification failures, database errors, invalid submissions and unsuccessful write-back operations.

The main aim is to reduce the amount of manual work involved in routine debt recovery activities while making sure that cases requiring human intervention have a clear owner and recorded next action.