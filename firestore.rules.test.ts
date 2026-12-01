/**
 * Firestore Security Rules Adversarial Test Specification ("Dirty Dozen")
 *
 * Run against Firebase Local Emulator Suite when testing rules locally:
 *   firebase emulators:exec --only firestore "npx tsx firestore.rules.test.ts"
 *
 * This specification documents and validates all 12 adversarial payloads
 * against firestore.rules using @firebase/rules-unit-testing (optional dev setup).
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  description: string;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Self-Admin Promotion on User Signup',
    collection: 'users',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'User attempts to create /users/{uid} with role: "admin". Blocked by role in ["customer", "artisan"].',
  },
  {
    id: 2,
    name: 'Role Escalation on Profile Update',
    collection: 'users',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Customer attempts to update role or accountStatus on /users/{uid}. Blocked by affectedKeys().hasOnly().',
  },
  {
    id: 3,
    name: 'Artisan Self-Approval on Create',
    collection: 'artisans',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Artisan creates profile with approvalStatus: "approved". Blocked by approvalStatus == "pending".',
  },
  {
    id: 4,
    name: 'Artisan Self-Approval on Update',
    collection: 'artisans',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Artisan attempts to flip approvalStatus from pending/rejected to approved without admin privileges.',
  },
  {
    id: 5,
    name: 'Shadow Field Injection',
    collection: 'artisans',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Attacker injects undocumented field like isVerified: true. Blocked by keys().hasOnly() + affectedKeys().hasOnly().',
  },
  {
    id: 6,
    name: 'Cross-Tenant Artisan Modification',
    collection: 'artisans',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Artisan B tries to edit Artisan A record. Blocked by existing().uid == request.auth.uid.',
  },
  {
    id: 7,
    name: 'Unapproved Artisan Public Read Leak',
    collection: 'artisans',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    description: 'Visitor reads pending, rejected, or suspended artisan profile. Blocked by approvalStatus == "approved".',
  },
  {
    id: 8,
    name: 'Cross-User PII Scraping',
    collection: 'users',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    description: 'Authenticated user reads another user document containing phone/email. Blocked by owner/admin gate.',
  },
  {
    id: 9,
    name: 'Artisan Self-Review Exploit',
    collection: 'reviews',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Artisan creates review targeting their own artisanId. Blocked by artisan.uid != request.auth.uid.',
  },
  {
    id: 10,
    name: 'Out-of-Bounds Rating Value',
    collection: 'reviews',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Customer submits rating: 99 or non-integer float. Blocked by rating is int && rating >= 1 && rating <= 5.',
  },
  {
    id: 11,
    name: 'ID Poisoning Attack',
    collection: 'savedArtisans',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Attacker uses >128 char or non-alphanumeric ID. Blocked by isValidId().',
  },
  {
    id: 12,
    name: 'Unverified Email Admin Spoof',
    collection: 'admins',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Unverified token matching admin email string tries admin write. Blocked by email_verified == true.',
  },
];
