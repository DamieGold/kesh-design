# Kesh Design Backend Security Specification

## 1. Data Invariants
1. **Default Deny**: Every unmatched path is denied read and write access.
2. **Verified Owner Gate**: Storefront mutations (`siteConfig`, `services`, `fabrics`, `gallery`, `faqs`, `mediaAssets`) and private client inbox reads/updates (`orders`, `inquiries`) strictly require an authenticated user with `email_verified == true` who matches a bootstrapped owner email (`goldminedigitalnetworks@gmail.com`, `funbikesh@gmail.com`, or `daredasam@gmail.com`) or exists in `admins/{uid}`.
3. **PII Isolation**: `orders` and `inquiries` allow public `create` ONLY with initial status `'new'`, empty `adminNotes`, server timestamp validation (`request.time`), and strict schema/length checks. Public `get`, `list`, `update`, and `delete` are forbidden.
4. **Public Catalog Scoping**: Public `list` queries on `services`, `fabrics`, `gallery`, and `faqs` are explicitly constrained to `resource.data.isActive == true` unless the caller is a verified owner.
5. **Strict Schema & Volumetric Bounds**: All documents enforce `hasAll` + `hasOnly` key sets, string `.size()` ceilings synchronized with `firebase-blueprint.json`, safe URL validation (blocking `javascript:` and `data:` links on editable CTA targets), and `isValidId()` path hardening.
6. **Temporal & Identity Integrity**: All `createdAt` / `updatedAt` timestamps must equal `request.time`, `createdAt` is immutable on update, and `updatedBy` / `uploadedBy` must equal `request.auth.uid`.

## 2. The Dirty Dozen Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated CMS Tamper**: Anonymous `update` on `/siteConfig/main` attempting to change `heroTitle`.
2. **Unverified Admin Email Spoof**: Signed-in user with `email: "funbikesh@gmail.com"` and `email_verified: false` writing `/services/custom-dressmaking`.
3. **Non-Owner Authenticated Write**: Regular verified user (`customer@example.com`) creating a service in `/services/hack`.
4. **Shadow Field Injection**: Owner writing `/services/s1` with an extra undeclared field `isFeaturedHack: true`.
5. **Public PII Read (`get`)**: Anonymous or non-owner reading `/orders/order-123` containing client phone/address/measurements.
6. **Public PII Scrape (`list`)**: Anonymous or non-owner listing `/inquiries`.
7. **Order Status Shortcutting on Create**: Public user submitting `/orders/order-999` with `status: "completed"` instead of `"new"`.
8. **Admin Notes Injection on Create**: Public user submitting `/inquiries/inq-999` with pre-populated `adminNotes: "Approved"`.
9. **Client Timestamp Forgery**: Creating `/orders/order-888` with a backdated client timestamp instead of `request.time`.
10. **Path Variable ID Poisoning**: Creating `/services/../../evil$id` with invalid characters or >128 chars.
11. **XSS CTA Target Injection**: Writing `heroPrimaryCtaTarget: "javascript:alert(1)"` into `/siteConfig/main`.
12. **Privilege Escalation**: Non-owner writing their own UID into `/admins/{uid}` with `role: "owner"`.
