import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Briefcase,
  Check,
  Clock,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileDown,
  FileText,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import { WahjLogo } from '../components/WahjLogo';
import type {
  InquiryItem,
  InquiryStatus,
  ServiceGroup,
  ServiceItem,
  SiteSettings,
  WahjDatabase,
} from '../types';

type AdminTab = 'overview' | 'inquiries' | 'services' | 'settings';

const TAB_LABELS: Record<AdminTab, string> = {
  overview: 'نظرة عامة',
  inquiries: 'طلبات العملاء',
  services: 'الخدمات',
  settings: 'إعدادات المنشأة',
};

const SERVICE_GROUP_OPTIONS: ServiceGroup[] = [
  'حلول بيئات العمل',
  'الأجهزة وأنظمة الطباعة والعرض',
  'الأنظمة الأمنية والحضور',
  'الشبكات والبنية التحتية',
  'الحلول السحابية',
];

const INQUIRY_STATUSES: InquiryStatus[] = ['جديد', 'قيد المراجعة', 'تم التواصل', 'مكتمل'];

function renderStatusLabel(status: InquiryStatus) {
  switch (status) {
    case 'جديد':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F2C14E]">
          <Inbox className="w-3.5 h-3.5" />
          <span>جديد</span>
        </span>
      );
    case 'قيد المراجعة':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300">
          <Clock className="w-3.5 h-3.5" />
          <span>قيد المراجعة</span>
        </span>
      );
    case 'تم التواصل':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300">
          <FileText className="w-3.5 h-3.5" />
          <span>تم التواصل</span>
        </span>
      );
    case 'مكتمل':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
          <Check className="w-3.5 h-3.5" />
          <span>مكتمل</span>
        </span>
      );
  }
}

export function AdminDashboard() {
  const [token, setToken] = useState<string>(() => localStorage.getItem('wahj_admin_token') || '');
  const [checkingAuth, setCheckingAuth] = useState(Boolean(token));
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [db, setDb] = useState<WahjDatabase | null>(null);
  const [loadingDb, setLoadingDb] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [toast, setToast] = useState('');

  // Inquiries filters & modal
  const [inquiryQuery, setInquiryQuery] = useState('');
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState<'الكل' | InquiryStatus>('الكل');
  const [selectedInquiry, setSelectedInquiry] = useState<InquiryItem | null>(null);
  const [inquiryNotesDraft, setInquiryNotesDraft] = useState('');
  const [inquiryStatusDraft, setInquiryStatusDraft] = useState<InquiryStatus>('جديد');

  // Service modal
  const [editingService, setEditingService] = useState<Partial<ServiceItem> | null>(null);

  // Settings draft
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? '' : prev));
    }, 3000);
  }, []);

  const fetchOverview = useCallback(
    async (authToken: string) => {
      setLoadingDb(true);
      try {
        const res = await fetch('/api/admin/overview', {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        if (res.status === 401) {
          localStorage.removeItem('wahj_admin_token');
          setToken('');
          setDb(null);
          return;
        }
        if (!res.ok) throw new Error('تعذر تحميل البيانات');
        const payload = (await res.json()) as WahjDatabase;
        setDb(payload);
        setSettingsDraft(payload.settings);
      } catch {
        showToast('تعذر جلب بيانات لوحة التحكم');
      } finally {
        setLoadingDb(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    if (!token) {
      setCheckingAuth(false);
      return;
    }
    fetch('/api/admin/verify', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) {
          localStorage.removeItem('wahj_admin_token');
          setToken('');
        } else {
          fetchOverview(token);
        }
      })
      .catch(() => {
        localStorage.removeItem('wahj_admin_token');
        setToken('');
      })
      .finally(() => setCheckingAuth(false));
  }, [token, fetchOverview]);

  async function performLogin(pass: string) {
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pass }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'فشل تسجيل الدخول');
        return;
      }
      localStorage.setItem('wahj_admin_token', data.token);
      setToken(data.token);
      setPassword('');
      await fetchOverview(data.token);
    } catch {
      setAuthError('تعذر الاتصال بالخادم');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLoginSubmit(e: FormEvent) {
    e.preventDefault();
    await performLogin(password);
  }

  async function handleLogout() {
    if (token) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    localStorage.removeItem('wahj_admin_token');
    setToken('');
    setDb(null);
  }

  const filteredInquiries = useMemo(() => {
    if (!db) return [];
    return db.inquiries.filter((inq) => {
      const matchesStatus =
        inquiryStatusFilter === 'الكل' || inq.status === inquiryStatusFilter;
      const q = inquiryQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        inq.clientName.toLowerCase().includes(q) ||
        inq.company.toLowerCase().includes(q) ||
        inq.code.toLowerCase().includes(q) ||
        inq.serviceType.toLowerCase().includes(q) ||
        inq.email.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [db, inquiryQuery, inquiryStatusFilter]);

  function openInquiryModal(item: InquiryItem) {
    setSelectedInquiry(item);
    setInquiryStatusDraft(item.status);
    setInquiryNotesDraft(item.notes || '');
  }

  async function saveInquiryUpdate() {
    if (!selectedInquiry || !token) return;
    const res = await fetch(`/api/admin/inquiries/${selectedInquiry.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        status: inquiryStatusDraft,
        notes: inquiryNotesDraft,
      }),
    });
    if (res.ok) {
      await fetchOverview(token);
      setSelectedInquiry(null);
      showToast('تم تحديث حالة الطلب');
    }
  }

  async function deleteInquiry(id: string) {
    if (!token) return;
    const res = await fetch(`/api/admin/inquiries/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      await fetchOverview(token);
      if (selectedInquiry?.id === id) setSelectedInquiry(null);
      showToast('تم حذف الطلب');
    }
  }

  function exportInquiriesCsv() {
    if (!db) return;
    const header = ['رقم الطلب', 'العميل', 'المنشأة', 'الجوال', 'البريد', 'الخدمة', 'الحالة', 'التاريخ'];
    const rows = db.inquiries.map((i) => [
      i.code,
      i.clientName,
      i.company,
      i.phone,
      i.email,
      i.serviceType,
      i.status,
      new Date(i.createdAt).toLocaleDateString('ar-SA'),
    ]);
    const csvContent =
      '\uFEFF' +
      [header, ...rows]
        .map((r) => r.map((cell) => `"${String(cell || '').replace(/"/g, '""')}"`).join(','))
        .join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wahj-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('تم تصدير جدول الطلبات');
  }

  function openServiceEditor(service?: ServiceItem) {
    if (service) {
      setEditingService({ ...service });
    } else {
      setEditingService({
        title: '',
        englishTitle: '',
        group: 'الشبكات والبنية التحتية',
        summary: '',
        visible: true,
      });
    }
  }

  async function saveService(e: FormEvent) {
    e.preventDefault();
    if (!editingService || !token) return;
    const isUpdate = Boolean(editingService.id);
    const url = isUpdate
      ? `/api/admin/services/${editingService.id}`
      : '/api/admin/services';
    const method = isUpdate ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(editingService),
    });
    if (res.ok) {
      await fetchOverview(token);
      setEditingService(null);
      showToast(isUpdate ? 'تم تحديث الخدمة' : 'تمت إضافة الخدمة');
    }
  }

  async function toggleServiceVisible(service: ServiceItem) {
    if (!token) return;
    await fetch(`/api/admin/services/${service.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ visible: !service.visible }),
    });
    await fetchOverview(token);
    showToast(service.visible ? 'تم إخفاء الخدمة' : 'تم إظهار الخدمة');
  }

  async function deleteService(id: string) {
    if (!token) return;
    await fetch(`/api/admin/services/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    await fetchOverview(token);
    showToast('تم حذف الخدمة');
  }

  async function saveSiteSettings(e: FormEvent) {
    e.preventDefault();
    if (!settingsDraft || !token) return;
    setSavingSettings(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(settingsDraft),
      });
      if (res.ok) {
        await fetchOverview(token);
        showToast('تم حفظ الإعدادات');
      }
    } finally {
      setSavingSettings(false);
    }
  }

  async function resetDatabase() {
    if (!token) return;
    const res = await fetch('/api/admin/reset', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      await fetchOverview(token);
      showToast('تمت استعادة البيانات الافتراضية');
    }
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#030A1C] flex items-center justify-center">
        <p className="text-sm text-slate-300">جاري التحقق من الجلسة...</p>
      </div>
    );
  }

  // Dark Login Gate
  if (!token) {
    return (
      <div className="min-h-screen wahj-arch-bg flex flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-md bg-[#081636] border border-white/15 rounded-xl p-8">
          <div className="flex items-center justify-between mb-6 pb-5 border-b border-white/10">
            <WahjLogo variant="dark" showFullTitle />
            <div className="w-10 h-10 rounded-lg bg-[#0E2252] border border-white/10 text-[#F2C14E] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-pass" className="block text-xs font-medium text-slate-300 mb-1.5">
                كلمة مرور الإدارة
              </label>
              <input
                id="admin-pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="أدخل كلمة المرور (wahj2026)"
                className="w-full px-3.5 py-2.5 text-sm bg-[#030A1C] text-white placeholder:text-slate-500 border border-white/15 rounded-lg focus:outline-none focus:border-[#E5A926]"
              />
            </div>

            {authError && <p className="text-xs font-medium text-rose-400">{authError}</p>}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 px-4 bg-[#E5A926] hover:bg-[#F2C14E] disabled:opacity-60 text-[#030A1C] text-sm font-bold rounded-lg transition-colors cursor-pointer"
            >
              {authLoading ? 'جاري الدخول...' : 'دخول إلى لوحة التحكم'}
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-white/10 space-y-3">
            <button
              type="button"
              disabled={authLoading}
              onClick={() => performLogin('wahj2026')}
              className="w-full py-2.5 px-4 bg-white/5 hover:bg-white/10 text-[#F2C14E] border border-white/15 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              دخول سريع للمعاينة
            </button>

            <a
              href="/"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-slate-400 hover:text-white"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>العودة إلى موقع الزوار</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  const newInquiriesCount = db?.inquiries.filter((i) => i.status === 'جديد').length || 0;

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard; count?: number }> = [
    { id: 'overview', label: 'نظرة عامة', icon: LayoutDashboard },
    { id: 'inquiries', label: 'طلبات العملاء', icon: Inbox, count: newInquiriesCount },
    { id: 'services', label: 'الخدمات', icon: Briefcase },
    { id: 'settings', label: 'إعدادات المنشأة', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#030A1C] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-[#06112C] text-slate-200 flex-col justify-between border-l border-white/10">
        <div>
          <div className="h-16 px-5 flex items-center border-b border-white/10">
            <WahjLogo variant="dark" />
          </div>

          <nav aria-label="أقسام لوحة التحكم" className="p-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#E5A926] text-[#030A1C] font-bold'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.count !== undefined && item.count > 0 && (
                    <span
                      className={`font-mono tabular-nums text-xs px-1.5 py-0.5 rounded ${
                        isActive ? 'bg-[#030A1C] text-[#F2C14E]' : 'bg-white/10 text-[#F2C14E]'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-1.5">
          {db?.settings.profilePdfUrl && (
            <a
              href={db.settings.profilePdfUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-medium text-[#F2C14E] hover:bg-white/5 transition-colors"
            >
              <FileDown className="w-4 h-4" />
              <span>البروفايل PDF</span>
            </a>
          )}
          <a
            href="/"
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span>موقع الزوار</span>
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-medium text-slate-400 hover:bg-white/5 hover:text-rose-300 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-[#06112C] text-slate-200 flex flex-col justify-between h-full border-l border-white/10">
            <div>
              <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
                <WahjLogo variant="dark" />
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(false)}
                  className="p-2 text-slate-300 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="p-4 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileSidebarOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium ${
                        isActive
                          ? 'bg-[#E5A926] text-[#030A1C] font-bold'
                          : 'text-slate-300 hover:bg-white/5'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </span>
                      {item.count !== undefined && item.count > 0 && (
                        <span className="font-mono tabular-nums text-xs">{item.count}</span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="p-4 border-t border-white/10 space-y-1.5">
              <a
                href="/"
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs text-slate-300 hover:bg-white/5"
              >
                <Eye className="w-4 h-4" />
                <span>موقع الزوار</span>
              </a>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs text-rose-300 hover:bg-white/5"
              >
                <LogOut className="w-4 h-4" />
                <span>تسجيل الخروج</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-[#06112C]/90 backdrop-blur-md border-b border-white/10 px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="فتح القائمة"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-white/15 bg-[#081636] text-white"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-400">لوحة التحكم</span>
              <span className="text-slate-600">/</span>
              <span className="font-display font-bold text-white truncate">
                {TAB_LABELS[activeTab]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-white/15 bg-[#081636] text-slate-200 hover:text-white hover:border-white/30 rounded-lg whitespace-nowrap shrink-0"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>موقع الزوار</span>
            </a>
            {activeTab === 'services' && (
              <button
                type="button"
                onClick={() => openServiceEditor()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#E5A926] text-[#030A1C] hover:bg-[#F2C14E] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>خدمة جديدة</span>
              </button>
            )}
          </div>
        </header>

        {toast && (
          <div className="fixed bottom-6 left-6 z-50 bg-[#081636] text-white text-xs font-medium px-4 py-3 rounded-lg border border-[#E5A926]/40 shadow-lg flex items-center gap-2">
            <Check className="w-4 h-4 text-[#F2C14E]" />
            <span>{toast}</span>
          </div>
        )}

        <main className="flex-1 p-6 max-w-6xl w-full mx-auto">
          {loadingDb && !db ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-28 bg-[#081636] border border-white/10 rounded-xl animate-pulse" />
                ))}
              </div>
              <div className="h-64 bg-[#081636] border border-white/10 rounded-xl animate-pulse" />
            </div>
          ) : !db ? null : (
            <>
              {/* OVERVIEW */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-[#081636] border border-white/10 rounded-xl p-5">
                      <div className="text-xs text-slate-400 mb-2">زيارات موقع الزوار</div>
                      <div className="font-mono tabular-nums text-2xl font-semibold text-white">
                        {db.analytics.totalViews.toLocaleString('en-US')}
                      </div>
                    </div>

                    <div className="bg-[#081636] border border-white/10 rounded-xl p-5">
                      <div className="text-xs text-slate-400 mb-2">طلبات العملاء</div>
                      <div className="font-mono tabular-nums text-2xl font-semibold text-white">
                        {db.inquiries.length}
                      </div>
                      <div className="mt-1 text-xs text-[#F2C14E]">
                        {newInquiriesCount} طلبات جديدة
                      </div>
                    </div>

                    <div className="bg-[#081636] border border-white/10 rounded-xl p-5">
                      <div className="text-xs text-slate-400 mb-2">الخدمات المفعّلة</div>
                      <div className="font-mono tabular-nums text-2xl font-semibold text-white">
                        {db.services.filter((s) => s.visible).length} / {db.services.length}
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#081636] border border-white/10 rounded-xl overflow-hidden">
                    <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4">
                      <h2 className="font-display text-base font-bold text-white">
                        أحدث طلبات العملاء
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('inquiries')}
                        className="text-xs font-semibold text-[#F2C14E] hover:text-white cursor-pointer"
                      >
                        عرض الكل
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-right border-collapse">
                        <thead>
                          <tr className="border-b border-white/10 bg-[#06112C] text-xs text-slate-400">
                            <th className="py-3 px-4 font-medium">المرجع</th>
                            <th className="py-3 px-4 font-medium">العميل</th>
                            <th className="py-3 px-4 font-medium">الخدمة</th>
                            <th className="py-3 px-4 font-medium">الحالة</th>
                            <th className="py-3 px-4 font-medium">التاريخ</th>
                            <th className="py-3 px-4 font-medium">إجراء</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-sm">
                          {db.inquiries.slice(0, 6).map((inq) => (
                            <tr key={inq.id} className="hover:bg-white/[0.03]">
                              <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-400">
                                {inq.code}
                              </td>
                              <td className="py-3 px-4">
                                <div className="font-semibold text-white">{inq.clientName}</div>
                                <div className="text-xs text-slate-400">{inq.company || inq.phone}</div>
                              </td>
                              <td className="py-3 px-4 text-xs text-slate-300">{inq.serviceType}</td>
                              <td className="py-3 px-4">{renderStatusLabel(inq.status)}</td>
                              <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-400">
                                {new Date(inq.createdAt).toLocaleDateString('ar-SA')}
                              </td>
                              <td className="py-3 px-4">
                                <button
                                  type="button"
                                  onClick={() => openInquiryModal(inq)}
                                  className="text-xs font-semibold text-[#F2C14E] hover:text-white cursor-pointer"
                                >
                                  مراجعة
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* INQUIRIES */}
              {activeTab === 'inquiries' && (
                <div className="space-y-5">
                  <div className="bg-[#081636] border border-white/10 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="relative flex-1 max-w-md">
                      <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="search"
                        value={inquiryQuery}
                        onChange={(e) => setInquiryQuery(e.target.value)}
                        placeholder="ابحث بالاسم، المنشأة، المرجع، أو الخدمة..."
                        className="w-full pr-10 pl-3.5 py-2 text-sm bg-[#030A1C] text-white placeholder:text-slate-500 border border-white/15 rounded-lg focus:outline-none focus:border-[#E5A926]"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#030A1C] border border-white/10 rounded-lg">
                        {(['الكل', ...INQUIRY_STATUSES] as const).map((status) => (
                          <button
                            key={status}
                            type="button"
                            onClick={() => setInquiryStatusFilter(status)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                              inquiryStatusFilter === status
                                ? 'bg-[#E5A926] text-[#030A1C] font-bold'
                                : 'text-slate-300 hover:text-white'
                            }`}
                          >
                            {status}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={exportInquiriesCsv}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-white/15 bg-[#030A1C] text-slate-200 hover:text-white rounded-lg whitespace-nowrap cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 text-[#F2C14E]" />
                        <span>تصدير CSV</span>
                      </button>
                    </div>
                  </div>

                  {filteredInquiries.length === 0 ? (
                    <div className="bg-[#081636] border border-white/10 rounded-xl p-12 text-center space-y-3">
                      <p className="text-sm text-slate-300">لا توجد طلبات مطابقة.</p>
                      <button
                        type="button"
                        onClick={() => {
                          setInquiryQuery('');
                          setInquiryStatusFilter('الكل');
                        }}
                        className="px-4 py-2 text-xs font-semibold bg-[#E5A926] text-[#030A1C] rounded-lg cursor-pointer"
                      >
                        إظهار الكل
                      </button>
                    </div>
                  ) : (
                    <div className="bg-[#081636] border border-white/10 rounded-xl overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-right border-collapse">
                          <thead>
                            <tr className="border-b border-white/10 bg-[#06112C] text-xs text-slate-400">
                              <th className="py-3 px-4 font-medium">المرجع</th>
                              <th className="py-3 px-4 font-medium">العميل</th>
                              <th className="py-3 px-4 font-medium">الخدمة</th>
                              <th className="py-3 px-4 font-medium">الحالة</th>
                              <th className="py-3 px-4 font-medium">التاريخ</th>
                              <th className="py-3 px-4 font-medium">إجراءات</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/10 text-sm">
                            {filteredInquiries.map((inq) => (
                              <tr key={inq.id} className="hover:bg-white/[0.03]">
                                <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-slate-400">
                                  {inq.code}
                                </td>
                                <td className="py-3.5 px-4">
                                  <div className="font-semibold text-white">{inq.clientName}</div>
                                  <div className="text-xs text-slate-400">
                                    {inq.company ? `${inq.company} · ` : ''}
                                    <span dir="ltr" className="font-mono">
                                      {inq.phone || inq.email}
                                    </span>
                                  </div>
                                </td>
                                <td className="py-3.5 px-4 text-xs text-slate-300">{inq.serviceType}</td>
                                <td className="py-3.5 px-4">{renderStatusLabel(inq.status)}</td>
                                <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-slate-400">
                                  {new Date(inq.createdAt).toLocaleDateString('ar-SA')}
                                </td>
                                <td className="py-3.5 px-4">
                                  <div className="flex items-center gap-3">
                                    <button
                                      type="button"
                                      onClick={() => openInquiryModal(inq)}
                                      className="text-xs font-semibold text-[#F2C14E] hover:text-white cursor-pointer"
                                    >
                                      التفاصيل
                                    </button>
                                    <button
                                      type="button"
                                      aria-label="حذف الطلب"
                                      onClick={() => deleteInquiry(inq.id)}
                                      className="text-slate-400 hover:text-rose-400 cursor-pointer"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* SERVICES */}
              {activeTab === 'services' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {db.services.map((srv) => (
                    <div
                      key={srv.id}
                      className="bg-[#081636] border border-white/10 rounded-xl p-5 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3 mb-2">
                          <span className="font-mono tabular-nums text-xs font-semibold text-[#F2C14E]">
                            {srv.order}. · {srv.group}
                          </span>
                          <span className="text-xs text-slate-400">
                            {srv.visible ? 'ظاهرة' : 'مخفية'}
                          </span>
                        </div>
                        <h3 className="font-display text-base font-bold text-white mb-1.5">
                          {srv.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
                          {srv.summary}
                        </p>
                      </div>

                      <div className="pt-3.5 border-t border-white/10 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => openServiceEditor(srv)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#F2C14E] hover:text-white cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>تعديل</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleServiceVisible(srv)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
                          >
                            {srv.visible ? (
                              <>
                                <EyeOff className="w-3.5 h-3.5" />
                                <span>إخفاء</span>
                              </>
                            ) : (
                              <>
                                <Eye className="w-3.5 h-3.5" />
                                <span>إظهار</span>
                              </>
                            )}
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteService(srv.id)}
                          className="text-slate-400 hover:text-rose-400 cursor-pointer"
                          aria-label="حذف الخدمة"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* SETTINGS */}
              {activeTab === 'settings' && settingsDraft && (
                <form
                  onSubmit={saveSiteSettings}
                  className="bg-[#081636] border border-white/10 rounded-xl p-6 sm:p-8 space-y-6"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        اسم المنشأة
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.brandName}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, brandName: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-sm bg-[#030A1C] text-white border border-white/15 rounded-lg focus:outline-none focus:border-[#E5A926]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        العنوان الرئيسي
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.heroTitle}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, heroTitle: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-sm bg-[#030A1C] text-white border border-white/15 rounded-lg focus:outline-none focus:border-[#E5A926]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        الوصف المختصر في الواجهة
                      </label>
                      <textarea
                        rows={2}
                        value={settingsDraft.heroSubtitle}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, heroSubtitle: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-sm bg-[#030A1C] text-white border border-white/15 rounded-lg focus:outline-none focus:border-[#E5A926]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        نبذة «من نحن»
                      </label>
                      <textarea
                        rows={3}
                        value={settingsDraft.aboutDescription}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, aboutDescription: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-sm bg-[#030A1C] text-white border border-white/15 rounded-lg focus:outline-none focus:border-[#E5A926]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        رؤيتنا
                      </label>
                      <textarea
                        rows={2}
                        value={settingsDraft.vision}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, vision: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-sm bg-[#030A1C] text-white border border-white/15 rounded-lg focus:outline-none focus:border-[#E5A926]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        رسالتنا
                      </label>
                      <textarea
                        rows={2}
                        value={settingsDraft.mission}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, mission: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-sm bg-[#030A1C] text-white border border-white/15 rounded-lg focus:outline-none focus:border-[#E5A926]"
                      />
                    </div>
                  </div>

                  <div className="pt-5 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        رقم الدعم الفني
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={settingsDraft.supportPhone}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, supportPhone: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-sm text-right font-mono bg-[#030A1C] text-white border border-white/15 rounded-lg focus:outline-none focus:border-[#E5A926]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        رقم الإدارة
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={settingsDraft.managementPhone}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, managementPhone: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-sm text-right font-mono bg-[#030A1C] text-white border border-white/15 rounded-lg focus:outline-none focus:border-[#E5A926]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        البريد الإلكتروني
                      </label>
                      <input
                        type="email"
                        dir="ltr"
                        value={settingsDraft.contactEmail}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, contactEmail: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-sm text-right font-mono bg-[#030A1C] text-white border border-white/15 rounded-lg focus:outline-none focus:border-[#E5A926]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        حساب التواصل
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={settingsDraft.socialHandle}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, socialHandle: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-sm text-right font-mono bg-[#030A1C] text-white border border-white/15 rounded-lg focus:outline-none focus:border-[#E5A926]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        المقر الرئيسي
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.contactAddress}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, contactAddress: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-sm bg-[#030A1C] text-white border border-white/15 rounded-lg focus:outline-none focus:border-[#E5A926]"
                      />
                    </div>
                  </div>

                  <div className="pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={resetDatabase}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-slate-300 hover:text-rose-300 border border-white/15 rounded-lg cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>استعادة البيانات الافتراضية</span>
                    </button>

                    <button
                      type="submit"
                      disabled={savingSettings}
                      className="px-6 py-2.5 bg-[#E5A926] hover:bg-[#F2C14E] text-[#030A1C] text-sm font-bold rounded-lg transition-colors cursor-pointer"
                    >
                      {savingSettings ? 'جاري الحفظ...' : 'حفظ التغييرات'}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </main>
      </div>

      {/* MODAL: Inquiry Details */}
      {selectedInquiry && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-[#081636] border border-white/15 rounded-xl max-w-lg w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span className="font-mono text-xs text-[#F2C14E]">{selectedInquiry.code}</span>
                <h3 className="font-display text-lg font-bold text-white">
                  {selectedInquiry.clientName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInquiry(null)}
                className="p-2 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-[#030A1C] p-4 rounded-lg border border-white/10">
              <div>
                <span className="text-slate-400 block mb-0.5">المنشأة</span>
                <span className="font-medium text-white">{selectedInquiry.company || '—'}</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">الجوال</span>
                <span dir="ltr" className="font-mono font-medium text-white">
                  {selectedInquiry.phone || '—'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">البريد</span>
                <span className="font-mono font-medium text-white">
                  {selectedInquiry.email || '—'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">الخدمة</span>
                <span className="font-medium text-white">{selectedInquiry.serviceType}</span>
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-300 mb-1.5">تفاصيل الطلب</div>
              <p className="text-sm text-slate-200 leading-relaxed bg-[#030A1C] p-3.5 rounded-lg border border-white/10">
                {selectedInquiry.details}
              </p>
            </div>

            <div className="space-y-3 pt-2 border-t border-white/10">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  تحديث الحالة
                </label>
                <select
                  value={inquiryStatusDraft}
                  onChange={(e) => setInquiryStatusDraft(e.target.value as InquiryStatus)}
                  className="w-full px-3.5 py-2 text-sm bg-[#030A1C] text-white border border-white/15 rounded-lg focus:outline-none focus:border-[#E5A926]"
                >
                  {INQUIRY_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  ملاحظات المتابعة
                </label>
                <textarea
                  rows={3}
                  value={inquiryNotesDraft}
                  onChange={(e) => setInquiryNotesDraft(e.target.value)}
                  placeholder="أضف ملاحظة..."
                  className="w-full px-3.5 py-2 text-sm bg-[#030A1C] text-white placeholder:text-slate-500 border border-white/15 rounded-lg focus:outline-none focus:border-[#E5A926]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedInquiry(null)}
                className="px-4 py-2 text-xs font-medium text-slate-300 border border-white/15 rounded-lg cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={saveInquiryUpdate}
                className="px-5 py-2 text-xs font-bold bg-[#E5A926] text-[#030A1C] hover:bg-[#F2C14E] rounded-lg cursor-pointer"
              >
                حفظ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Service Editor */}
      {editingService && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <form
            onSubmit={saveService}
            className="bg-[#081636] border border-white/15 rounded-xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-lg font-bold text-white">
                {editingService.id ? 'تعديل الخدمة' : 'إضافة خدمة'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingService(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">اسم الخدمة *</label>
              <input
                type="text"
                required
                value={editingService.title || ''}
                onChange={(e) => setEditingService({ ...editingService, title: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-[#030A1C] text-white border border-white/15 rounded-lg focus:outline-none focus:border-[#E5A926]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">المجال</label>
                <select
                  value={editingService.group || 'الشبكات والبنية التحتية'}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
                      group: e.target.value as ServiceGroup,
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#030A1C] text-white border border-white/15 rounded-lg focus:outline-none focus:border-[#E5A926]"
                >
                  {SERVICE_GROUP_OPTIONS.map((grp) => (
                    <option key={grp} value={grp}>
                      {grp}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  المسمى بالإنجليزية
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={editingService.englishTitle || ''}
                  onChange={(e) =>
                    setEditingService({ ...editingService, englishTitle: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm text-right bg-[#030A1C] text-white border border-white/15 rounded-lg focus:outline-none focus:border-[#E5A926]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">الوصف *</label>
              <textarea
                rows={3}
                required
                value={editingService.summary || ''}
                onChange={(e) => setEditingService({ ...editingService, summary: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-[#030A1C] text-white border border-white/15 rounded-lg focus:outline-none focus:border-[#E5A926]"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setEditingService(null)}
                className="px-4 py-2 text-xs font-medium text-slate-300 border border-white/15 rounded-lg cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold bg-[#E5A926] text-[#030A1C] hover:bg-[#F2C14E] rounded-lg cursor-pointer"
              >
                حفظ
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
