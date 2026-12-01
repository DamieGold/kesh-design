/**
 * Security Rules Specification Verification Suite (Dirty Dozen Payloads)
 * Documents expected PERMISSION_DENIED assertions matching firestore.rules & security_spec.md.
 */

export interface DirtyDozenCase {
  id: string;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid?: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 'DD-01',
    name: 'Unauthenticated CMS Tamper on siteConfig/main',
    operation: 'update',
    path: '/siteConfig/main',
    auth: null,
    payload: { heroTitle: 'Hacked Title' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02',
    name: 'Unverified Admin Email Spoof on services',
    operation: 'create',
    path: '/services/spoof-svc',
    auth: { uid: 'spoof1', email: 'funbikesh@gmail.com', email_verified: false },
    payload: { title: 'Spoofed Service' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03',
    name: 'Non-Owner Authenticated Write on fabrics',
    operation: 'create',
    path: '/fabrics/unauthorized-fabric',
    auth: { uid: 'cust1', email: 'customer@example.com', email_verified: true },
    payload: { name: 'Injected Fabric' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04',
    name: 'Shadow Field Injection on services',
    operation: 'create',
    path: '/services/shadow-svc',
    auth: { uid: 'owner1', email: 'goldminedigitalnetworks@gmail.com', email_verified: true },
    payload: { title: 'Valid', shadowField: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05',
    name: 'Public PII Read on client orders',
    operation: 'get',
    path: '/orders/order-123',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    name: 'Non-Owner PII Scrape on contact inquiries',
    operation: 'list',
    path: '/inquiries',
    auth: { uid: 'cust1', email: 'customer@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    name: 'Order Status Shortcutting on public create',
    operation: 'create',
    path: '/orders/order-999',
    auth: null,
    payload: { status: 'completed', adminNotes: '' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    name: 'Admin Notes Injection on public inquiry create',
    operation: 'create',
    path: '/inquiries/inq-999',
    auth: null,
    payload: { status: 'new', adminNotes: 'Pre-approved by attacker' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09',
    name: 'Client Timestamp Forgery on order create',
    operation: 'create',
    path: '/orders/order-888',
    auth: null,
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10',
    name: 'Path Variable ID Poisoning on gallery',
    operation: 'create',
    path: '/gallery/bad$id..injection',
    auth: { uid: 'owner1', email: 'goldminedigitalnetworks@gmail.com', email_verified: true },
    payload: { title: 'Bad ID' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11',
    name: 'JavaScript URL Injection in CTA target',
    operation: 'update',
    path: '/siteConfig/main',
    auth: { uid: 'owner1', email: 'goldminedigitalnetworks@gmail.com', email_verified: true },
    payload: { heroPrimaryCtaTarget: 'javascript:alert(1)' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    name: 'Self-Assigned Admin Privilege Escalation',
    operation: 'create',
    path: '/admins/cust1',
    auth: { uid: 'cust1', email: 'customer@example.com', email_verified: true },
    payload: { email: 'customer@example.com', role: 'owner' },
    expected: 'PERMISSION_DENIED',
  },
];
