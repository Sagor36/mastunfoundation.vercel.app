# Security Specification — Mastul Foundation Donation Platform

## 1. Data Invariants
1. Public users can submit donations ONLY with `status == 'PENDING'`, valid positive `amount` (`10` to `10000000`), valid phone format, and non-empty alphanumeric `transactionId`.
2. Every public donation creation MUST atomically create a matching `trx_locks/{transactionId}` document in the same batch (`existsAfter`), preventing duplicate or replay transaction IDs.
3. Donor PII (`donorName`, `donorPhone`, `transactionId`, `senderPhone`) in `/donations` and `/inquiries` is strictly restricted to verified admins (`isAdmin()`). Public users cannot `get`, `list`, `update`, or `delete` donations or inquiries.
4. Only verified admins (`request.auth != null && request.auth.token.email_verified == true` and bootstrapped admin email or `/admins/{uid}` record) can approve/reject donations, manage categories, projects, news, videos, and site settings.
5. Public users cannot self-assign admin roles in `/admins/{uid}`.
6. All document IDs are hardened via `isValidId()` and all strings enforce explicit `.size()` bounds.
7. All `createdAt` and `updatedAt` timestamps MUST equal `request.time`, and `createdAt` is immutable on update.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Public donor submits donation with `status: "APPROVED"` (State shortcutting).
2. Public donor submits donation with `amount: -500` or `amount: 0` (Negative/zero amount).
3. Public donor submits donation with extra ghost field `isVerified: true` (Shadow field injection).
4. Public donor submits duplicate `transactionId` whose `trx_locks/{trxId}` already exists (Replay/duplicate submission).
5. Public donor submits donation without matching atomic `trx_locks/{trxId}` write (`existsAfter` check fails).
6. Unauthenticated or non-admin user attempts `list` or `get` on `/donations` (PII scraping).
7. Unauthenticated user attempts `update` on `/donations/{id}` to mark `status: "APPROVED"` (Unauthorized verification).
8. Admin update attempts to mutate immutable `donorName`, `amount`, `transactionId`, or `createdAt` on `/donations/{id}` (Audit trail tampering).
9. Authenticated non-admin user with `email_verified: false` claiming admin email attempts write to `/site_settings/main` (Email spoofing).
10. Authenticated non-admin user attempts `create` on `/admins/{ownUid}` to escalate privilege (Self-assigned role).
11. Unauthenticated user injects 2MB string into `donorName` or document ID `{donationId}` (Resource poisoning / Denial of Wallet).
12. Public user submits `/inquiries` with `status: "REVIEWED"` or missing `createdAt == request.time` (Status/temporal tampering).
