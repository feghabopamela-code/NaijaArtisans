# NaijaArtisans

**Find Skilled Artisans Around You, Anytime, Anywhere.**

NaijaArtisans is a multipage, role-based web application connecting customers in Port Harcourt, Rivers State (and across Nigeria) with administrator-vetted skilled tradespeople.

---

## Architecture & Role Dashboards

- **Public Pages**: `/`, `/find-artisans`, `/categories`, `/artisan/:id`, `/about`, `/contact`, `/faq`, `/login`, `/register`, `/privacy-policy`, `/terms`
- **Artisan Workspace** (`/artisan/*`): Overview, My Profile (create/edit/resubmit), Portfolio Uploader, Services & Availability, Application Status, Notifications, Settings
- **Customer Account** (`/customer/*`): Overview, Saved Artisans, My Reviews, My Reports, Notifications, My Profile, Settings
- **Administrator Console** (`/admin/*`): Live Overview, Application Review Queue, Artisan Management, Customer Management, Category Management, Reviews Moderation, Reports Investigation, Featured Artisans, Announcements, Analytics, Settings

---

## Firebase Configuration & Console Steps

This project is provisioned with `firebase-applet-config.json` (Cloud Firestore + Google Sign-In). To enable **Email/Password authentication** and **Firebase Storage** in your Firebase Console (`consummate-era-42w8r`):

1. **Enable Email/Password Sign-In**:
   - Open Firebase Console -> **Authentication** -> **Sign-in method** -> Enable **Email/Password**.
2. **Initialize Firebase Storage**:
   - Open Firebase Console -> **Storage** -> **Get started** -> Deploy `storage.rules`:
     ```bash
     firebase deploy --only storage
     ```
   - *Note*: While Firebase Storage is being configured, verified users can still upload JPEG/PNG/WebP images (<= 3 MB) via the authenticated Express fallback endpoint (`POST /api/uploads`).
3. **Deploy Firestore Indexes**:
   ```bash
   firebase deploy --only firestore:indexes
   ```
4. **Initial Administrator Access**:
   - Sign in using Google with `feghabopamela@gmail.com` to access `/admin/dashboard` and automatically initialize the 12 default Nigerian trade categories in Firestore.
   - Additional administrators can be added securely in `/admins/{uid}` inside Firestore.

---

## Security Rules & Testing

- **Firestore Rules**: Defined in `firestore.rules` (enforcing default-deny, strict schema allowlists, server timestamps via `request.time`, PII isolation on `/users`, public visibility strictly for `approvalStatus == "approved"`, self-review prevention, and admin-only moderation).
- **Storage Rules**: Defined in `storage.rules` (enforcing verified owner paths and `<= 5 MB` image MIME validation).
- **Rule Linting**:
  ```bash
  npx eslint firestore.rules
  ```
- **Adversarial Rule Spec ("Dirty Dozen")**: Documented in `security_spec.md` and `firestore.rules.test.ts` for testing with the Firebase Local Emulator Suite:
  ```bash
  firebase emulators:exec --only firestore "npx tsx firestore.rules.test.ts"
  ```

---

## Environment Variables

See `.env.example` for optional overrides (`VITE_FIREBASE_*` if connecting an external Firebase project, and `VITE_SOCIAL_*` if configuring real social media links). Never store private keys or Firebase Admin service accounts in client code.

---

## Running & Building

```bash
npm install
npm run dev      # Runs Express + Vite middleware on port 3000
npm run lint     # TypeScript typecheck
npm run build    # Production Vite bundle -> dist/
npm run start    # Runs production Express server
```

---

## Acceptance Test Checklist

1. **Customer Registration**: Register as Customer -> lands on `/customer/dashboard`.
2. **Artisan Registration**: Register as Artisan -> submit profile -> status is `pending` and hidden from public search.
3. **Admin Approval**: Admin approves pending application -> profile appears in `/find-artisans` and `/artisan/:id`.
4. **Admin Rejection & Resubmission**: Admin rejects with reason -> artisan views reason on `/artisan/application-status` and resubmits.
5. **Suspension & Reactivation**: Admin suspends approved artisan -> hidden from search; reactivating restores visibility.
6. **Multi-Filter Search**: Search by keyword, category, Rivers State, LGA, neighbourhood (prioritising exact neighbourhood matches), and availability.
7. **Direct Contact**: Call (`tel:`) and WhatsApp (`https://wa.me/234...`) buttons open native handlers.
8. **Saved Artisans, Reviews & Reports**: Verified customers save favourites, submit 1–5 star reviews (no self-reviews/duplicates), and report profiles.
9. **Role & Data Protection**: Customers/Artisans attempting `/admin/*` receive Access Denied; `firestore.rules` blocks cross-user tampering.
