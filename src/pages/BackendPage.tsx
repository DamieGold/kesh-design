import React, { useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  ArrowUpRight,
  Check,
  Edit3,
  FileText,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Menu,
  Phone,
  Plus,
  RefreshCw,
  RotateCcw,
  Scissors,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import {
  GalleryAndFabricsManager,
  OrdersAndInquiriesInbox,
  ServicesManager,
} from '../components/backend/BackendCatalogTabs';
import { PhotoUploadField } from '../components/backend/PhotoUploadField';
import { useStore } from '../context/StoreContext';
import {
  DEFAULT_SITE_CONFIG,
  deleteFaqRecord,
  saveFaqRecord,
  saveSiteConfig,
} from '../services/cmsService';
import {
  auth,
  AUTHORIZED_OWNER_EMAILS,
  isAuthorizedOwnerEmail,
} from '../services/firebase';
import type { FaqItem, SiteConfig } from '../types';

type BackendTab = 'overview' | 'content' | 'services' | 'catalog' | 'contact' | 'inbox';

const TAB_ITEMS: { id: BackendTab; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: 'content', label: 'Content & Buttons', icon: <FileText className="w-4 h-4" /> },
  { id: 'services', label: 'Services & Pricing', icon: <Scissors className="w-4 h-4" /> },
  { id: 'catalog', label: 'Gallery & Fabrics', icon: <ImageIcon className="w-4 h-4" /> },
  { id: 'contact', label: 'Contact, Socials & FAQs', icon: <Phone className="w-4 h-4" /> },
  { id: 'inbox', label: 'Orders & Inquiries', icon: <Inbox className="w-4 h-4" /> },
];

const INTERNAL_PAGE_TARGETS = [
  { value: 'order', label: 'Place Order Page' },
  { value: 'services', label: 'Services Page' },
  { value: 'gallery', label: 'Portfolio Gallery' },
  { value: 'fabrics', label: 'Fabric Store' },
  { value: 'about', label: 'About Page' },
  { value: 'contact', label: 'Contact Page' },
  { value: 'faqs', label: 'FAQs Page' },
  { value: 'home', label: 'Home Page' },
];

const FAQ_CATEGORY_OPTIONS: FaqItem['category'][] = [
  'Ordering & Timing',
  'Fabrics & Sourcing',
  'Measurements & Fit',
  'Delivery & Nationwide',
];

function formatAuthError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('auth/operation-not-allowed')) {
    return 'Email/Password sign-in is not yet toggled on in Firebase Console (Authentication → Sign-in method → Email/Password). Enable it there or use “Continue with Google (Owner)” below.';
  }
  if (raw.includes('auth/invalid-credential') || raw.includes('auth/wrong-password') || raw.includes('auth/user-not-found')) {
    return 'Incorrect email or password. If this is your first time, switch to “First-Time Owner Setup” or reset your password.';
  }
  if (raw.includes('auth/email-already-in-use')) {
    return 'An account already exists for this email. Switch back to Sign In or click “Forgot Password?”.';
  }
  if (raw.includes('auth/weak-password')) {
    return 'Please choose a stronger password (at least 6 characters).';
  }
  if (raw.includes('auth/unauthorized-domain')) {
    return 'This domain needs to be allowlisted in Firebase Console → Authentication → Settings → Authorized domains.';
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return 'Sign-in window was closed before finishing.';
  }
  return raw;
}

export const BackendPage: React.FC = () => {
  const {
    navigate,
    ownerUser,
    isAuthReady,
    isVerifiedOwner,
    refreshOwnerAuth,
    siteConfig,
    adminServices,
    adminFabrics,
    adminGalleryItems,
    adminFaqs,
    cmsFaqIds,
    cmsOrders,
    cmsInquiries,
    showToast,
  } = useStore();

  // Auth Gate Form State
  const [authMode, setAuthMode] = useState<'signin' | 'setup' | 'reset'>('signin');
  const [email, setEmail] = useState<string>(AUTHORIZED_OWNER_EMAILS[1]);
  const [password, setPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authMessage, setAuthMessage] = useState<{ type: 'error' | 'info'; text: string } | null>(
    null
  );

  // Dashboard Shell State
  const [activeTab, setActiveTab] = useState<BackendTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Site Content + Contact Form State (synced cleanly with live siteConfig)
  const [draftConfig, setDraftConfig] = useState<SiteConfig>(siteConfig);
  const [savingConfig, setSavingConfig] = useState(false);

  // FAQ Editor State
  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);
  const [savingFaq, setSavingFaq] = useState(false);

  useEffect(() => {
    setDraftConfig(siteConfig);
  }, [siteConfig]);

  const handleEmailAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMessage(null);
    const cleanEmail = email.trim().toLowerCase();

    if (!isAuthorizedOwnerEmail(cleanEmail)) {
      setAuthMessage({
        type: 'error',
        text: 'This email address is not authorized to access the Kesh Design owner backend.',
      });
      return;
    }

    setAuthBusy(true);
    try {
      if (authMode === 'reset') {
        await sendPasswordResetEmail(auth, cleanEmail);
        setAuthMessage({
          type: 'info',
          text: `Password reset link sent to ${cleanEmail}. Check your inbox and spam folder.`,
        });
        return;
      }

      if (authMode === 'setup') {
        if (password.length < 6) {
          setAuthMessage({
            type: 'error',
            text: 'Password must be at least 6 characters long.',
          });
          return;
        }
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        await sendEmailVerification(cred.user);
        setAuthMessage({
          type: 'info',
          text: `Owner account created! We sent a verification link to ${cleanEmail}. Click it and then tap “I've Verified — Refresh” below.`,
        });
        return;
      }

      await signInWithEmailAndPassword(auth, cleanEmail, password);
      setPassword('');
    } catch (err) {
      setAuthMessage({ type: 'error', text: formatAuthError(err) });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleOwnerLogin = async () => {
    setAuthMessage(null);
    setAuthBusy(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const res = await signInWithPopup(auth, provider);
      if (!isAuthorizedOwnerEmail(res.user.email)) {
        await signOut(auth);
        setAuthMessage({
          type: 'error',
          text: `Signed-in account (${res.user.email}) is not on the authorized Kesh Design owner list.`,
        });
      }
    } catch (err) {
      setAuthMessage({ type: 'error', text: formatAuthError(err) });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveSiteConfig = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSavingConfig(true);
    try {
      await saveSiteConfig(draftConfig);
      showToast('Published changes to the live Kesh Design website.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save site settings.', 'error');
    } finally {
      setSavingConfig(false);
    }
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFaq || !editingFaq.question.trim() || !editingFaq.answer.trim()) {
      showToast('Please enter both the question and answer.', 'error');
      return;
    }
    setSavingFaq(true);
    try {
      await saveFaqRecord(editingFaq);
      showToast('FAQ published to the website.');
      setEditingFaq(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save FAQ.', 'error');
    } finally {
      setSavingFaq(false);
    }
  };

  // --------------------------------------------------------------------------
  // LOADING STATE
  // --------------------------------------------------------------------------
  if (!isAuthReady) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm text-[#111111]/70">
          <Loader2 className="w-5 h-5 animate-spin text-[#C8A44D]" />
          <span>Preparing Kesh Design Atelier Backend...</span>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // SIGNED IN BUT NOT AUTHORIZED OR EMAIL UNVERIFIED
  // --------------------------------------------------------------------------
  if (ownerUser && !isVerifiedOwner) {
    const emailAllowed = isAuthorizedOwnerEmail(ownerUser.email);
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#111111]/12 p-8 space-y-6">
          <div className="space-y-2">
            <p className="font-button text-xs font-semibold uppercase tracking-[0.14em] text-[#C8A44D]">
              Kesh Design · Owner Verification
            </p>
            <h1 className="font-display text-2xl sm:text-3xl text-[#111111]">
              {emailAllowed ? 'Verify Your Owner Email' : 'Access Restricted'}
            </h1>
            <p className="text-sm text-[#111111]/70 leading-relaxed">
              {emailAllowed
                ? `You are signed in as ${ownerUser.email}, but your email address has not been verified yet. Please click the verification link in your inbox so security rules allow live publishing.`
                : `The account ${ownerUser.email} does not have owner permissions for Kesh Design /backend.`}
            </p>
          </div>

          {authMessage && (
            <div
              className={`p-3.5 text-xs border ${
                authMessage.type === 'error'
                  ? 'bg-red-50 border-red-200 text-red-800'
                  : 'bg-[#FAF7F2] border-[#C8A44D] text-[#111111]'
              }`}
            >
              {authMessage.text}
            </div>
          )}

          <div className="flex flex-col gap-2.5">
            {emailAllowed && (
              <>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={async () => {
                    setAuthBusy(true);
                    try {
                      await refreshOwnerAuth();
                      if (!auth.currentUser?.emailVerified) {
                        setAuthMessage({
                          type: 'info',
                          text: 'Still waiting for email verification. Click the link in your inbox first, then tap refresh again.',
                        });
                      }
                    } finally {
                      setAuthBusy(false);
                    }
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold uppercase tracking-[0.08em] cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>I've Verified — Refresh Access</span>
                </button>

                <button
                  type="button"
                  disabled={authBusy}
                  onClick={async () => {
                    setAuthBusy(true);
                    try {
                      await sendEmailVerification(ownerUser);
                      setAuthMessage({
                        type: 'info',
                        text: `Verification email resent to ${ownerUser.email}.`,
                      });
                    } catch (err) {
                      setAuthMessage({ type: 'error', text: formatAuthError(err) });
                    } finally {
                      setAuthBusy(false);
                    }
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 border border-[#111111]/20 hover:border-[#C8A44D] text-[#111111] font-button text-xs font-semibold uppercase tracking-[0.08em] cursor-pointer"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Resend Verification Email</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => void signOut(auth)}
              className="w-full px-5 py-2.5 text-xs font-button uppercase tracking-[0.08em] text-[#111111]/70 hover:text-[#111111] cursor-pointer"
            >
              Sign Out & Switch Account
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="w-full px-5 py-2 text-xs text-[#C8A44D] hover:underline cursor-pointer"
            >
              Return to Public Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // OWNER SIGN-IN GATE (/backend)
  // --------------------------------------------------------------------------
  if (!isVerifiedOwner) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] text-[#111111] flex flex-col justify-between p-5 sm:p-8">
        <div className="max-w-7xl w-full mx-auto flex items-center justify-between">
          <span className="font-display text-xl font-semibold text-[#111111]">
            Kesh Design · Atelier CMS
          </span>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="inline-flex items-center gap-1.5 font-button text-xs font-semibold uppercase tracking-[0.08em] text-[#111111]/75 hover:text-[#C8A44D] cursor-pointer whitespace-nowrap"
          >
            <span>View Storefront</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="max-w-md w-full mx-auto my-10 bg-white border border-[#111111]/12 p-7 sm:p-10 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-button font-semibold uppercase tracking-[0.14em] text-[#C8A44D]">
              <Lock className="w-3.5 h-3.5" />
              <span>Private Owner Portal</span>
            </div>
            <h1 className="font-display text-3xl text-[#111111]">
              {authMode === 'signin'
                ? 'Owner Sign In'
                : authMode === 'setup'
                  ? 'First-Time Owner Setup'
                  : 'Reset Owner Password'}
            </h1>
            <p className="text-xs sm:text-sm text-[#111111]/65 leading-relaxed">
              Manage Kesh Design homepage content, buttons, services, Naira pricing, gallery
              uploads, and client order requests.
            </p>
          </div>

          {authMessage && (
            <div
              role="alert"
              className={`p-3.5 text-xs leading-relaxed border flex items-start gap-2.5 ${
                authMessage.type === 'error'
                  ? 'bg-red-50 border-red-200 text-red-800'
                  : 'bg-[#FAF7F2] border-[#C8A44D] text-[#111111]'
              }`}
            >
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authMessage.text}</span>
            </div>
          )}

          <form onSubmit={handleEmailAuthSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="owner-email"
                className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5"
              >
                Owner Email
              </label>
              <input
                id="owner-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="funbikesh@gmail.com"
                className="w-full px-3.5 py-3 bg-white border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
              />
            </div>

            {authMode !== 'reset' && (
              <div>
                <label
                  htmlFor="owner-password"
                  className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5"
                >
                  Password
                </label>
                <input
                  id="owner-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-3.5 py-3 bg-white border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer disabled:opacity-60"
            >
              {authBusy && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {authMode === 'signin'
                  ? 'Sign In to Backend'
                  : authMode === 'setup'
                    ? 'Create Owner Password'
                    : 'Send Password Reset Link'}
              </span>
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#111111]/65 pt-1">
            {authMode === 'signin' ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('setup');
                    setAuthMessage(null);
                  }}
                  className="hover:text-[#111111] underline cursor-pointer"
                >
                  First-time setup?
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('reset');
                    setAuthMessage(null);
                  }}
                  className="hover:text-[#111111] underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signin');
                  setAuthMessage(null);
                }}
                className="hover:text-[#111111] underline cursor-pointer"
              >
                ← Back to Sign In
              </button>
            )}
          </div>

          <div className="pt-4 border-t border-[#111111]/10 space-y-3">
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void handleGoogleOwnerLogin()}
              className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 bg-white border border-[#111111]/20 hover:border-[#C8A44D] text-[#111111] font-button text-xs font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer"
            >
              <span>Continue with Google (Owner)</span>
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-[#111111]/45">
          Kesh Design Atelier Management · Ibadan, Nigeria
        </p>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // SIGNED-IN VERIFIED OWNER WORKSPACE
  // --------------------------------------------------------------------------
  const activeTabLabel = TAB_ITEMS.find((t) => t.id === activeTab)?.label ?? 'Overview';
  const newOrdersCount = cmsOrders.filter((o) => o.status === 'new').length;
  const newInquiriesCount = cmsInquiries.filter((i) => i.status === 'new').length;

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#111111] flex">
      {/* Desktop 260px Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-[260px] shrink-0 bg-[#111111] text-white border-r border-white/10 sticky top-0 h-screen">
        <div className="px-6 py-6 border-b border-white/10">
          <p className="font-display text-xl text-white">Kesh Design</p>
          <p className="text-xs text-[#C8A44D] mt-0.5">Atelier Backend CMS</p>
        </div>

        <nav aria-label="Backend Navigation" className="flex-1 p-4 space-y-1 overflow-y-auto">
          {TAB_ITEMS.map((item) => {
            const active = activeTab === item.id;
            const badgeCount =
              item.id === 'inbox' ? newOrdersCount + newInquiriesCount : 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between gap-3 px-4 py-3 text-left text-xs font-button font-medium tracking-[0.04em] transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#C8A44D] text-[#111111] font-semibold'
                    : 'text-white/75 hover:bg-white/8 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                {badgeCount > 0 && (
                  <span className="tabular-nums text-[11px] font-semibold">
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2 text-xs">
          <p className="text-white/55 truncate px-2">{ownerUser?.email}</p>
          <button
            type="button"
            onClick={() => void signOut(auth)}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 text-white/75 hover:text-white hover:bg-white/8 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Slide-Over */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 bg-[#111111] text-white flex flex-col h-full">
            <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
              <span className="font-display text-lg">Kesh Atelier CMS</span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-1 text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {TAB_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left text-xs font-button tracking-[0.04em] cursor-pointer ${
                    activeTab === item.id
                      ? 'bg-[#C8A44D] text-[#111111] font-semibold'
                      : 'text-white/75 hover:bg-white/8'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
            <div className="p-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => void signOut(auth)}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-white/80 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setMobileNavOpen(false)}
            className="flex-1 bg-black/50"
          />
        </div>
      )}

      {/* Main Content Viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Contract: Breadcrumb left, 2 single-line actions right */}
        <header className="sticky top-0 z-30 bg-white border-b border-[#111111]/10 px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open menu"
              className="lg:hidden w-10 h-10 inline-flex items-center justify-center border border-[#111111]/15 cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="text-[#111111]/50 whitespace-nowrap hidden sm:inline">
                Kesh Atelier
              </span>
              <span className="text-[#111111]/30 hidden sm:inline">/</span>
              <h1 className="font-display text-lg sm:text-xl text-[#111111] truncate">
                {activeTabLabel}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#111111]/20 hover:border-[#C8A44D] text-xs font-button font-semibold uppercase tracking-[0.06em] cursor-pointer whitespace-nowrap"
            >
              <span>View Live Site</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-8 space-y-8">
          {/* 1. OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  { label: 'Active Services', value: adminServices.length, tab: 'services' as BackendTab },
                  { label: 'Gallery Looks', value: adminGalleryItems.length, tab: 'catalog' as BackendTab },
                  { label: 'Fabric Store', value: adminFabrics.length, tab: 'catalog' as BackendTab },
                  { label: 'Client Orders', value: cmsOrders.length, tab: 'inbox' as BackendTab },
                  { label: 'New Inquiries', value: newInquiriesCount, tab: 'inbox' as BackendTab },
                ].map((stat) => (
                  <button
                    key={stat.label}
                    type="button"
                    onClick={() => setActiveTab(stat.tab)}
                    className="bg-white border border-[#111111]/10 hover:border-[#C8A44D] p-5 text-left transition-colors cursor-pointer space-y-1.5"
                  >
                    <p className="text-xs text-[#111111]/60">{stat.label}</p>
                    <p className="font-display text-3xl text-[#111111] tabular-nums">
                      {stat.value}
                    </p>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white border border-[#111111]/10 p-6 space-y-4">
                  <h2 className="font-display text-2xl text-[#111111]">Quick Studio Actions</h2>
                  <p className="text-sm text-[#111111]/65 leading-relaxed">
                    Every edit saved here updates your live Kesh Design website immediately.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveTab('content')}
                      className="px-4 py-3 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold uppercase tracking-[0.06em] cursor-pointer text-left"
                    >
                      Edit Hero & Buttons →
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('services')}
                      className="px-4 py-3 border border-[#111111]/20 hover:border-[#C8A44D] font-button text-xs font-semibold uppercase tracking-[0.06em] cursor-pointer text-left"
                    >
                      Update Services & Prices →
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('catalog')}
                      className="px-4 py-3 border border-[#111111]/20 hover:border-[#C8A44D] font-button text-xs font-semibold uppercase tracking-[0.06em] cursor-pointer text-left"
                    >
                      Upload Photos & Fabrics →
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('inbox')}
                      className="px-4 py-3 border border-[#111111]/20 hover:border-[#C8A44D] font-button text-xs font-semibold uppercase tracking-[0.06em] cursor-pointer text-left"
                    >
                      Open Client Inbox →
                    </button>
                  </div>
                </div>

                <div className="bg-white border border-[#111111]/10 p-6 space-y-4">
                  <h2 className="font-display text-2xl text-[#111111]">Recent Client Orders</h2>
                  {cmsOrders.length === 0 ? (
                    <p className="text-sm text-[#111111]/60">
                      No bespoke orders submitted yet. New client orders from your Order page will
                      show up here automatically.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#111111]/8">
                      {cmsOrders.slice(0, 4).map((o) => (
                        <button
                          key={o.id}
                          type="button"
                          onClick={() => setActiveTab('inbox')}
                          className="w-full py-3 text-left flex items-center justify-between gap-3 hover:text-[#C8A44D] cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#111111] truncate">
                              {o.customerName} · {o.serviceType}
                            </p>
                            <p className="text-xs text-[#111111]/55 tabular-nums">
                              {o.referenceId} · {o.createdAtLabel}
                            </p>
                          </div>
                          <span className="text-xs font-button uppercase text-[#C8A44D] shrink-0">
                            {o.status}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 2. SITE CONTENT & BUTTONS */}
          {activeTab === 'content' && (
            <form onSubmit={handleSaveSiteConfig} className="space-y-8">
              {/* Hero Section & Hero Photo */}
              <section className="bg-white border border-[#111111]/10 p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#111111]/10 pb-4">
                  <div>
                    <h2 className="font-display text-2xl text-[#111111]">
                      Homepage Hero & Main Buttons
                    </h2>
                    <p className="text-xs text-[#111111]/60 mt-0.5">
                      Customize the headline, intro paragraph, hero portrait, and all CTA buttons.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDraftConfig({ ...DEFAULT_SITE_CONFIG })}
                    className="inline-flex items-center gap-1.5 text-xs font-button text-[#111111]/65 hover:text-[#111111] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore Default Copy</span>
                  </button>
                </div>

                <PhotoUploadField
                  label="Homepage Hero Portrait"
                  value={draftConfig.heroImageUrl}
                  defaultFallback={DEFAULT_SITE_CONFIG.heroImageUrl}
                  folder="hero"
                  aspectClass="aspect-[3/4]"
                  onChange={(url) => setDraftConfig({ ...draftConfig, heroImageUrl: url })}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                      Hero Eyebrow Kicker
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={draftConfig.heroEyebrow}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, heroEyebrow: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                      Hero Headline
                    </label>
                    <input
                      type="text"
                      maxLength={160}
                      value={draftConfig.heroTitle}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, heroTitle: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                    Hero Intro Paragraph
                  </label>
                  <textarea
                    rows={3}
                    maxLength={600}
                    value={draftConfig.heroSubtitle}
                    onChange={(e) =>
                      setDraftConfig({ ...draftConfig, heroSubtitle: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                  />
                </div>

                {/* Editable Website Buttons */}
                <div className="pt-4 border-t border-[#111111]/10 space-y-4">
                  <h3 className="text-sm font-semibold text-[#111111]">
                    Editable Website Buttons (Labels & Links)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      {
                        title: 'Top Navigation Primary Button',
                        labelKey: 'headerCtaLabel' as const,
                        targetKey: 'headerCtaTarget' as const,
                      },
                      {
                        title: 'Hero Primary Button (Dark)',
                        labelKey: 'heroPrimaryCtaLabel' as const,
                        targetKey: 'heroPrimaryCtaTarget' as const,
                      },
                      {
                        title: 'Hero Secondary Button (Outlined / WhatsApp)',
                        labelKey: 'heroSecondaryCtaLabel' as const,
                        targetKey: 'heroSecondaryCtaTarget' as const,
                      },
                      {
                        title: 'Hero Tertiary Text Link',
                        labelKey: 'heroTertiaryCtaLabel' as const,
                        targetKey: 'heroTertiaryCtaTarget' as const,
                      },
                    ].map((btn) => (
                      <div
                        key={btn.labelKey}
                        className="p-4 bg-[#FAF7F2] border border-[#111111]/10 space-y-3"
                      >
                        <p className="text-xs font-semibold text-[#111111]">{btn.title}</p>
                        <input
                          type="text"
                          maxLength={60}
                          value={draftConfig[btn.labelKey]}
                          onChange={(e) =>
                            setDraftConfig({ ...draftConfig, [btn.labelKey]: e.target.value })
                          }
                          placeholder="Button label"
                          className="w-full px-3 py-2 bg-white border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                        />
                        <div className="space-y-1.5">
                          <label className="block text-[11px] text-[#111111]/60">
                            Destination (choose a page or paste an https:// link)
                          </label>
                          <div className="flex gap-2">
                            <select
                              value={
                                INTERNAL_PAGE_TARGETS.some(
                                  (p) => p.value === draftConfig[btn.targetKey]
                                )
                                  ? draftConfig[btn.targetKey]
                                  : '__custom__'
                              }
                              onChange={(e) => {
                                if (e.target.value !== '__custom__') {
                                  setDraftConfig({
                                    ...draftConfig,
                                    [btn.targetKey]: e.target.value,
                                  });
                                }
                              }}
                              className="px-2.5 py-2 bg-white border border-[#111111]/18 text-xs focus:outline-none focus:border-[#C8A44D]"
                            >
                              {INTERNAL_PAGE_TARGETS.map((p) => (
                                <option key={p.value} value={p.value}>
                                  {p.label}
                                </option>
                              ))}
                              <option value="__custom__">Custom URL</option>
                            </select>
                            <input
                              type="text"
                              maxLength={250}
                              value={draftConfig[btn.targetKey]}
                              onChange={(e) =>
                                setDraftConfig({
                                  ...draftConfig,
                                  [btn.targetKey]: e.target.value,
                                })
                              }
                              placeholder="order or https://..."
                              className="flex-1 min-w-0 px-3 py-2 bg-white border border-[#111111]/18 text-xs focus:outline-none focus:border-[#C8A44D]"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* About Preview & Final CTA */}
              <section className="bg-white border border-[#111111]/10 p-6 sm:p-8 space-y-6">
                <h2 className="font-display text-2xl text-[#111111] border-b border-[#111111]/10 pb-4">
                  About Preview & Bottom Call-to-Action Band
                </h2>

                <PhotoUploadField
                  label="Founder / About Preview Portrait"
                  value={draftConfig.aboutPreviewImageUrl}
                  defaultFallback={DEFAULT_SITE_CONFIG.aboutPreviewImageUrl}
                  folder="brand"
                  aspectClass="aspect-[4/5]"
                  onChange={(url) =>
                    setDraftConfig({ ...draftConfig, aboutPreviewImageUrl: url })
                  }
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                      About Section Heading
                    </label>
                    <input
                      type="text"
                      maxLength={140}
                      value={draftConfig.aboutPreviewHeading}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, aboutPreviewHeading: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                      About Button Label
                    </label>
                    <input
                      type="text"
                      maxLength={60}
                      value={draftConfig.aboutPreviewCtaLabel}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, aboutPreviewCtaLabel: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                    Founder Pull Quote
                  </label>
                  <input
                    type="text"
                    maxLength={350}
                    value={draftConfig.aboutPreviewQuote}
                    onChange={(e) =>
                      setDraftConfig({ ...draftConfig, aboutPreviewQuote: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                    About Preview Paragraph
                  </label>
                  <textarea
                    rows={3}
                    maxLength={800}
                    value={draftConfig.aboutPreviewBody}
                    onChange={(e) =>
                      setDraftConfig({ ...draftConfig, aboutPreviewBody: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-[#111111]/10">
                  <div>
                    <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                      Final Band Headline
                    </label>
                    <input
                      type="text"
                      maxLength={160}
                      value={draftConfig.finalCtaHeading}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, finalCtaHeading: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                      Final Primary Button
                    </label>
                    <input
                      type="text"
                      maxLength={60}
                      value={draftConfig.finalPrimaryCtaLabel}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, finalPrimaryCtaLabel: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                      Final Secondary Button
                    </label>
                    <input
                      type="text"
                      maxLength={60}
                      value={draftConfig.finalSecondaryCtaLabel}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          finalSecondaryCtaLabel: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-3">
                  <button
                    type="submit"
                    disabled={savingConfig}
                    className="inline-flex items-center gap-2 px-7 py-3 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {savingConfig ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Check className="w-4 h-4" />
                    )}
                    <span>{savingConfig ? 'Publishing...' : 'Publish Content & Buttons'}</span>
                  </button>
                </div>
              </section>
            </form>
          )}

          {/* 3. SERVICES & PRICING */}
          {activeTab === 'services' && <ServicesManager />}

          {/* 4. GALLERY & FABRIC STORE */}
          {activeTab === 'catalog' && <GalleryAndFabricsManager />}

          {/* 5. CONTACT, SOCIALS & FAQS */}
          {activeTab === 'contact' && (
            <div className="space-y-8">
              <form
                onSubmit={handleSaveSiteConfig}
                className="bg-white border border-[#111111]/10 p-6 sm:p-8 space-y-6"
              >
                <div className="border-b border-[#111111]/10 pb-4">
                  <h2 className="font-display text-2xl text-[#111111]">
                    Contact Details, WhatsApp & Social Channels
                  </h2>
                  <p className="text-xs text-[#111111]/60 mt-0.5">
                    Updating your WhatsApp number here automatically updates every WhatsApp button
                    across the website.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                      Brand Name
                    </label>
                    <input
                      type="text"
                      maxLength={80}
                      value={draftConfig.brandName}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, brandName: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                      Founder Name
                    </label>
                    <input
                      type="text"
                      maxLength={100}
                      value={draftConfig.founderName}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, founderName: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                      WhatsApp Number (Country code, digits only)
                    </label>
                    <input
                      type="text"
                      maxLength={20}
                      value={draftConfig.whatsappNumberRaw}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          whatsappNumberRaw: e.target.value.replace(/\D/g, ''),
                        })
                      }
                      placeholder="2348052891926"
                      className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm tabular-nums focus:outline-none focus:border-[#C8A44D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                      Public Contact Email
                    </label>
                    <input
                      type="email"
                      maxLength={120}
                      value={draftConfig.email}
                      onChange={(e) => setDraftConfig({ ...draftConfig, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                      Studio Address / Location
                    </label>
                    <input
                      type="text"
                      maxLength={200}
                      value={draftConfig.location}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, location: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                      Phone Numbers (Comma-separated)
                    </label>
                    <input
                      type="text"
                      value={draftConfig.phones.join(', ')}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          phones: e.target.value
                            .split(',')
                            .map((p) => p.trim())
                            .filter(Boolean)
                            .slice(0, 4),
                        })
                      }
                      className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm tabular-nums focus:outline-none focus:border-[#C8A44D]"
                    />
                  </div>
                </div>

                {/* Social Links Editor */}
                <div className="space-y-3 pt-4 border-t border-[#111111]/10">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#111111]">Social Media Links</h3>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftConfig({
                          ...draftConfig,
                          socials: [
                            ...draftConfig.socials,
                            { name: 'Instagram', handle: '@keshdesign', url: 'https://instagram.com' },
                          ].slice(0, 8),
                        })
                      }
                      className="text-xs font-button uppercase text-[#C8A44D] hover:text-[#111111] cursor-pointer"
                    >
                      + Add Social
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {draftConfig.socials.map((soc, idx) => (
                      <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                        <input
                          type="text"
                          value={soc.name}
                          onChange={(e) => {
                            const next = [...draftConfig.socials];
                            next[idx] = { ...soc, name: e.target.value };
                            setDraftConfig({ ...draftConfig, socials: next });
                          }}
                          placeholder="Platform"
                          className="sm:col-span-3 px-3 py-2 border border-[#111111]/18 text-sm"
                        />
                        <input
                          type="text"
                          value={soc.handle}
                          onChange={(e) => {
                            const next = [...draftConfig.socials];
                            next[idx] = { ...soc, handle: e.target.value };
                            setDraftConfig({ ...draftConfig, socials: next });
                          }}
                          placeholder="@handle"
                          className="sm:col-span-3 px-3 py-2 border border-[#111111]/18 text-sm"
                        />
                        <input
                          type="url"
                          value={soc.url}
                          onChange={(e) => {
                            const next = [...draftConfig.socials];
                            next[idx] = { ...soc, url: e.target.value };
                            setDraftConfig({ ...draftConfig, socials: next });
                          }}
                          placeholder="https://..."
                          className="sm:col-span-5 px-3 py-2 border border-[#111111]/18 text-sm"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setDraftConfig({
                              ...draftConfig,
                              socials: draftConfig.socials.filter((_, i) => i !== idx),
                            })
                          }
                          className="sm:col-span-1 inline-flex items-center justify-center border border-[#111111]/15 hover:border-red-600 hover:text-red-600 cursor-pointer py-2"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Business Hours Editor */}
                <div className="space-y-3 pt-4 border-t border-[#111111]/10">
                  <h3 className="text-sm font-semibold text-[#111111]">Business Hours</h3>
                  <div className="space-y-2.5">
                    {draftConfig.hours.map((row, idx) => (
                      <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                        <input
                          type="text"
                          value={row.days}
                          onChange={(e) => {
                            const next = [...draftConfig.hours];
                            next[idx] = { ...row, days: e.target.value };
                            setDraftConfig({ ...draftConfig, hours: next });
                          }}
                          placeholder="Days"
                          className="sm:col-span-5 px-3 py-2 border border-[#111111]/18 text-sm"
                        />
                        <input
                          type="text"
                          value={row.time}
                          onChange={(e) => {
                            const next = [...draftConfig.hours];
                            next[idx] = { ...row, time: e.target.value };
                            setDraftConfig({ ...draftConfig, hours: next });
                          }}
                          placeholder="Hours"
                          className="sm:col-span-6 px-3 py-2 border border-[#111111]/18 text-sm tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setDraftConfig({
                              ...draftConfig,
                              hours: draftConfig.hours.filter((_, i) => i !== idx),
                            })
                          }
                          className="sm:col-span-1 inline-flex items-center justify-center border border-[#111111]/15 hover:border-red-600 hover:text-red-600 cursor-pointer py-2"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={savingConfig}
                    className="inline-flex items-center gap-2 px-7 py-3 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold uppercase tracking-[0.1em] cursor-pointer disabled:opacity-60"
                  >
                    {savingConfig ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Check className="w-4 h-4" />
                    )}
                    <span>{savingConfig ? 'Saving...' : 'Save Contact & Socials'}</span>
                  </button>
                </div>
              </form>

              {/* FAQs Manager */}
              <section className="bg-white border border-[#111111]/10 p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#111111]/10 pb-4">
                  <div>
                    <h2 className="font-display text-2xl text-[#111111]">
                      Storefront FAQs ({adminFaqs.length})
                    </h2>
                    <p className="text-xs text-[#111111]/60 mt-0.5">
                      Add, edit, or update answers shown on the FAQs page.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingFaq({
                        id: `faq-${Date.now()}`,
                        category: 'Ordering & Timing',
                        question: '',
                        answer: '',
                        sortOrder: (adminFaqs.length + 1) * 10,
                        isActive: true,
                      })
                    }
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold uppercase tracking-[0.08em] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add FAQ</span>
                  </button>
                </div>

                {editingFaq && (
                  <form
                    onSubmit={handleSaveFaq}
                    className="p-5 bg-[#FAF7F2] border border-[#C8A44D]/60 space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] mb-1">
                          Category
                        </label>
                        <select
                          value={editingFaq.category}
                          onChange={(e) =>
                            setEditingFaq({
                              ...editingFaq,
                              category: e.target.value as FaqItem['category'],
                            })
                          }
                          className="w-full px-3 py-2 bg-white border border-[#111111]/18 text-sm"
                        >
                          {FAQ_CATEGORY_OPTIONS.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] mb-1">
                          Question *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={300}
                          value={editingFaq.question}
                          onChange={(e) =>
                            setEditingFaq({ ...editingFaq, question: e.target.value })
                          }
                          className="w-full px-3 py-2 bg-white border border-[#111111]/18 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] mb-1">
                        Answer *
                      </label>
                      <textarea
                        rows={3}
                        required
                        maxLength={1500}
                        value={editingFaq.answer}
                        onChange={(e) =>
                          setEditingFaq({ ...editingFaq, answer: e.target.value })
                        }
                        className="w-full px-3 py-2 bg-white border border-[#111111]/18 text-sm"
                      />
                    </div>
                    <div className="flex justify-end gap-2.5">
                      <button
                        type="button"
                        onClick={() => setEditingFaq(null)}
                        className="px-4 py-2 border border-[#111111]/20 text-xs font-button uppercase cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={savingFaq}
                        className="px-5 py-2 bg-[#111111] hover:bg-[#C8A44D] text-white text-xs font-button uppercase font-semibold cursor-pointer"
                      >
                        {savingFaq ? 'Saving...' : 'Save FAQ'}
                      </button>
                    </div>
                  </form>
                )}

                <div className="divide-y divide-[#111111]/8 border-t border-[#111111]/8">
                  {adminFaqs.map((faq) => {
                    const inCms = cmsFaqIds.has(faq.id);
                    return (
                      <div
                        key={faq.id}
                        className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <p className="text-[11px] font-button uppercase tracking-[0.08em] text-[#C8A44D]">
                            {faq.category}
                          </p>
                          <p className="font-medium text-sm text-[#111111]">{faq.question}</p>
                          <p className="text-xs text-[#111111]/65 leading-relaxed">{faq.answer}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setEditingFaq({ ...faq })}
                            className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#111111]/15 hover:border-[#C8A44D] text-xs font-button uppercase cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                          {inCms && (
                            <button
                              type="button"
                              onClick={async () => {
                                await deleteFaqRecord(faq.id);
                                showToast('FAQ deleted.', 'info');
                              }}
                              className="w-8 h-8 inline-flex items-center justify-center border border-[#111111]/15 hover:border-red-600 hover:text-red-600 text-[#111111]/60 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {/* 6. CLIENT ORDERS & INQUIRIES INBOX */}
          {activeTab === 'inbox' && <OrdersAndInquiriesInbox />}
        </main>
      </div>
    </div>
  );
};
