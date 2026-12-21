# Firestore Security Specification (`mainstay-pos` / `atthoriqi-154406`)

## 1. Data Invariants
1. Every document in `/owner_reports/{reportId}` and `/owner_notes/{noteId}` belongs strictly to the authenticated, email-verified user whose `request.auth.uid == resource.data.ownerId`.
2. Unauthenticated users or unverified emails (`email_verified != true`) cannot read, list, create, update, or delete any document.
3. Document IDs must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
4. `ownerId` and `createdAt` are immutable after creation; `createdAt` (on create) and `updatedAt` (on create/update) must equal `request.time`.
5. No shadow/unexpected fields are permitted on create (`hasOnly`) or update (`affectedKeys().hasOnly(...)`).
6. All strings carry strict `.size()` upper bounds matching `firebase-blueprint.json`; all numeric fields are constrained as `int` or `float` (`is number`).
7. `allow list` enforces `resource.data.ownerId == request.auth.uid` on the server so clients cannot scrape other users' documents.

## 2. The "Dirty Dozen" Malicious Payloads (Must Return PERMISSION_DENIED)
1. **Identity Spoofing on Create**: `POST /owner_reports/r1` with `ownerId: "victim-uid"` when `auth.uid == "attacker-uid"`.
2. **Unverified Email Write**: `POST /owner_reports/r2` with `auth.token.email_verified == false`.
3. **Shadow Field Injection on Create**: `POST /owner_reports/r3` including extra field `isAdmin: true`.
4. **Shadow Field Injection on Update**: `PATCH /owner_reports/r1` updating `note` plus `grandTotalOmzet: 999999999` or `ghost: true`.
5. **Owner Reassignment on Update**: `PATCH /owner_reports/r1` changing `ownerId` to another UID.
6. **Client Timestamp Forgery**: `POST /owner_reports/r4` setting `createdAt` to a past client timestamp instead of `request.time`.
7. **Immutable Timestamp Tampering**: `PATCH /owner_reports/r1` altering `createdAt`.
8. **ID Poisoning**: `POST /owner_reports/<200-char-invalid-id$!>` violating `isValidId(reportId)`.
9. **Oversized String Poisoning (DoW)**: `POST /owner_notes/n1` with `content` length > 2000 chars or `title` length > 120 chars.
10. **Invalid Enum Category**: `POST /owner_notes/n2` with `category: "arbitrary-hack"`.
11. **Blanket Collection Scrape**: `LIST /owner_reports` without `where('ownerId', '==', auth.uid)`.
12. **Cross-User Read/Delete**: `GET` or `DELETE /owner_reports/victim-doc` by a different authenticated user.
