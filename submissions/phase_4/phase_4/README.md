# Smart-Recovery Portal Prototype (Legacy Trust)

A clickable HTML/CSS/JavaScript prototype of the Smart-Recovery customer portal, built for Phase 4 of the coursework. It demonstrates the future-state customer journey, business rules, decision points, validation and exception handling taken from the Phase 1 scope, Phase 2 To-Be workflow and Phase 3 Jira backlog.

It is **not** a production application: there is no backend, database, real authentication or payment processing. All customer data is fictional and held only in the browser's `sessionStorage`.

## Source of truth

| Phase | File | Used for |
|---|---|---|
| 1 | [`submissions/phase_1.md`](../submissions/phase_1.md) | Scope, exclusions, manual exception scenarios |
| 2 | [`submissions/phase_2/phase_2.md`](../submissions/phase_2/phase_2.md) | To-Be flow, retry limits, exception handling |
| 3 | [`submissions/phase_3/Jira.csv`](../submissions/phase_3/Jira.csv) | Story IDs, acceptance criteria |

Story IDs below are the backlog IDs (`SR-xx`). Their Jira keys are listed in the [story reference](#story-reference).

## Run locally

No build step or dependencies.

- **Simplest:** open `smart-recovery-prototype/index.html` in a browser.
- **Or serve it:** from this folder run `python3 -m http.server 8000` and visit <http://localhost:8000/index.html>.

Start from `index.html`. Opening it clears the demo session.

### Demo data (fictional)

| Scenario | Account reference | Postcode |
|---|---|---|
| Successful verification | `LT-100234` | `AB1 2CD` |
| Failed verification | any other valid-format pair, e.g. `LT-999999` | e.g. `ZZ1 1ZZ` |
| Verified, but account data unavailable | `LT-100567` | `CD3 4EF` |

## Screens

| File | Screen |
|---|---|
| `index.html` | 1. Landing page |
| `verification.html` | 2. Identity verification |
| `account-summary.html` | 3. Account summary |
| `choose-action.html` | 4. Choose next action |
| `payment-plan.html` | 5. Promise to pay |
| `confirmation.html` | 6. Confirmation |
| `support.html` | 7. Representative / unsupported case |
| `verification-failed.html` | 8. Failed verification |
| `rep-login.html` | 9. Representative login (staff, added after the Phase 4 brief) |
| `rep-account.html` | 10. Representative client account summary |

Staff route: `index.html` footer link → `rep-login.html` → `rep-account.html`. Sign in with `REP-001` / `Recover#1`, then look up `LT-100234` (summary) or `LT-100567` (data unavailable); an unknown reference shows "no matching account". Staff and customer sessions are separate, and staff pages redirect to `rep-login.html` if not signed in.

Shared files: `css/style.css`, `js/script.js`.

Every page has the annotation in an HTML comment at the top of the file and in a visible "Prototype annotation" panel at the bottom of the page. Each page except the landing page also has a "Prototype only: audit events" panel showing what the portal would record (SR-17).

## Main customer journey

Landing page → Identity verification → Account summary → Choose next action → Promise to pay → Confirmation

1. Click **Start**.
2. Enter `LT-100234` and `AB1 2CD`, then **Verify Identity**.
3. Review the account and click **Continue**.
4. Select **Make a promise to pay** and click **Continue**.
5. Enter an amount and a date (today or later), then **Confirm promise to pay**.
6. The confirmation screen shows a fictional reference, the amount and the date.

## Exception pathways

| # | Pathway | How to trigger it |
|---|---|---|
| 1 | **Failed verification:** Identity verification → Failed verification → Try Again *or* Representative support | Enter details that do not match, e.g. `LT-999999` / `ZZ1 1ZZ`. A second failure removes Try Again and creates a verification case. |
| 2 | **Ineligible payment arrangement:** Promise to pay → eligibility check → Representative support | Tick "I do not agree with the balance shown" and confirm; or submit invalid details twice; or use **Ask for a payment plan**. |
| 3 | Account data unavailable | Verify as `LT-100567` / `CD3 4EF`. No balance is shown and promise-to-pay is blocked. |
| 4 | Payment-plan, dispute or help request | Choose these on **Choose next action**. |
| 5 | Unverified access | Open `account-summary.html` (or any action page) directly. You are sent to verification. |

## Business rules demonstrated

| Rule | Source |
|---|---|
| Account information and actions are only available after verification; unverified visits are redirected. | SR-01, SR-02, SR-04 |
| A verification mismatch reveals no account information; the message is neutral. | SR-02, SR-03 |
| One verification retry; a second failure records the failure and creates a Collections verification case. | To-Be workflow |
| Unavailable data is never shown as a current balance; promise-to-pay is blocked and an alternative route is given. | SR-05, SR-21 |
| Only Phase 1 actions are offered; no automated affordability or eligibility decision; no online payment (excluded from Phase 1). | SR-06, SR-11, Phase 1 exclusions |
| Required fields; valid positive amount; real, non-past date; clear correction guidance; invalid entries create no commitment. | SR-08 |
| One correction attempt for an invalid promise-to-pay; a second failure is recorded and referred to support. | To-Be workflow |
| A disputed balance stops the promise-to-pay and is referred for manual review. | SR-12 |
| Payment-plan requests are reviewed by a representative. | SR-11 |
| Confirmation appears only after the promise is recorded, and says a promise was recorded, not that payment was received. | SR-09, SR-10 |
| Key events (verification, views, referrals, errors, confirmation) are logged with timestamps. | SR-17 |
| Help route is available throughout; exit is recorded without creating a commitment. | SR-13, SR-16 |
| Clear, accessible, mobile-friendly messages. | SR-22 |

## Screen-by-screen annotations

| Screen | Stories | Key data shown | Business rule | Next step | Branch outcome |
|---|---|---|---|---|---|
| **Landing page** (`index.html`) | SR-01, SR-20, SR-22 | Branding, portal heading, explanation, privacy/security reassurance | No account information before verification; clear explanation of what happens next | Start → `verification.html` | None; header help route → `support.html` |
| **Identity verification** (`verification.html`) | SR-01, SR-02, SR-17, SR-22 | Collected: account reference, postcode | Access only when details match the customer record; mismatch reveals nothing; required-field and format validation; one retry; outcome and timestamp recorded | Verify Identity (success) → `account-summary.html` | Failure → `verification-failed.html` (Exception 1) |
| **Failed verification** (`verification-failed.html`) | SR-03, SR-02, SR-17, SR-22, SR-13 | Neutral error, check-your-details guidance, retry and representative routes | Blocks account access and submission; neutral message with representative route; attempt recorded; second failure creates a verification case | Try Again → `verification.html` | Representative support → `support.html?reason=verification` (Exception 1) |
| **Account summary** (`account-summary.html`) | SR-04, SR-05, SR-21, SR-01, SR-20, SR-17, SR-22 | Name, account reference, outstanding balance, payment status, payment history, position explanation | Verified customers only; unavailable data not shown as current and blocks commitment; view recorded | Continue → `choose-action.html` | Data unavailable → error and `support.html?reason=data`; unverified → `verification.html` |
| **Choose next action** (`choose-action.html`) | SR-06, SR-07, SR-11, SR-12, SR-13, SR-22 | Balance; promise-to-pay, payment-plan discussion, dispute, representative | Only Phase 1 actions; no automated eligibility decision; option required | Promise to pay → `payment-plan.html` | Payment plan / dispute / help → `support.html?reason=payment-plan` / `dispute` / `help` |
| **Promise to pay** (`payment-plan.html`) | SR-07, SR-08, SR-12, SR-11, SR-18, SR-17, SR-22 | Collected: amount, date, dispute flag; shown: balance, reference, summary | Required fields, valid amount and date; one correction then referral; dispute stops submission; promise is not a payment | Confirm promise to pay → `confirmation.html` | Dispute or two validation failures → `support.html` (Exception 2); instalments → `support.html?reason=payment-plan` |
| **Confirmation** (`confirmation.html`) | SR-10, SR-09, SR-17, SR-22 | Fictional reference, account, amount, date, next steps | Only after a successful recording; says promise recorded, not payment received; event recorded | Return to `account-summary.html` or Exit → `index.html` | None (end of main journey) |
| **Representative login** (`rep-login.html`) | SR-20, SR-17, SR-22 | Collected: staff ID, password (fictional demo credentials) | Operational information restricted to authorised roles; required fields; neutral failure message; outcomes recorded | Sign in → `rep-account.html` | Failed sign-in → retry; unauthenticated staff-page access → this page |
| **Representative client account summary** (`rep-account.html`) | SR-04, SR-05, SR-20, SR-17, SR-13, SR-18, SR-22 | Collected: client account reference. Shown: name, reference, balance, status, payment history | Signed-in staff only; same approved fields as customer view; unavailable data never shown as a balance; lookups logged with staff ID | Look up another client, or Sign out → `rep-login.html` | Not found / data unavailable → message on page; not signed in → `rep-login.html` |
| **Representative / unsupported case** (`support.html`) | SR-13, SR-18, SR-11, SR-12, SR-03, SR-05, SR-08, SR-21, SR-17, SR-22 | Referral reason, outcome, queue, reference, account reference (verified only), next steps | Hand-off retains context; dispute stops promise-to-pay; manual payment-plan review; no account data after failed verification | Back to account summary / verification, or Exit | Destination of Exceptions 1 and 2 and the dispute, payment-plan, data and help routes |

## Story reference

| Story | Jira key | Title |
|---|---|---|
| SR-01 | KAN-8 | Define secure customer access rules |
| SR-02 | KAN-9 | Verify customer identity |
| SR-03 | KAN-10 | Handle failed identity verification |
| SR-04 | KAN-11 | Retrieve and display account summary |
| SR-05 | KAN-12 | Handle unavailable or incomplete account data |
| SR-06 | KAN-13 | Present available customer next steps |
| SR-07 | KAN-14 | Capture promise-to-pay details |
| SR-08 | KAN-15 | Validate promise-to-pay submission |
| SR-09 | KAN-16 | Record commitment against the correct account |
| SR-10 | KAN-17 | Confirm that a promise has been recorded |
| SR-11 | KAN-18 | Capture payment-plan request for manual assessment |
| SR-12 | KAN-19 | Refer disputed balances for manual review |
| SR-13 | KAN-20 | Provide a manual help route |
| SR-16 | KAN-25 | Record abandoned portal sessions |
| SR-17 | KAN-26 | Maintain an audit trail of portal activity |
| SR-18 | KAN-22 | Manual referral & representative hand-off routing (reference item) |
| SR-20 | KAN-29 | Protect customer and account data |
| SR-21 | KAN-23 | Handle integration delays and service interruptions |
| SR-22 | KAN-30 | Use clear and accessible customer messages |

## Not demonstrated, assumptions and open points

- **Online payment is not offered.** Phase 1 excludes automated payment processing, so "pay the outstanding balance" is represented by a promise to pay. The confirmation says this is not a payment.
- **No automated payment plan.** Phase 1 excludes advanced payment-plan selection, and SR-06/SR-11 say no automated eligibility decision is made. Payment plans are therefore a request routed to a representative (SR-11). The promise-to-pay form has no frequency field because the backlog only defines amount and date (SR-07).
- **Eligibility rules.** The backlog does not define numeric thresholds ("amount and date meet agreed business rules", SR-08), so none are invented. The prototype only checks that the amount is a positive number and the date is real and not in the past. The "eligibility check" uses the documented rules: disputed balance, two failed validations, and unavailable data.
- **Verification details.** SR-02 says "approved verification details" without naming them. Account reference and postcode are an assumption.
- **Representative contact route.** SR-03 refers to an "approved representative contact route", but none is documented, so the portal refers to the contact details on the customer's account letter instead of a phone number.
- **Not simulated:** legal/compliance and manager escalation (SR-14, SR-15, which are representative-side triage in the To-Be workflow), write-back failure and retry (SR-09, SR-21), reporting (SR-19, SR-23), and security controls (SR-20).
- **Representative login has no dedicated backlog story.** It was requested after the Phase 4 brief. It is annotated against the closest stories (SR-20 role-restricted operational information, SR-04, SR-17) rather than a new ID. Consider adding a story (e.g. representative access to client account summaries) to Jira. The authentication method, roles and any lockout rules are undocumented, so none are simulated beyond a single fictional demo account.
- SR-18 is marked in Jira as a reference item whose standalone scope still needs confirming.
- Balances, names and history are fictional demo values only. They are not drawn from the ROI model.
