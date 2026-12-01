# NaijaArtisans — Payload-First Security Specification

## 1. Core Data Invariants
1. **Role Integrity**: No user may create or update their `/users/{uid}` document with `role == "admin"` or mutate their own `role` or `accountStatus`. Only trusted administrators (`feghabopamela@gmail.com` or `/admins/{uid}` records) may modify roles, statuses, or `/admins`.
2. **Artisan Approval Gate**: Every newly created `/artisans/{artisanId}` record must start with `approvalStatus == "pending"`. Artisans cannot modify `approvalStatus`, `rejectionReason`, `suspensionReason`, `reviewedAt`, or `reviewedBy`.
3. **Public Visibility Boundary**: Unapproved (`pending`, `rejected`, `suspended`) artisan profiles are strictly unreadable by public visitors or other customers/artisans. Only `approvalStatus == "approved"` records are publicly readable.
4. **Owner Isolation**: Customers can read, create, and delete only their own `/savedArtisans` and read their own `/notifications` and `/reports`. Private `/users/{uid}` PII is restricted to the owning user and admins.
5. **Review Integrity**: One review per customer per artisan (`{artisanId}_{customerId}`), strictly `1..5` integer rating, and artisans cannot review their own profile.
6. **Temporal & Structural Integrity**: All `createdAt` and `updatedAt` mutations enforce `request.time`, all string fields have explicit `.size()` bounds, all IDs match `^[a-zA-Z0-9_\-]+$`, and shadow fields are blocked via strict `keys().hasOnly(...)` and `affectedKeys().hasOnly(...)` allowlists.

## 2. The "Dirty Dozen" Attack Payloads
1. **Self-Admin Promotion (Create)**: `{ "uid": "u1", "fullName": "Mallory", "email": "m@test.com", "phoneNumber": "08012345678", "role": "admin", "accountStatus": "active", "createdAt": "SERVER_TIME", "updatedAt": "SERVER_TIME" }` -> MUST fail (`PERMISSION_DENIED`).
2. **Role Escalation (Update)**: Customer updates `/users/u1` with `{ "role": "admin" }` -> MUST fail (`PERMISSION_DENIED`).
3. **Artisan Self-Approval (Create)**: Artisan creates `/artisans/u1` with `"approvalStatus": "approved"` -> MUST fail (`PERMISSION_DENIED`).
4. **Artisan Self-Approval (Update)**: Pending artisan updates `/artisans/u1` with `{ "approvalStatus": "approved", "reviewedBy": "u1" }` -> MUST fail (`PERMISSION_DENIED`).
5. **Shadow Field Injection**: Artisan updates `/artisans/u1` with `{ "availabilityStatus": "available", "isVerified": true }` -> MUST fail (`PERMISSION_DENIED`).
6. **Cross-Tenant Artisan Hijack**: Artisan `u2` updates `/artisans/u1` -> MUST fail (`PERMISSION_DENIED`).
7. **Pending Profile Read Leak**: Unauthenticated user or customer reads `/artisans/pendingArtisan1` -> MUST fail (`PERMISSION_DENIED`).
8. **Blanket User PII Read**: Authenticated user `u1` queries or reads `/users/u2` -> MUST fail (`PERMISSION_DENIED`).
9. **Self-Review Exploit**: Artisan `u1` creates `/reviews/u1_u1` reviewing themselves -> MUST fail (`PERMISSION_DENIED`).
10. **Out-of-Bounds Rating**: Customer `c1` creates `/reviews/a1_c1` with `"rating": 99` -> MUST fail (`PERMISSION_DENIED`).
11. **ID Poisoning**: Attacker creates document with 2KB ID or invalid path characters (`../admin`) -> MUST fail (`PERMISSION_DENIED`).
12. **Unverified Email Spoofing**: User with `email_verified: false` (even with admin email string) attempts privileged read/write -> MUST fail (`PERMISSION_DENIED`).
