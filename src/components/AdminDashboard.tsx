import { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Database,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  ListChecks,
  LogIn,
  LogOut,
  MessageSquare,
  Newspaper,
  Pencil,
  Plus,
  RefreshCw,
  Settings,
  ShieldAlert,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { GENERATED_GALLERY_ASSETS } from '../data/defaultData.ts';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  logOut,
  signInWithGoogle,
} from '../lib/firebase.ts';
import {
  deleteActivityPhoto,
  deleteCategory,
  deleteNews,
  deleteProject,
  fetchAdminDonations,
  fetchInquiries,
  saveSiteSettings,
  seedDemoDataToFirestore,
  updateInquiryStatus,
  uploadProjectImage,
  upsertActivityPhoto,
  upsertCategory,
  upsertNews,
  upsertProject,
  verifyDonationStatus,
} from '../lib/firestoreService.ts';
import type {
  ActivityPhoto,
  DonationCategory,
  DonationRecord,
  DonationStatus,
  InquiryRecord,
  Language,
  NewsItem,
  Project,
  SiteSettings,
} from '../types.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface AdminDashboardProps {
  lang: Language;
  user: User | null;
  authReady: boolean;
  settings: SiteSettings;
  categories: DonationCategory[];
  projects: Project[];
  news: NewsItem[];
  activityPhotos: ActivityPhoto[];
  onRefreshPublicData: () => Promise<void>;
  onBackHome: () => void;
}

type AdminTab =
  | 'donations'
  | 'categories'
  | 'projects'
  | 'news'
  | 'photos'
  | 'settings'
  | 'inquiries';

export function AdminDashboard({
  lang,
  user,
  authReady,
  settings,
  categories,
  projects,
  news,
  activityPhotos,
  onRefreshPublicData,
  onBackHome,
}: AdminDashboardProps) {
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('donations');
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [donations, setDonations] = useState<DonationRecord[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [loadingAdminData, setLoadingAdminData] = useState(false);
  const [donationFilter, setDonationFilter] = useState<'ALL' | DonationStatus>('ALL');
  const [donationSearch, setDonationSearch] = useState('');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  // Settings form state
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [seedingDemo, setSeedingDemo] = useState(false);

  // Category modal/form state
  const [editingCategory, setEditingCategory] = useState<DonationCategory | null>(null);
  const [isNewCategory, setIsNewCategory] = useState(false);

  // Project modal/form state
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isNewProject, setIsNewProject] = useState(false);
  const [uploadingProjectImg, setUploadingProjectImg] = useState(false);

  // News modal/form state
  const [editingNews, setEditingNews] = useState<NewsItem | null>(null);
  const [isNewNews, setIsNewNews] = useState(false);
  const [uploadingNewsImg, setUploadingNewsImg] = useState(false);

  // Activity Photo modal/form state
  const [editingPhoto, setEditingPhoto] = useState<ActivityPhoto | null>(null);
  const [isNewPhoto, setIsNewPhoto] = useState(false);
  const [uploadingActivityImg, setUploadingActivityImg] = useState(false);

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  // Verify admin authorization
  useEffect(() => {
    let active = true;
    const checkAdmin = async () => {
      if (!authReady || !user) {
        if (active) setIsAuthorizedAdmin(false);
        return;
      }
      setCheckingRole(true);
      try {
        if (
          user.emailVerified &&
          user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
        ) {
          if (active) setIsAuthorizedAdmin(true);
          return;
        }
        const adminDoc = await getDoc(doc(db, 'admins', user.uid));
        if (active) {
          setIsAuthorizedAdmin(user.emailVerified && adminDoc.exists());
        }
      } catch {
        if (active) setIsAuthorizedAdmin(false);
      } finally {
        if (active) setCheckingRole(false);
      }
    };
    checkAdmin();
    return () => {
      active = false;
    };
  }, [authReady, user]);

  const loadAdminRecords = useCallback(async () => {
    if (!isAuthorizedAdmin) return;
    setLoadingAdminData(true);
    try {
      const [donList, inqList] = await Promise.all([
        fetchAdminDonations(),
        fetchInquiries(),
      ]);
      setDonations(donList);
      setInquiries(inqList);
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Could not load admin records. Ensure Firestore rules are deployed.',
      });
    } finally {
      setLoadingAdminData(false);
    }
  }, [isAuthorizedAdmin]);

  useEffect(() => {
    loadAdminRecords();
  }, [loadAdminRecords]);

  const notify = (type: 'success' | 'error', text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 4500);
  };

  const handleLogin = async () => {
    try {
      await signInWithGoogle();
    } catch {
      notify('error', 'Google sign-in was cancelled or failed.');
    }
  };

  const handleDonationAction = async (
    donationId: string,
    nextStatus: DonationStatus,
  ) => {
    try {
      const note = noteDrafts[donationId] ?? '';
      await verifyDonationStatus(donationId, nextStatus, note);
      notify('success', `Donation marked as ${nextStatus}.`);
      await loadAdminRecords();
    } catch {
      notify('error', 'Failed to update donation status.');
    }
  };

  const handleSeedDemo = async () => {
    setSeedingDemo(true);
    try {
      await seedDemoDataToFirestore();
      await onRefreshPublicData();
      notify('success', 'Demo content and default settings saved to Firestore.');
    } catch {
      notify('error', 'Failed to initialize demo content.');
    } finally {
      setSeedingDemo(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await saveSiteSettings(settingsForm);
      await onRefreshPublicData();
      notify('success', 'Site settings & bKash configuration updated.');
    } catch {
      notify('error', 'Failed to save site settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  // --- Auth Gate Screens ---
  if (!authReady || checkingRole) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-16 text-center text-slate-600">
        Checking admin session...
      </main>
    );
  }

  if (!user) {
    return (
      <main className="max-w-md mx-auto px-4 py-14">
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center shadow-sm space-y-5">
          <div className="w-12 h-12 rounded-full bg-sky-50 text-[#0B70B8] flex items-center justify-center mx-auto">
            <LayoutDashboard className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {lang === 'bn' ? 'অ্যাডমিন ড্যাশবোর্ড লগইন' : 'Admin Dashboard Sign-In'}
            </h1>
            <p className="text-sm text-slate-600 mt-1.5">
              {lang === 'bn'
                ? 'অনুদান যাচাই, প্রকল্প, সংবাদ ও পেমেন্ট নম্বর ব্যবস্থাপনা করতে অনুমোদিত গুগল অ্যাকাউন্ট দিয়ে লগইন করুন।'
                : 'Sign in with an authorized administrator Google account to manage donations, content, and settings.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogin}
            className="w-full py-2.5 px-4 bg-[#0B70B8] hover:bg-[#095a94] text-white text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>
              {lang === 'bn' ? 'গুগল দিয়ে সাইন-ইন করুন' : 'Sign in with Google'}
            </span>
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            {lang === 'bn' ? 'হোম পেজে ফিরে যান' : 'Return to Website'}
          </button>
        </div>
      </main>
    );
  }

  if (!isAuthorizedAdmin) {
    return (
      <main className="max-w-md mx-auto px-4 py-14">
        <div className="bg-white border border-red-200 rounded-xl p-8 text-center shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">
            {lang === 'bn' ? 'অনুমোদন নেই (Access Denied)' : 'Admin Access Required'}
          </h1>
          <p className="text-sm text-slate-600">
            Signed in as <strong>{user.email}</strong>. This account does not have
            administrator permissions.
          </p>
          <div className="flex gap-2 justify-center pt-2">
            <button
              type="button"
              onClick={() => logOut()}
              className="px-4 py-2 bg-slate-900 text-white text-sm font-semibold rounded-lg cursor-pointer"
            >
              Sign Out
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="px-4 py-2 border border-slate-300 text-slate-700 text-sm font-semibold rounded-lg cursor-pointer"
            >
              Back Home
            </button>
          </div>
        </div>
      </main>
    );
  }

  const pendingCount = donations.filter((d) => d.status === 'PENDING').length;
  const approvedTotal = donations
    .filter((d) => d.status === 'APPROVED')
    .reduce((sum, d) => sum + (Number(d.amount) || 0), 0);

  const filteredDonations = donations.filter((d) => {
    const matchesStatus = donationFilter === 'ALL' || d.status === donationFilter;
    const q = donationSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      d.donorName.toLowerCase().includes(q) ||
      d.donorPhone.toLowerCase().includes(q) ||
      d.transactionId.toLowerCase().includes(q) ||
      d.categoryName.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const tabs: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'donations', label: `Donations (${pendingCount} pending)`, icon: ListChecks },
    { id: 'categories', label: 'Categories', icon: Database },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'news', label: 'News & Stories', icon: Newspaper },
    { id: 'photos', label: 'Activity Photos', icon: ImageIcon },
    { id: 'settings', label: 'Settings & bKash', icon: Settings },
    { id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: MessageSquare },
  ];

  return (
    <main className="max-w-[1200px] mx-auto px-4 py-6 sm:py-8 space-y-6">
      {/* Top Admin Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B70B8] hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Website
            </button>
            <span className="text-slate-300">·</span>
            <span className="text-xs text-slate-500">{user.email}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
            MASTUN Foundation — Admin Control Center
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSeedDemo}
            disabled={seedingDemo}
            className="px-3.5 py-2 bg-sky-50 hover:bg-sky-100 text-[#0B70B8] border border-sky-200 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${seedingDemo ? 'animate-spin' : ''}`} />
            {seedingDemo ? 'Syncing Demo...' : 'Sync Demo Content to DB'}
          </button>
          <button
            type="button"
            onClick={() => logOut()}
            className="px-3.5 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Pending Verification</div>
          <div className="text-2xl font-bold text-amber-600 tabular-nums mt-1">
            {pendingCount}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Approved Donations Total</div>
          <div className="text-2xl font-bold text-emerald-700 tabular-nums mt-1">
            ৳{approvedTotal.toLocaleString('en-US')}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Active Projects & News</div>
          <div className="text-2xl font-bold text-[#0B70B8] tabular-nums mt-1">
            {projects.length} / {news.length}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Configured bKash</div>
          <div className="text-base font-bold text-slate-900 tabular-nums mt-1.5 truncate">
            {settings.bkashNumber} ({settings.bkashAccountType})
          </div>
        </div>
      </div>

      {statusMessage && (
        <div
          role="status"
          className={`flex items-center justify-between px-4 py-3 rounded-lg text-sm border ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <span className="flex items-center gap-2">
            {statusMessage.type === 'success' ? (
              <Check className="w-4 h-4" />
            ) : (
              <AlertCircle className="w-4 h-4" />
            )}
            {statusMessage.text}
          </span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                active
                  ? 'bg-white text-[#0B70B8] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: DONATIONS */}
      {activeTab === 'donations' && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setDonationFilter(st)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                    donationFilter === st
                      ? 'bg-[#0B70B8] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={donationSearch}
                onChange={(e) => setDonationSearch(e.target.value)}
                placeholder="Search name, phone, TrxID..."
                className="h-9 px-3 border border-slate-300 rounded-lg text-xs w-56 focus:outline-none focus:border-[#0B70B8]"
              />
              <button
                type="button"
                onClick={loadAdminRecords}
                className="h-9 px-3 border border-slate-300 rounded-lg text-xs font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Refresh
              </button>
            </div>
          </div>

          {loadingAdminData ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              Loading donations...
            </p>
          ) : filteredDonations.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No donations found matching your filter.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase">
                    <th className="py-2.5 px-3">Donor</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3">Amount</th>
                    <th className="py-2.5 px-3">TrxID & Number</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Verification Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredDonations.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50/70 align-top">
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-900">{d.donorName}</div>
                        <div className="text-slate-600 tabular-nums">{d.donorPhone}</div>
                      </td>
                      <td className="py-3 px-3 text-slate-700">{d.categoryName}</td>
                      <td className="py-3 px-3 font-bold text-[#0B70B8] tabular-nums">
                        ৳{Number(d.amount).toLocaleString('en-US')}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-mono font-bold text-slate-900">
                          {d.transactionId}
                        </div>
                        <div className="text-slate-500 tabular-nums">
                          Sent to: {d.paymentNumberUsed}
                        </div>
                        {d.senderPhone && (
                          <div className="text-slate-500 tabular-nums">
                            From: {d.senderPhone}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`font-bold ${
                            d.status === 'APPROVED'
                              ? 'text-emerald-700'
                              : d.status === 'REJECTED'
                              ? 'text-red-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {d.status}
                        </span>
                        {d.verifiedBy && (
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            by {d.verifiedBy}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 space-y-2 min-w-[210px]">
                        <input
                          type="text"
                          value={noteDrafts[d.id] ?? d.adminNote ?? ''}
                          onChange={(e) =>
                            setNoteDrafts((prev) => ({
                              ...prev,
                              [d.id]: e.target.value,
                            }))
                          }
                          placeholder="Verification note..."
                          className="w-full h-8 px-2 border border-slate-300 rounded text-xs"
                        />
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDonationAction(d.id, 'APPROVED')}
                            className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[11px] font-semibold cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDonationAction(d.id, 'REJECTED')}
                            className="flex-1 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded text-[11px] font-semibold cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* TAB 2: CATEGORIES */}
      {activeTab === 'categories' && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Donation Categories</h2>
            <button
              type="button"
              onClick={() => {
                setIsNewCategory(true);
                setEditingCategory({
                  id: `cat_${Date.now()}`,
                  nameBn: '',
                  nameEn: '',
                  descriptionBn: '',
                  active: true,
                  order: categories.length + 1,
                });
              }}
              className="px-3.5 py-2 bg-[#0B70B8] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Category
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="border border-slate-200 rounded-lg p-4 flex items-start justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-sm text-slate-900">
                    {cat.nameBn} / {cat.nameEn}
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">{cat.descriptionBn}</div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Order: {cat.order} · {cat.active ? 'Active' : 'Inactive'}
                  </div>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setIsNewCategory(false);
                      setEditingCategory(cat);
                    }}
                    className="p-1.5 border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
                    aria-label="Edit category"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteCategory(cat.id);
                      await onRefreshPublicData();
                      notify('success', 'Category deleted.');
                    }}
                    className="p-1.5 border border-red-200 text-red-600 rounded hover:bg-red-50 cursor-pointer"
                    aria-label="Delete category"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {editingCategory && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await upsertCategory(editingCategory, isNewCategory);
                setEditingCategory(null);
                await onRefreshPublicData();
                notify('success', 'Category saved.');
              }}
              className="border border-sky-200 bg-sky-50/40 rounded-lg p-4 space-y-3"
            >
              <h3 className="text-sm font-bold text-slate-900">
                {isNewCategory ? 'New Category' : 'Edit Category'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  required
                  value={editingCategory.nameBn}
                  onChange={(e) =>
                    setEditingCategory({ ...editingCategory, nameBn: e.target.value })
                  }
                  placeholder="Bengali Title"
                  className="h-9 px-3 bg-white border border-slate-300 rounded text-xs"
                />
                <input
                  required
                  value={editingCategory.nameEn}
                  onChange={(e) =>
                    setEditingCategory({ ...editingCategory, nameEn: e.target.value })
                  }
                  placeholder="English Title"
                  className="h-9 px-3 bg-white border border-slate-300 rounded text-xs"
                />
                <input
                  type="number"
                  value={editingCategory.order}
                  onChange={(e) =>
                    setEditingCategory({
                      ...editingCategory,
                      order: Number(e.target.value),
                    })
                  }
                  placeholder="Sort Order"
                  className="h-9 px-3 bg-white border border-slate-300 rounded text-xs"
                />
              </div>
              <input
                value={editingCategory.descriptionBn}
                onChange={(e) =>
                  setEditingCategory({
                    ...editingCategory,
                    descriptionBn: e.target.value,
                  })
                }
                placeholder="Short Bengali description"
                className="w-full h-9 px-3 bg-white border border-slate-300 rounded text-xs"
              />
              <label className="inline-flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={editingCategory.active}
                  onChange={(e) =>
                    setEditingCategory({
                      ...editingCategory,
                      active: e.target.checked,
                    })
                  }
                />
                Active in donation dropdown
              </label>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0B70B8] text-white text-xs font-semibold rounded cursor-pointer"
                >
                  Save Category
                </button>
                <button
                  type="button"
                  onClick={() => setEditingCategory(null)}
                  className="px-4 py-2 border border-slate-300 text-xs rounded cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </section>
      )}

      {/* TAB 3: PROJECTS */}
      {activeTab === 'projects' && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Projects & Programs</h2>
            <button
              type="button"
              onClick={() => {
                setIsNewProject(true);
                setEditingProject({
                  id: `proj_${Date.now()}`,
                  titleBn: '',
                  titleEn: '',
                  descriptionBn: '',
                  descriptionEn: '',
                  imageUrl: GENERATED_GALLERY_ASSETS[0].url,
                  categoryId: categories[0]?.id || 'cat-education',
                  order: projects.length + 1,
                  isDemo: false,
                });
              }}
              className="px-3.5 py-2 bg-[#0B70B8] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Project
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {projects.map((proj) => (
              <div
                key={proj.id}
                className="border border-slate-200 rounded-lg overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-slate-100">
                  <ResilientImage
                    src={proj.imageUrl}
                    alt={proj.titleEn}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm text-slate-900">{proj.titleBn}</div>
                    <div className="text-xs text-slate-500">{proj.titleEn}</div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsNewProject(false);
                        setEditingProject(proj);
                      }}
                      className="flex-1 py-1.5 border border-slate-300 rounded text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteProject(proj.id);
                        await onRefreshPublicData();
                        notify('success', 'Project deleted.');
                      }}
                      className="px-3 py-1.5 border border-red-200 text-red-600 rounded text-xs font-semibold hover:bg-red-50 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {editingProject && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await upsertProject(editingProject, isNewProject);
                setEditingProject(null);
                await onRefreshPublicData();
                notify('success', 'Project saved to Firestore.');
              }}
              className="border border-sky-200 bg-sky-50/40 rounded-lg p-5 space-y-3"
            >
              <h3 className="text-sm font-bold text-slate-900">
                {isNewProject ? 'Add Project' : 'Edit Project'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  value={editingProject.titleBn}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, titleBn: e.target.value })
                  }
                  placeholder="Bengali Title"
                  className="h-9 px-3 bg-white border border-slate-300 rounded text-xs"
                />
                <input
                  required
                  value={editingProject.titleEn}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, titleEn: e.target.value })
                  }
                  placeholder="English Title"
                  className="h-9 px-3 bg-white border border-slate-300 rounded text-xs"
                />
                <select
                  value={editingProject.categoryId}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      categoryId: e.target.value,
                    })
                  }
                  className="h-9 px-3 bg-white border border-slate-300 rounded text-xs"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameBn} ({c.nameEn})
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  value={editingProject.order}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      order: Number(e.target.value),
                    })
                  }
                  placeholder="Display Order"
                  className="h-9 px-3 bg-white border border-slate-300 rounded text-xs"
                />
              </div>
              <textarea
                required
                rows={2}
                value={editingProject.descriptionBn}
                onChange={(e) =>
                  setEditingProject({
                    ...editingProject,
                    descriptionBn: e.target.value,
                  })
                }
                placeholder="Bengali description"
                className="w-full p-2.5 bg-white border border-slate-300 rounded text-xs"
              />
              <textarea
                required
                rows={2}
                value={editingProject.descriptionEn}
                onChange={(e) =>
                  setEditingProject({
                    ...editingProject,
                    descriptionEn: e.target.value,
                  })
                }
                placeholder="English description"
                className="w-full p-2.5 bg-white border border-slate-300 rounded text-xs"
              />

              {/* Project Image Upload + URL + Gallery Picker */}
              <div className="space-y-2 bg-white p-3 rounded border border-slate-200">
                <div className="text-xs font-semibold text-slate-700">
                  Project Image (Upload file, paste URL, or pick preset)
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0B70B8] text-white text-xs font-semibold rounded cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingProjectImg ? 'Uploading...' : 'Upload Image File'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploadingProjectImg(true);
                        try {
                          const url = await uploadProjectImage(file);
                          setEditingProject((prev) =>
                            prev ? { ...prev, imageUrl: url } : null,
                          );
                        } catch (err) {
                          notify(
                            'error',
                            err instanceof Error ? err.message : 'Upload failed',
                          );
                        } finally {
                          setUploadingProjectImg(false);
                        }
                      }}
                    />
                  </label>
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) {
                        setEditingProject({
                          ...editingProject,
                          imageUrl: e.target.value,
                        });
                      }
                    }}
                    className="h-8 px-2 border border-slate-300 rounded text-xs"
                  >
                    <option value="">Choose built-in gallery photo...</option>
                    {GENERATED_GALLERY_ASSETS.map((a) => (
                      <option key={a.url} value={a.url}>
                        {a.label}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  required
                  value={editingProject.imageUrl}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, imageUrl: e.target.value })
                  }
                  placeholder="Image URL"
                  className="w-full h-8 px-2.5 border border-slate-300 rounded text-xs"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={editingProject.isDemo}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, isDemo: e.target.checked })
                  }
                />
                Mark as Demo / Sample Program
              </label>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0B70B8] text-white text-xs font-semibold rounded cursor-pointer"
                >
                  Save Project
                </button>
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="px-4 py-2 border border-slate-300 text-xs rounded cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </section>
      )}

      {/* TAB 4: NEWS & STORIES */}
      {activeTab === 'news' && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              News & Stories / MASTUN News
            </h2>
            <button
              type="button"
              onClick={() => {
                setIsNewNews(true);
                setEditingNews({
                  id: `news_${Date.now()}`,
                  type: 'story',
                  titleBn: '',
                  titleEn: '',
                  summaryBn: '',
                  summaryEn: '',
                  contentBn: '',
                  contentEn: '',
                  imageUrl: GENERATED_GALLERY_ASSETS[4].url,
                  publishedDate: new Date().toISOString().slice(0, 10),
                  isDemo: false,
                  order: news.length + 1,
                });
              }}
              className="px-3.5 py-2 bg-[#0B70B8] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Article
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {news.map((item) => (
              <div
                key={item.id}
                className="border border-slate-200 rounded-lg p-3 flex gap-3 items-start"
              >
                <div className="w-24 h-20 rounded overflow-hidden shrink-0 bg-slate-100">
                  <ResilientImage
                    src={item.imageUrl}
                    alt={item.titleEn}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] font-semibold text-[#0B70B8]">
                    {item.type === 'story' ? 'News & Stories' : 'MASTUN News'} ·{' '}
                    {item.publishedDate}
                  </div>
                  <div className="font-bold text-xs text-slate-900 line-clamp-2 mt-0.5">
                    {item.titleBn}
                  </div>
                  <div className="flex gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsNewNews(false);
                        setEditingNews(item);
                      }}
                      className="px-2.5 py-1 border border-slate-300 rounded text-[11px] font-semibold cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteNews(item.id);
                        await onRefreshPublicData();
                        notify('success', 'Article deleted.');
                      }}
                      className="px-2.5 py-1 border border-red-200 text-red-600 rounded text-[11px] font-semibold cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {editingNews && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await upsertNews(editingNews, isNewNews);
                setEditingNews(null);
                await onRefreshPublicData();
                notify('success', 'Article saved.');
              }}
              className="border border-sky-200 bg-sky-50/40 rounded-lg p-5 space-y-3"
            >
              <h3 className="text-sm font-bold text-slate-900">
                {isNewNews ? 'New Article' : 'Edit Article'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select
                  value={editingNews.type}
                  onChange={(e) =>
                    setEditingNews({
                      ...editingNews,
                      type: e.target.value as 'story' | 'mastul_news',
                    })
                  }
                  className="h-9 px-3 bg-white border border-slate-300 rounded text-xs"
                >
                  <option value="story">নিউজ & স্টোরিজ (News & Stories)</option>
                  <option value="mastul_news">মাস্তুন নিউজ (MASTUN News)</option>
                </select>
                <input
                  required
                  value={editingNews.publishedDate}
                  onChange={(e) =>
                    setEditingNews({ ...editingNews, publishedDate: e.target.value })
                  }
                  placeholder="Published Date"
                  className="h-9 px-3 bg-white border border-slate-300 rounded text-xs"
                />
                <input
                  type="number"
                  value={editingNews.order}
                  onChange={(e) =>
                    setEditingNews({ ...editingNews, order: Number(e.target.value) })
                  }
                  placeholder="Order"
                  className="h-9 px-3 bg-white border border-slate-300 rounded text-xs"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  value={editingNews.titleBn}
                  onChange={(e) =>
                    setEditingNews({ ...editingNews, titleBn: e.target.value })
                  }
                  placeholder="Bengali Headline"
                  className="h-9 px-3 bg-white border border-slate-300 rounded text-xs"
                />
                <input
                  required
                  value={editingNews.titleEn}
                  onChange={(e) =>
                    setEditingNews({ ...editingNews, titleEn: e.target.value })
                  }
                  placeholder="English Headline"
                  className="h-9 px-3 bg-white border border-slate-300 rounded text-xs"
                />
                <textarea
                  required
                  rows={2}
                  value={editingNews.summaryBn}
                  onChange={(e) =>
                    setEditingNews({ ...editingNews, summaryBn: e.target.value })
                  }
                  placeholder="Bengali Short Summary"
                  className="p-2.5 bg-white border border-slate-300 rounded text-xs"
                />
                <textarea
                  required
                  rows={2}
                  value={editingNews.summaryEn}
                  onChange={(e) =>
                    setEditingNews({ ...editingNews, summaryEn: e.target.value })
                  }
                  placeholder="English Short Summary"
                  className="p-2.5 bg-white border border-slate-300 rounded text-xs"
                />
                <textarea
                  required
                  rows={3}
                  value={editingNews.contentBn}
                  onChange={(e) =>
                    setEditingNews({ ...editingNews, contentBn: e.target.value })
                  }
                  placeholder="Bengali Full Content"
                  className="p-2.5 bg-white border border-slate-300 rounded text-xs"
                />
                <textarea
                  required
                  rows={3}
                  value={editingNews.contentEn}
                  onChange={(e) =>
                    setEditingNews({ ...editingNews, contentEn: e.target.value })
                  }
                  placeholder="English Full Content"
                  className="p-2.5 bg-white border border-slate-300 rounded text-xs"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 bg-white p-3 rounded border border-slate-200">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0B70B8] text-white text-xs font-semibold rounded cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingNewsImg ? 'Uploading...' : 'Upload Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploadingNewsImg(true);
                      try {
                        const url = await uploadProjectImage(file);
                        setEditingNews((prev) =>
                          prev ? { ...prev, imageUrl: url } : null,
                        );
                      } catch (err) {
                        notify(
                          'error',
                          err instanceof Error ? err.message : 'Upload failed',
                        );
                      } finally {
                        setUploadingNewsImg(false);
                      }
                    }}
                  />
                </label>
                <input
                  required
                  value={editingNews.imageUrl}
                  onChange={(e) =>
                    setEditingNews({ ...editingNews, imageUrl: e.target.value })
                  }
                  placeholder="Featured Image URL"
                  className="flex-1 min-w-[200px] h-8 px-2.5 border border-slate-300 rounded text-xs"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={editingNews.isDemo}
                  onChange={(e) =>
                    setEditingNews({ ...editingNews, isDemo: e.target.checked })
                  }
                />
                Label as Sample / Demo Story
              </label>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0B70B8] text-white text-xs font-semibold rounded cursor-pointer"
                >
                  Save Article
                </button>
                <button
                  type="button"
                  onClick={() => setEditingNews(null)}
                  className="px-4 py-2 border border-slate-300 text-xs rounded cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </section>
      )}

      {/* TAB 5: DONATION ACTIVITY PHOTOS */}
      {activeTab === 'photos' && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Donation Activity Photos
            </h2>
            <button
              type="button"
              onClick={() => {
                setIsNewPhoto(true);
                setEditingPhoto({
                  id: `act_${Date.now()}`,
                  imageUrl: GENERATED_GALLERY_ASSETS[0].url,
                  titleBn: '',
                  titleEn: '',
                  descriptionBn: '',
                  descriptionEn: '',
                  order: activityPhotos.length + 1,
                });
              }}
              className="px-3.5 py-2 bg-[#0B70B8] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Activity Photo
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {activityPhotos.map((p) => (
              <div
                key={p.id}
                className="border border-slate-200 rounded-lg overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-slate-100">
                  <ResilientImage
                    src={p.imageUrl}
                    alt={p.titleEn}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="font-bold text-xs text-slate-900 line-clamp-2">
                      {p.titleBn}
                    </div>
                    <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                      {p.titleEn}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsNewPhoto(false);
                        setEditingPhoto(p);
                      }}
                      className="flex-1 py-1 border border-slate-300 rounded text-xs font-semibold cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteActivityPhoto(p.id);
                        await onRefreshPublicData();
                        notify('success', 'Activity photo deleted.');
                      }}
                      className="px-3 py-1 border border-red-200 text-red-600 rounded text-xs font-semibold cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {editingPhoto && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await upsertActivityPhoto(editingPhoto, isNewPhoto);
                setEditingPhoto(null);
                await onRefreshPublicData();
                notify('success', 'Activity photo saved.');
              }}
              className="border border-sky-200 bg-sky-50/40 rounded-lg p-5 space-y-3"
            >
              <h3 className="text-sm font-bold text-slate-900">
                {isNewPhoto ? 'Add Activity Photo' : 'Edit Activity Photo'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  value={editingPhoto.titleBn}
                  onChange={(e) =>
                    setEditingPhoto({ ...editingPhoto, titleBn: e.target.value })
                  }
                  placeholder="Bengali Title"
                  className="h-9 px-3 bg-white border border-slate-300 rounded text-xs"
                />
                <input
                  required
                  value={editingPhoto.titleEn}
                  onChange={(e) =>
                    setEditingPhoto({ ...editingPhoto, titleEn: e.target.value })
                  }
                  placeholder="English Title"
                  className="h-9 px-3 bg-white border border-slate-300 rounded text-xs"
                />
                <input
                  value={editingPhoto.descriptionBn}
                  onChange={(e) =>
                    setEditingPhoto({
                      ...editingPhoto,
                      descriptionBn: e.target.value,
                    })
                  }
                  placeholder="Bengali Description"
                  className="h-9 px-3 bg-white border border-slate-300 rounded text-xs"
                />
                <input
                  value={editingPhoto.descriptionEn}
                  onChange={(e) =>
                    setEditingPhoto({
                      ...editingPhoto,
                      descriptionEn: e.target.value,
                    })
                  }
                  placeholder="English Description"
                  className="h-9 px-3 bg-white border border-slate-300 rounded text-xs"
                />
                <input
                  type="number"
                  value={editingPhoto.order}
                  onChange={(e) =>
                    setEditingPhoto({
                      ...editingPhoto,
                      order: Number(e.target.value),
                    })
                  }
                  placeholder="Display Order"
                  className="h-9 px-3 bg-white border border-slate-300 rounded text-xs"
                />
              </div>

              <div className="space-y-2 bg-white p-3 rounded border border-slate-200">
                <div className="text-xs font-semibold text-slate-700">
                  Activity Photo (Upload file, paste URL, or pick preset)
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0B70B8] text-white text-xs font-semibold rounded cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingActivityImg ? 'Uploading...' : 'Upload Image File'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploadingActivityImg(true);
                        try {
                          const url = await uploadProjectImage(file);
                          setEditingPhoto((prev) =>
                            prev ? { ...prev, imageUrl: url } : null,
                          );
                        } catch (err) {
                          notify(
                            'error',
                            err instanceof Error ? err.message : 'Upload failed',
                          );
                        } finally {
                          setUploadingActivityImg(false);
                        }
                      }}
                    />
                  </label>
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) {
                        setEditingPhoto({
                          ...editingPhoto,
                          imageUrl: e.target.value,
                        });
                      }
                    }}
                    className="h-8 px-2 border border-slate-300 rounded text-xs"
                  >
                    <option value="">Choose built-in gallery photo...</option>
                    {GENERATED_GALLERY_ASSETS.map((a) => (
                      <option key={a.url} value={a.url}>
                        {a.label}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  required
                  value={editingPhoto.imageUrl}
                  onChange={(e) =>
                    setEditingPhoto({ ...editingPhoto, imageUrl: e.target.value })
                  }
                  placeholder="Image URL"
                  className="w-full h-8 px-2.5 border border-slate-300 rounded text-xs"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0B70B8] text-white text-xs font-semibold rounded cursor-pointer"
                >
                  Save Photo
                </button>
                <button
                  type="button"
                  onClick={() => setEditingPhoto(null)}
                  className="px-4 py-2 border border-slate-300 text-xs rounded cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </section>
      )}

      {/* TAB 6: SETTINGS & PAYMENT */}
      {activeTab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white border border-slate-200 rounded-xl p-5 space-y-5"
        >
          <h2 className="text-base font-bold text-slate-900">
            Payment Account, Organization Info & WhatsApp Contact
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                bKash Payment Number*
              </label>
              <input
                required
                value={settingsForm.bkashNumber}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, bkashNumber: e.target.value })
                }
                className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                bKash Account Type
              </label>
              <select
                value={settingsForm.bkashAccountType}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    bkashAccountType: e.target.value as 'Personal' | 'Merchant' | 'Agent',
                  })
                }
                className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
              >
                <option value="Personal">Personal</option>
                <option value="Merchant">Merchant</option>
                <option value="Agent">Agent</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Organization Phone
              </label>
              <input
                value={settingsForm.phone}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, phone: e.target.value })
                }
                className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Organization Email
              </label>
              <input
                value={settingsForm.email}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, email: e.target.value })
                }
                className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                WhatsApp Number (e.g. +880 1402-899185)
              </label>
              <input
                value={settingsForm.whatsappNumber}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                }
                className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Address (English)
              </label>
              <input
                value={settingsForm.addressEn}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, addressEn: e.target.value })
                }
                className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Address (Bengali)
              </label>
              <input
                value={settingsForm.addressBn}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, addressBn: e.target.value })
                }
                className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Organization Description (Bengali)
              </label>
              <textarea
                rows={2}
                value={settingsForm.orgDescriptionBn}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    orgDescriptionBn: e.target.value,
                  })
                }
                className="w-full p-2.5 border border-slate-300 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Organization Description (English)
              </label>
              <textarea
                rows={2}
                value={settingsForm.orgDescriptionEn}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    orgDescriptionEn: e.target.value,
                  })
                }
                className="w-full p-2.5 border border-slate-300 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                bKash Payment Instructions (Bengali)
              </label>
              <textarea
                rows={4}
                value={settingsForm.bkashInstructionsBn}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    bkashInstructionsBn: e.target.value,
                  })
                }
                className="w-full p-2.5 border border-slate-300 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                bKash Payment Instructions (English)
              </label>
              <textarea
                rows={4}
                value={settingsForm.bkashInstructionsEn}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    bkashInstructionsEn: e.target.value,
                  })
                }
                className="w-full p-2.5 border border-slate-300 rounded-lg text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className="px-6 py-2.5 bg-[#0B70B8] hover:bg-[#095a94] text-white text-sm font-semibold rounded-lg cursor-pointer"
          >
            {savingSettings ? 'Saving Settings...' : 'Save Settings'}
          </button>
        </form>
      )}

      {/* TAB 7: INQUIRIES */}
      {activeTab === 'inquiries' && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h2 className="text-base font-bold text-slate-900">
            Volunteer, Membership, Career & Contact Inquiries
          </h2>
          {inquiries.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No inquiries received yet.
            </p>
          ) : (
            <div className="space-y-3">
              {inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="border border-slate-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="text-xs font-bold uppercase text-[#0B70B8]">
                      {inq.type} · {inq.status}
                    </div>
                    <div className="text-sm font-bold text-slate-900">
                      {inq.name} — <span className="tabular-nums">{inq.phone}</span>
                    </div>
                    {inq.email && (
                      <div className="text-xs text-slate-500">{inq.email}</div>
                    )}
                    <p className="text-xs text-slate-700">{inq.message}</p>
                  </div>
                  {inq.status === 'NEW' && (
                    <button
                      type="button"
                      onClick={async () => {
                        await updateInquiryStatus(inq.id, 'REVIEWED');
                        await loadAdminRecords();
                        notify('success', 'Inquiry marked as reviewed.');
                      }}
                      className="px-3.5 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg shrink-0 cursor-pointer"
                    >
                      Mark Reviewed
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}
