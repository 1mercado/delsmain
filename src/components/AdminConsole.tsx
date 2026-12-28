import React, {useMemo, useRef, useState} from 'react';
import {
  BedDouble,
  CalendarCheck,
  Check,
  Download,
  Eye,
  EyeOff,
  HelpCircle,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  MessageSquare,
  Palette,
  Plus,
  RotateCcw,
  Search,
  Shield,
  Sliders,
  Trash2,
  Upload,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import {
  BookingStatus,
  BookingType,
  CURRENCY_META,
  CurrencyCode,
  GRADIENT_THEMES,
  GradientThemeId,
  InquiryStatus,
  SectionVisibility,
  formatMoney,
  useSiteStore,
} from '../store/SiteStore';

type AdminTab =
  | 'overview'
  | 'bookings'
  | 'guests'
  | 'rooms'
  | 'hero-dining'
  | 'content'
  | 'interface';

const STATUS_BADGES: Record<BookingStatus, string> = {
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  Confirmed: 'bg-sky-100 text-sky-800 border-sky-200',
  'Checked In': 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Completed: 'bg-slate-100 text-slate-700 border-slate-200',
  Cancelled: 'bg-rose-100 text-rose-800 border-rose-200',
};

const INQUIRY_BADGES: Record<InquiryStatus, string> = {
  New: 'bg-amber-100 text-amber-800 border-amber-200',
  Replied: 'bg-sky-100 text-sky-800 border-sky-200',
  Resolved: 'bg-emerald-100 text-emerald-800 border-emerald-200',
};

function readImageFile(
  file: File,
  onSuccess: (dataUrl: string) => void,
  onError: (msg: string) => void
) {
  if (!file.type.startsWith('image/')) {
    onError('Please choose a valid image file (PNG, JPG, WebP, or GIF).');
    return;
  }
  if (file.size > 2 * 1024 * 1024) {
    onError('Image must be smaller than 2 MB for local browser storage.');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      onSuccess(reader.result);
    }
  };
  reader.onerror = () => onError('Unable to read the selected image.');
  reader.readAsDataURL(file);
}

interface ImageFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  previewClass?: string;
}

function ImageUploaderField({
  label,
  value,
  onChange,
  previewClass = 'h-20 w-24',
}: ImageFieldProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [err, setErr] = useState('');

  return (
    <div className="space-y-1.5">
      <label className="block text-[12px] font-semibold text-[#4b4046]">{label}</label>
      <div className="flex flex-wrap items-center gap-3">
        <div
          className={`${previewClass} shrink-0 overflow-hidden rounded-xl border border-[#1d1a1c]/12 bg-white/80`}
        >
          <img
            src={value}
            alt={label}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="min-w-[180px] flex-1 space-y-2">
          <input
            type="text"
            value={value}
            onChange={(e) => {
              setErr('');
              onChange(e.target.value);
            }}
            placeholder="Paste https:// image URL or /assets/..."
            className="glass-input w-full rounded-xl px-3 py-2 text-[12.5px] outline-none"
          />
          <div className="flex items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setErr('');
                readImageFile(file, onChange, setErr);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#1d1a1c]/20 bg-white/80 px-3 py-1 text-[12px] font-medium text-[#1d1a1c] transition-colors hover:bg-[#1d1a1c] hover:text-white"
            >
              <Upload size={12} />
              <span>Upload Image</span>
            </button>
            {err && <span className="text-[11.5px] text-rose-700">{err}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

const SECTION_LABELS: {key: keyof SectionVisibility; label: string}[] = [
  {key: 'hero', label: 'Hero Showcase'},
  {key: 'stays', label: 'Rooms & Suites Grid'},
  {key: 'featured', label: 'Featured Showcase & Events'},
  {key: 'dining', label: 'Grill & Restaurant'},
  {key: 'policies', label: 'Essential Policies Strip'},
  {key: 'amenities', label: 'Hotel Facilities & Services'},
  {key: 'events', label: 'Events & Seminar Packages'},
  {key: 'clientele', label: 'Clientele & Partners'},
  {key: 'reviews', label: 'Guest Reviews'},
  {key: 'faqs', label: 'FAQs Accordion'},
  {key: 'contact', label: 'Map & Contact Form'},
  {key: 'liveChat', label: 'Floating Live Chat'},
];

export function AdminConsole() {
  const {
    data,
    isAdmin,
    adminLoginOpen,
    adminPanelOpen,
    setAdminLoginOpen,
    setAdminPanelOpen,
    verifyAndLogin,
    logoutAdmin,
    changeAdminPasscode,
    updateSettings,
    updateSectionVisibility,
    updateHeroSlide,
    addRoom,
    updateRoom,
    deleteRoom,
    updateFeatured,
    updateFeaturedItem,
    addFeaturedItem,
    deleteFeaturedItem,
    updateDining,
    addClientele,
    updateClientele,
    deleteClientele,
    addReview,
    deleteReview,
    addFaq,
    updateFaq,
    deleteFaq,
    addBooking,
    updateBookingStatus,
    deleteBooking,
    updateInquiryStatus,
    deleteInquiry,
    resetAllData,
  } = useSiteStore();

  // Login modal state
  const [passInput, setPassInput] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard UI state
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState('');

  // Bookings filters & creator
  const [bookingFilter, setBookingFilter] = useState<'all' | BookingType>('all');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<'All' | BookingStatus>('All');
  const [bookingQuery, setBookingQuery] = useState('');
  const [newBookingOpen, setNewBookingOpen] = useState(false);
  const [nbGuest, setNbGuest] = useState('');
  const [nbEmail, setNbEmail] = useState('');
  const [nbPhone, setNbPhone] = useState('');
  const [nbType, setNbType] = useState<BookingType>('room');
  const [nbItem, setNbItem] = useState(data.rooms[0]?.name || 'Room 219 — Sapphire Loft Suite');
  const [nbCheckIn, setNbCheckIn] = useState('2026-12-28');
  const [nbCheckOut, setNbCheckOut] = useState('2026-12-30');
  const [nbGuests, setNbGuests] = useState(2);
  const [nbTotal, setNbTotal] = useState(3800);
  const fmt = (php: number) => formatMoney(php, data.settings.currency);

  // Guests sub-tab
  const [guestsView, setGuestsView] = useState<'directory' | 'inquiries'>('directory');

  // Room creator
  const [addingRoom, setAddingRoom] = useState(false);
  const [nrName, setNrName] = useState('');
  const [nrWing, setNrWing] = useState('Deluxe Wing');
  const [nrCategory, setNrCategory] = useState('Deluxe Rooms');
  const [nrPrice, setNrPrice] = useState(95);
  const [nrPhoto, setNrPhoto] = useState('/assets/aistudio/premium-room-deluxe-tan_51d7d42c.jpg');
  const [nrDesc, setNrDesc] = useState('');

  // Dining new menu item
  const [nmName, setNmName] = useState('');
  const [nmDesc, setNmDesc] = useState('');
  const [nmPrice, setNmPrice] = useState('$24');

  // Content creators
  const [ncAcronym, setNcAcronym] = useState('');
  const [ncName, setNcName] = useState('');
  const [ncLogo, setNcLogo] = useState('/assets/aistudio/dels-logo-gold_70a255c6.png');
  const [nrReviewName, setNrReviewName] = useState('');
  const [nrReviewStay, setNrReviewStay] = useState(data.rooms[0]?.name || 'Room 219 — Sapphire Loft Suite');
  const [nrReviewQuote, setNrReviewQuote] = useState('');
  const [nfQ, setNfQ] = useState('');
  const [nfA, setNfA] = useState('');

  // Passcode update
  const [newPasscode, setNewPasscode] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2600);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError('');
    const ok = await verifyAndLogin(passInput);
    setLoggingIn(false);
    if (ok) {
      setPassInput('');
    } else {
      setLoginError('Invalid admin credential. Please try again.');
    }
  };

  // Aggregated metrics
  const metrics = useMemo(() => {
    const activeBookings = data.bookings.filter((b) => b.status !== 'Cancelled');
    const revenue = activeBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
    const pendingCount = data.bookings.filter((b) => b.status === 'Pending').length;
    const checkedInCount = data.bookings.filter((b) => b.status === 'Checked In').length;
    const newInquiries = data.inquiries.filter((q) => q.status === 'New').length;
    const availableRooms = data.rooms.filter((r) => r.available).length;
    return {
      revenue,
      totalBookings: data.bookings.length,
      pendingCount,
      checkedInCount,
      newInquiries,
      availableRooms,
    };
  }, [data.bookings, data.inquiries, data.rooms]);

  // Unique monitored guests computed from bookings + inquiries
  const monitoredGuests = useMemo(() => {
    const map = new Map<
      string,
      {
        key: string;
        name: string;
        email: string;
        phone: string;
        stays: number;
        inquiries: number;
        totalSpent: number;
        lastDate: string;
        latestStatus: string;
      }
    >();

    for (const b of data.bookings) {
      const key = (b.email || b.guestName).toLowerCase();
      const existing = map.get(key);
      if (existing) {
        existing.stays += 1;
        existing.totalSpent += b.status === 'Cancelled' ? 0 : b.totalAmount;
        if (b.createdAt >= existing.lastDate) {
          existing.lastDate = b.createdAt;
          existing.latestStatus = b.status;
        }
      } else {
        map.set(key, {
          key,
          name: b.guestName,
          email: b.email,
          phone: b.phone,
          stays: 1,
          inquiries: 0,
          totalSpent: b.status === 'Cancelled' ? 0 : b.totalAmount,
          lastDate: b.createdAt,
          latestStatus: b.status,
        });
      }
    }

    for (const q of data.inquiries) {
      const key = (q.email || q.name).toLowerCase();
      const existing = map.get(key);
      if (existing) {
        existing.inquiries += 1;
      } else {
        map.set(key, {
          key,
          name: q.name,
          email: q.email,
          phone: q.phone,
          stays: 0,
          inquiries: 1,
          totalSpent: 0,
          lastDate: q.createdAt,
          latestStatus: q.status,
        });
      }
    }

    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [data.bookings, data.inquiries]);

  const filteredBookings = useMemo(() => {
    return data.bookings.filter((b) => {
      if (bookingFilter !== 'all' && b.type !== bookingFilter) return false;
      if (bookingStatusFilter !== 'All' && b.status !== bookingStatusFilter) return false;
      if (bookingQuery.trim()) {
        const q = bookingQuery.toLowerCase();
        return (
          b.guestName.toLowerCase().includes(q) ||
          b.itemName.toLowerCase().includes(q) ||
          b.id.toLowerCase().includes(q) ||
          b.email.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [data.bookings, bookingFilter, bookingStatusFilter, bookingQuery]);

  const handleExportBackup = () => {
    const {adminPassHash: _omit, ...safePayload} = data;
    const blob = new Blob([JSON.stringify(safePayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dels-hotel-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    notify('Backup exported as JSON.');
  };

  const navItems: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{size?: number; strokeWidth?: number; className?: string}>;
    badge?: number;
  }[] = [
    {id: 'overview', label: 'Overview', icon: LayoutDashboard},
    {id: 'bookings', label: 'Bookings', icon: CalendarCheck, badge: metrics.pendingCount},
    {id: 'guests', label: 'Guests & Inbox', icon: Users, badge: metrics.newInquiries},
    {id: 'rooms', label: 'Rooms & Images', icon: BedDouble},
    {id: 'hero-dining', label: 'Hero & Dining', icon: ImageIcon},
    {id: 'content', label: 'Clientele & CMS', icon: MessageSquare},
    {id: 'interface', label: 'Interface & Settings', icon: Sliders},
  ];

  return (
    <>
      {/* ───────── SUBTLE FLOATING RE-OPEN PILL (only when logged in & viewing live site) ───────── */}
      {isAdmin && !adminPanelOpen && (
        <button
          type="button"
          onClick={() => setAdminPanelOpen(true)}
          className="fixed bottom-5 left-5 z-[185] flex items-center gap-2 rounded-full border border-[#d8a23b]/70 bg-[#1d1a1c]/92 px-4 py-2.5 text-[12.5px] font-semibold text-white shadow-[0_12px_30px_rgba(29,26,28,0.34)] backdrop-blur-md transition-transform hover:scale-105"
        >
          <Shield size={14} className="text-[#f3c35f]" />
          <span>Admin Console</span>
        </button>
      )}

      {/* ───────── ADMIN LOGIN MODAL ───────── */}
      {adminLoginOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Admin Console Login"
          className="fixed inset-0 z-[220] flex items-center justify-center bg-[#1d1a1c]/55 p-5 backdrop-blur-md"
          onClick={() => setAdminLoginOpen(false)}
        >
          <div
            className="glass-panel-strong popover-drop relative w-full max-w-sm rounded-[26px] p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close admin login"
              onClick={() => setAdminLoginOpen(false)}
              className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/60"
            >
              <X size={17} />
            </button>

            <div className="flex flex-col items-center text-center">
              <img
                src={data.settings.logoUrl}
                alt="Del's Hotel"
                className="h-14 w-auto object-contain"
              />
              <h2 className="font-gilda mt-3 text-[26px] text-[#1d1a1c]">
                Admin Console
              </h2>
              <p className="mt-1 text-[13px] text-[#4b4046]">
                Enter your passcode to manage bookings, guests, rooms, and website content.
              </p>
            </div>

            <form onSubmit={handleLogin} className="mt-6 space-y-3.5">
              <div className="relative">
                <Lock
                  size={15}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#6d6067]"
                />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  autoFocus
                  value={passInput}
                  onChange={(e) => {
                    setPassInput(e.target.value);
                    setLoginError('');
                  }}
                  placeholder="Enter admin passcode"
                  className="glass-input w-full rounded-xl py-3 pr-10 pl-10 text-[14px] outline-none"
                />
                <button
                  type="button"
                  aria-label={showPass ? 'Hide passcode' : 'Show passcode'}
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-[#6d6067] hover:text-[#1d1a1c]"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {loginError && (
                <p className="rounded-lg bg-rose-50 px-3 py-2 text-[12.5px] font-medium text-rose-700">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full rounded-full bg-[#1d1a1c] py-3 text-[14px] font-semibold text-white transition-all hover:opacity-90 disabled:opacity-60"
              >
                {loggingIn ? 'Verifying…' : 'Sign In to Dashboard'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ───────── FULL ADMIN DASHBOARD WORKSPACE ───────── */}
      {isAdmin && adminPanelOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Del's Hotel Admin Dashboard"
          className="fixed inset-0 z-[210] flex bg-[#f6e8e4]"
          style={{background: GRADIENT_THEMES[data.settings.gradientTheme].detailBg}}
        >
          {/* Mobile drawer backdrop */}
          {mobileNavOpen && (
            <div
              className="fixed inset-0 z-20 bg-[#1d1a1c]/35 lg:hidden"
              onClick={() => setMobileNavOpen(false)}
            />
          )}

          {/* Sidebar */}
          <aside
            className={`fixed inset-y-0 left-0 z-30 flex w-[258px] shrink-0 flex-col border-r border-white/60 bg-white/65 backdrop-blur-2xl transition-transform duration-300 lg:static lg:translate-x-0 ${
              mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
          >
            <div className="flex items-center justify-between border-b border-[#1d1a1c]/8 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <img
                  src={data.settings.logoUrl}
                  alt="Del's Hotel"
                  className="h-10 w-auto object-contain"
                />
                <div className="min-w-0">
                  <div className="truncate text-[13.5px] font-bold text-[#1d1a1c]">
                    {data.settings.brandName}
                  </div>
                  <div className="text-[11px] font-medium text-[#b87b16]">
                    Admin Console
                  </div>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close sidebar"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-lg p-1 lg:hidden"
              >
                <X size={18} />
              </button>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium transition-all ${
                      active
                        ? 'bg-[#1d1a1c] text-white shadow-sm'
                        : 'text-[#4b4046] hover:bg-white/75 hover:text-[#1d1a1c]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon size={17} strokeWidth={1.7} />
                      <span>{item.label}</span>
                    </span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                          active ? 'bg-[#f39419] text-white' : 'bg-[#f39419]/20 text-[#9c5a00]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="space-y-2 border-t border-[#1d1a1c]/8 p-3">
              <button
                type="button"
                onClick={() => setAdminPanelOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#1d1a1c]/15 bg-white/70 px-3 py-2 text-[13px] font-semibold text-[#1d1a1c] transition-colors hover:bg-white"
              >
                <Eye size={15} />
                <span>View Live Website</span>
              </button>
              <button
                type="button"
                onClick={logoutAdmin}
                className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-[13px] font-medium text-rose-700 transition-colors hover:bg-rose-50"
              >
                <LogOut size={15} />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>

          {/* Main Workspace */}
          <div className="flex min-w-0 flex-1 flex-col">
            {/* Top Bar */}
            <header className="flex h-[68px] shrink-0 items-center justify-between border-b border-white/60 bg-white/55 px-5 backdrop-blur-xl sm:px-7">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Open menu"
                  onClick={() => setMobileNavOpen(true)}
                  className="rounded-lg border border-[#1d1a1c]/15 bg-white/70 p-2 lg:hidden"
                >
                  <Menu size={18} />
                </button>
                <div>
                  <h1 className="font-gilda text-[22px] leading-tight text-[#1d1a1c]">
                    {navItems.find((n) => n.id === activeTab)?.label}
                  </h1>
                  <p className="text-[11.5px] text-[#6d6067]">
                    All changes update the live website instantly
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                {toast && (
                  <div className="hidden items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-[12px] font-medium text-white shadow sm:flex">
                    <Check size={13} />
                    <span>{toast}</span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="hidden items-center gap-1.5 rounded-full border border-[#1d1a1c]/15 bg-white/75 px-3.5 py-1.5 text-[12.5px] font-medium text-[#1d1a1c] hover:bg-white sm:inline-flex"
                >
                  <Download size={13} />
                  <span>Export</span>
                </button>
              </div>
            </header>

            {/* Tab Content */}
            <main className="flex-1 overflow-y-auto p-5 sm:p-7">
              {/* ── OVERVIEW ── */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="glass-panel rounded-[20px] p-5">
                      <div className="text-[12.5px] font-medium text-[#6d6067]">
                        Total Booking Value
                      </div>
                      <div className="mt-2 text-[30px] font-semibold tracking-tight text-[#1d1a1c] tabular-nums">
                        {fmt(metrics.revenue)}
                      </div>
                      <div className="mt-1 text-[12px] text-emerald-700">
                        Active room &amp; dining orders
                      </div>
                    </div>

                    <div className="glass-panel rounded-[20px] p-5">
                      <div className="text-[12.5px] font-medium text-[#6d6067]">
                        Total Reservations
                      </div>
                      <div className="mt-2 text-[30px] font-semibold tracking-tight text-[#1d1a1c] tabular-nums">
                        {metrics.totalBookings}
                      </div>
                      <div className="mt-1 text-[12px] text-[#b87b16]">
                        {metrics.pendingCount} pending · {metrics.checkedInCount} checked in
                      </div>
                    </div>

                    <div className="glass-panel rounded-[20px] p-5">
                      <div className="text-[12.5px] font-medium text-[#6d6067]">
                        Monitored Guests
                      </div>
                      <div className="mt-2 text-[30px] font-semibold tracking-tight text-[#1d1a1c] tabular-nums">
                        {monitoredGuests.length}
                      </div>
                      <div className="mt-1 text-[12px] text-[#6d6067]">
                        {metrics.newInquiries} new contact inquiries
                      </div>
                    </div>

                    <div className="glass-panel rounded-[20px] p-5">
                      <div className="text-[12.5px] font-medium text-[#6d6067]">
                        Published Rooms
                      </div>
                      <div className="mt-2 text-[30px] font-semibold tracking-tight text-[#1d1a1c] tabular-nums">
                        {metrics.availableRooms} / {data.rooms.length}
                      </div>
                      <div className="mt-1 text-[12px] text-[#6d6067]">
                        {data.clientele.length} clientele partners
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions + Booking Breakdown */}
                  <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.25fr_0.75fr]">
                    <div className="glass-panel rounded-[22px] p-6">
                      <div className="mb-4 flex items-center justify-between">
                        <h2 className="font-gilda text-[21px] text-[#1d1a1c]">
                          Recent Bookings
                        </h2>
                        <button
                          type="button"
                          onClick={() => setActiveTab('bookings')}
                          className="text-[12.5px] font-semibold text-[#b87b16] hover:underline"
                        >
                          Manage all →
                        </button>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[520px] text-left text-[13px]">
                          <thead>
                            <tr className="border-b border-[#1d1a1c]/10 text-[11.5px] uppercase tracking-wide text-[#6d6067]">
                              <th className="pb-2.5">Ref</th>
                              <th className="pb-2.5">Guest</th>
                              <th className="pb-2.5">Room / Table</th>
                              <th className="pb-2.5">Amount</th>
                              <th className="pb-2.5">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#1d1a1c]/6">
                            {data.bookings.slice(0, 5).map((b) => (
                              <tr key={b.id}>
                                <td className="py-3 font-medium tabular-nums text-[#4b4046]">
                                  {b.id}
                                </td>
                                <td className="py-3 font-semibold text-[#1d1a1c]">
                                  {b.guestName}
                                </td>
                                <td className="py-3 text-[#4b4046]">{b.itemName}</td>
                                <td className="py-3 font-semibold tabular-nums">
                                  {fmt(b.totalAmount)}
                                </td>
                                <td className="py-3">
                                  <span
                                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGES[b.status]}`}
                                  >
                                    {b.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="glass-panel flex flex-col justify-between rounded-[22px] p-6">
                      <div>
                        <h2 className="font-gilda text-[21px] text-[#1d1a1c]">
                          Quick Controls
                        </h2>
                        <div className="mt-4 grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab('bookings');
                              setNewBookingOpen(true);
                            }}
                            className="rounded-xl bg-[#1d1a1c] px-3 py-3 text-[12.5px] font-semibold text-white hover:opacity-90"
                          >
                            + New Booking
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab('rooms');
                              setAddingRoom(true);
                            }}
                            className="rounded-xl bg-[#f39419] px-3 py-3 text-[12.5px] font-semibold text-white hover:brightness-105"
                          >
                            + Add Room
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTab('hero-dining')}
                            className="rounded-xl border border-[#1d1a1c]/15 bg-white/75 px-3 py-3 text-[12.5px] font-semibold text-[#1d1a1c] hover:bg-white"
                          >
                            Replace Photos
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTab('interface')}
                            className="rounded-xl border border-[#1d1a1c]/15 bg-white/75 px-3 py-3 text-[12.5px] font-semibold text-[#1d1a1c] hover:bg-white"
                          >
                            Theme &amp; Layout
                          </button>
                        </div>
                      </div>

                      <div className="mt-6 border-t border-[#1d1a1c]/10 pt-4">
                        <div className="mb-2 text-[12px] font-semibold text-[#4b4046]">
                          Booking Status Distribution
                        </div>
                        <div className="space-y-2">
                          {(['Checked In', 'Confirmed', 'Pending', 'Completed'] as BookingStatus[]).map(
                            (st) => {
                              const count = data.bookings.filter((b) => b.status === st).length;
                              const pct = data.bookings.length
                                ? Math.round((count / data.bookings.length) * 100)
                                : 0;
                              return (
                                <div key={st} className="space-y-1">
                                  <div className="flex justify-between text-[11.5px] text-[#4b4046] tabular-nums">
                                    <span>{st}</span>
                                    <span>{count}</span>
                                  </div>
                                  <div className="h-2 overflow-hidden rounded-full bg-white/75">
                                    <div
                                      className="h-full rounded-full bg-gradient-to-r from-[#f39419] to-[#d66d87]"
                                      style={{width: `${pct}%`}}
                                    />
                                  </div>
                                </div>
                              );
                            }
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ── BOOKINGS ── */}
              {activeTab === 'bookings' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {(['all', 'room', 'dining'] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setBookingFilter(t)}
                          className={`rounded-full px-4 py-1.5 text-[12.5px] font-semibold capitalize transition-colors ${
                            bookingFilter === t
                              ? 'bg-[#1d1a1c] text-white'
                              : 'bg-white/70 text-[#4b4046] hover:bg-white'
                          }`}
                        >
                          {t === 'all' ? 'All Bookings' : t === 'room' ? 'Rooms' : 'Dining'}
                        </button>
                      ))}
                      <select
                        value={bookingStatusFilter}
                        onChange={(e) =>
                          setBookingStatusFilter(e.target.value as 'All' | BookingStatus)
                        }
                        className="glass-input rounded-full px-3.5 py-1.5 text-[12.5px] font-medium outline-none"
                      >
                        <option value="All">All Statuses</option>
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Checked In">Checked In</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <div className="relative">
                        <Search
                          size={14}
                          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#6d6067]"
                        />
                        <input
                          type="text"
                          value={bookingQuery}
                          onChange={(e) => setBookingQuery(e.target.value)}
                          placeholder="Search guest or ref..."
                          className="glass-input rounded-full py-1.5 pr-4 pl-8 text-[12.5px] outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setNewBookingOpen((v) => !v)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#f39419] px-4 py-1.5 text-[12.5px] font-semibold text-white hover:brightness-105"
                      >
                        <Plus size={14} />
                        <span>New Booking</span>
                      </button>
                    </div>
                  </div>

                  {newBookingOpen && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!nbGuest.trim()) return;
                        addBooking({
                          type: nbType,
                          guestName: nbGuest.trim(),
                          email: nbEmail.trim() || 'walkin@delshotel.ph',
                          phone: nbPhone.trim() || 'N/A',
                          itemName: nbItem,
                          checkIn: nbCheckIn,
                          checkOut: nbCheckOut,
                          guests: nbGuests,
                          totalAmount: Number(nbTotal) || 0,
                          status: 'Confirmed',
                        });
                        setNbGuest('');
                        setNbEmail('');
                        setNbPhone('');
                        setNewBookingOpen(false);
                        notify('Booking added to tracker.');
                      }}
                      className="glass-panel-strong grid grid-cols-1 gap-3 rounded-[20px] p-5 sm:grid-cols-2 lg:grid-cols-4"
                    >
                      <input
                        required
                        value={nbGuest}
                        onChange={(e) => setNbGuest(e.target.value)}
                        placeholder="Guest full name"
                        className="glass-input rounded-xl px-3 py-2 text-[13px] outline-none"
                      />
                      <input
                        value={nbEmail}
                        onChange={(e) => setNbEmail(e.target.value)}
                        placeholder="Email address"
                        className="glass-input rounded-xl px-3 py-2 text-[13px] outline-none"
                      />
                      <input
                        value={nbPhone}
                        onChange={(e) => setNbPhone(e.target.value)}
                        placeholder="Phone number"
                        className="glass-input rounded-xl px-3 py-2 text-[13px] outline-none"
                      />
                      <select
                        value={nbType}
                        onChange={(e) => setNbType(e.target.value as BookingType)}
                        className="glass-input rounded-xl px-3 py-2 text-[13px] outline-none"
                      >
                        <option value="room">Room Stay</option>
                        <option value="dining">Grill &amp; Restaurant Table</option>
                      </select>
                      <input
                        value={nbItem}
                        onChange={(e) => setNbItem(e.target.value)}
                        placeholder="Room name or Table"
                        className="glass-input rounded-xl px-3 py-2 text-[13px] outline-none"
                      />
                      <input
                        type="date"
                        value={nbCheckIn}
                        onChange={(e) => setNbCheckIn(e.target.value)}
                        className="glass-input rounded-xl px-3 py-2 text-[13px] outline-none"
                      />
                      <input
                        type="text"
                        value={nbCheckOut}
                        onChange={(e) => setNbCheckOut(e.target.value)}
                        placeholder="Check-out / Time"
                        className="glass-input rounded-xl px-3 py-2 text-[13px] outline-none"
                      />
                      <div className="flex gap-2">
                        <input
                          type="number"
                          min={1}
                          value={nbGuests}
                          onChange={(e) => setNbGuests(Number(e.target.value))}
                          className="glass-input w-20 rounded-xl px-3 py-2 text-[13px] outline-none"
                          placeholder="Pax"
                        />
                        <input
                          type="number"
                          min={0}
                          value={nbTotal}
                          onChange={(e) => setNbTotal(Number(e.target.value))}
                          className="glass-input flex-1 rounded-xl px-3 py-2 text-[13px] outline-none"
                          placeholder="$ Total"
                        />
                      </div>
                      <div className="flex justify-end gap-2 sm:col-span-2 lg:col-span-4">
                        <button
                          type="button"
                          onClick={() => setNewBookingOpen(false)}
                          className="rounded-full px-4 py-1.5 text-[12.5px] font-medium text-[#4b4046] hover:bg-white/60"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="rounded-full bg-[#1d1a1c] px-5 py-1.5 text-[12.5px] font-semibold text-white"
                        >
                          Save Booking
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="glass-panel overflow-x-auto rounded-[22px] p-5">
                    <table className="w-full min-w-[780px] text-left text-[13px]">
                      <thead>
                        <tr className="border-b border-[#1d1a1c]/10 text-[11.5px] uppercase tracking-wide text-[#6d6067]">
                          <th className="pb-3">Ref</th>
                          <th className="pb-3">Type</th>
                          <th className="pb-3">Guest</th>
                          <th className="pb-3">Suite / Table</th>
                          <th className="pb-3">Schedule</th>
                          <th className="pb-3">Guests</th>
                          <th className="pb-3">Total</th>
                          <th className="pb-3">Status</th>
                          <th className="pb-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1d1a1c]/6">
                        {filteredBookings.map((b) => (
                          <tr key={b.id} className="hover:bg-white/35">
                            <td className="py-3 font-semibold tabular-nums">{b.id}</td>
                            <td className="py-3 capitalize text-[#4b4046]">{b.type}</td>
                            <td className="py-3">
                              <div className="font-semibold text-[#1d1a1c]">{b.guestName}</div>
                              <div className="text-[11.5px] text-[#6d6067]">{b.phone}</div>
                            </td>
                            <td className="py-3 text-[#4b4046]">{b.itemName}</td>
                            <td className="py-3 text-[12px] tabular-nums text-[#4b4046]">
                              {b.checkIn} → {b.checkOut}
                            </td>
                            <td className="py-3 tabular-nums">{b.guests}</td>
                            <td className="py-3 font-semibold tabular-nums">{fmt(b.totalAmount)}</td>
                            <td className="py-3">
                              <select
                                value={b.status}
                                onChange={(e) => {
                                  updateBookingStatus(b.id, e.target.value as BookingStatus);
                                  notify(`Updated ${b.id} status.`);
                                }}
                                className={`rounded-full border px-2.5 py-1 text-[11.5px] font-semibold outline-none ${STATUS_BADGES[b.status]}`}
                              >
                                <option value="Pending">Pending</option>
                                <option value="Confirmed">Confirmed</option>
                                <option value="Checked In">Checked In</option>
                                <option value="Completed">Completed</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </td>
                            <td className="py-3 text-right">
                              <button
                                type="button"
                                aria-label={`Delete booking ${b.id}`}
                                onClick={() => {
                                  deleteBooking(b.id);
                                  notify(`Removed ${b.id}.`);
                                }}
                                className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                              >
                                <Trash2 size={15} />
                              </button>
                            </td>
                          </tr>
                        ))}
                        {filteredBookings.length === 0 && (
                          <tr>
                            <td colSpan={9} className="py-8 text-center text-[#6d6067]">
                              No matching bookings found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ── GUESTS & INBOX ── */}
              {activeTab === 'guests' && (
                <div className="space-y-5">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setGuestsView('directory')}
                      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-semibold ${
                        guestsView === 'directory'
                          ? 'bg-[#1d1a1c] text-white'
                          : 'bg-white/70 text-[#4b4046]'
                      }`}
                    >
                      <Users size={14} />
                      <span>Guest Monitor ({monitoredGuests.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setGuestsView('inquiries')}
                      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-semibold ${
                        guestsView === 'inquiries'
                          ? 'bg-[#1d1a1c] text-white'
                          : 'bg-white/70 text-[#4b4046]'
                      }`}
                    >
                      <Inbox size={14} />
                      <span>Contact Inbox ({data.inquiries.length})</span>
                    </button>
                  </div>

                  {guestsView === 'directory' ? (
                    <div className="glass-panel overflow-x-auto rounded-[22px] p-5">
                      <table className="w-full min-w-[660px] text-left text-[13px]">
                        <thead>
                          <tr className="border-b border-[#1d1a1c]/10 text-[11.5px] uppercase tracking-wide text-[#6d6067]">
                            <th className="pb-3">Guest Name</th>
                            <th className="pb-3">Contact</th>
                            <th className="pb-3">Bookings</th>
                            <th className="pb-3">Inquiries</th>
                            <th className="pb-3">Total Spend</th>
                            <th className="pb-3">Latest Activity</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1d1a1c]/6">
                          {monitoredGuests.map((g) => (
                            <tr key={g.key}>
                              <td className="py-3 font-semibold text-[#1d1a1c]">{g.name}</td>
                              <td className="py-3 text-[#4b4046]">
                                <div>{g.email}</div>
                                <div className="text-[11.5px] text-[#6d6067]">{g.phone}</div>
                              </td>
                              <td className="py-3 tabular-nums">{g.stays}</td>
                              <td className="py-3 tabular-nums">{g.inquiries}</td>
                              <td className="py-3 font-semibold tabular-nums">
                                {fmt(g.totalSpent)}
                              </td>
                              <td className="py-3 text-[12px] text-[#4b4046] tabular-nums">
                                {g.lastDate} · {g.latestStatus}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {data.inquiries.map((q) => (
                        <div key={q.id} className="glass-panel rounded-[20px] p-5">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-[#1d1a1c]">{q.name}</span>
                                <span className="text-[12px] text-[#6d6067]">
                                  · {q.topic}
                                </span>
                              </div>
                              <div className="text-[12px] text-[#6d6067]">
                                {q.email} {q.phone ? `· ${q.phone}` : ''} · {q.createdAt}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <select
                                value={q.status}
                                onChange={(e) => {
                                  updateInquiryStatus(q.id, e.target.value as InquiryStatus);
                                  notify('Inquiry status updated.');
                                }}
                                className={`rounded-full border px-2.5 py-1 text-[11.5px] font-semibold outline-none ${INQUIRY_BADGES[q.status]}`}
                              >
                                <option value="New">New</option>
                                <option value="Replied">Replied</option>
                                <option value="Resolved">Resolved</option>
                              </select>
                              <button
                                type="button"
                                aria-label="Delete inquiry"
                                onClick={() => deleteInquiry(q.id)}
                                className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </div>
                          <p className="mt-3 text-[13.5px] leading-relaxed text-[#4b4046]">
                            {q.message}
                          </p>
                        </div>
                      ))}
                      {data.inquiries.length === 0 && (
                        <div className="glass-panel rounded-[20px] p-8 text-center text-[#6d6067]">
                          No contact inquiries yet.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* ── ROOMS & IMAGES ── */}
              {activeTab === 'rooms' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-[13.5px] text-[#4b4046]">
                      Add, edit, toggle availability, or replace any room photo directly (URL or upload).
                    </p>
                    <button
                      type="button"
                      onClick={() => setAddingRoom((v) => !v)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#f39419] px-4 py-2 text-[13px] font-semibold text-white hover:brightness-105"
                    >
                      <Plus size={15} />
                      <span>Add New Room</span>
                    </button>
                  </div>

                  {addingRoom && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!nrName.trim()) return;
                        addRoom({
                          name: nrName.trim(),
                          area: `${nrWing.trim() || 'Main Wing'}, Del's Hotel`,
                          district: nrWing.trim() || 'Main Wing',
                          category: nrCategory.trim() || 'Deluxe Rooms',
                          price: Number(nrPrice) || 85,
                          rating: '4,9',
                          reviews: 1,
                          description:
                            nrDesc.trim() ||
                            "Refined suite at Del's Hotel with modern comforts and daily breakfast.",
                          available: true,
                          photo: nrPhoto,
                        });
                        setNrName('');
                        setNrDesc('');
                        setAddingRoom(false);
                        notify('New room published live.');
                      }}
                      className="glass-panel-strong space-y-4 rounded-[22px] p-5"
                    >
                      <h3 className="font-gilda text-[20px]">Create New Room Listing</h3>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                        <input
                          required
                          value={nrName}
                          onChange={(e) => setNrName(e.target.value)}
                          placeholder="Room name (e.g. Room 302)"
                          className="glass-input rounded-xl px-3 py-2 text-[13px] outline-none sm:col-span-2"
                        />
                        <input
                          value={nrWing}
                          onChange={(e) => setNrWing(e.target.value)}
                          placeholder="Wing / Floor"
                          className="glass-input rounded-xl px-3 py-2 text-[13px] outline-none"
                        />
                        <input
                          type="number"
                          min={1}
                          value={nrPrice}
                          onChange={(e) => setNrPrice(Number(e.target.value))}
                          placeholder="$ / night"
                          className="glass-input rounded-xl px-3 py-2 text-[13px] outline-none"
                        />
                      </div>
                      <input
                        value={nrCategory}
                        onChange={(e) => setNrCategory(e.target.value)}
                        placeholder="Category (e.g. Loft Suites, Deluxe Rooms)"
                        className="glass-input w-full rounded-xl px-3 py-2 text-[13px] outline-none"
                      />
                      <textarea
                        rows={2}
                        value={nrDesc}
                        onChange={(e) => setNrDesc(e.target.value)}
                        placeholder="Short room description"
                        className="glass-input w-full rounded-xl px-3 py-2 text-[13px] outline-none"
                      />
                      <ImageUploaderField
                        label="Room Photo"
                        value={nrPhoto}
                        onChange={setNrPhoto}
                        previewClass="h-24 w-20"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setAddingRoom(false)}
                          className="rounded-full px-4 py-1.5 text-[12.5px] font-medium"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="rounded-full bg-[#1d1a1c] px-5 py-1.5 text-[12.5px] font-semibold text-white"
                        >
                          Publish Room
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                    {data.rooms.map((room) => (
                      <div key={room.id} className="glass-panel space-y-4 rounded-[22px] p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <span className="rounded-full bg-[#1d1a1c] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                              #{room.id}
                            </span>
                            <label className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#4b4046]">
                              <input
                                type="checkbox"
                                checked={room.available}
                                onChange={(e) => {
                                  updateRoom(room.id, {available: e.target.checked});
                                  notify('Room availability updated.');
                                }}
                                className="accent-[#1d1a1c]"
                              />
                              <span>{room.available ? 'Visible & Bookable' : 'Hidden'}</span>
                            </label>
                          </div>
                          <button
                            type="button"
                            aria-label={`Delete ${room.name}`}
                            onClick={() => {
                              deleteRoom(room.id);
                              notify('Room deleted.');
                            }}
                            className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>

                        <ImageUploaderField
                          label="Room Photo"
                          value={room.photo}
                          onChange={(nextUrl) => {
                            updateRoom(room.id, {photo: nextUrl});
                            notify('Room image updated.');
                          }}
                          previewClass="h-24 w-20"
                        />

                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                          <input
                            value={room.name}
                            onChange={(e) => updateRoom(room.id, {name: e.target.value})}
                            placeholder="Room name"
                            className="glass-input rounded-xl px-3 py-2 text-[13px] font-semibold outline-none sm:col-span-2"
                          />
                          <input
                            type="number"
                            min={1}
                            value={room.price}
                            onChange={(e) =>
                              updateRoom(room.id, {price: Number(e.target.value) || 0})
                            }
                            placeholder="$ Price"
                            className="glass-input rounded-xl px-3 py-2 text-[13px] font-semibold tabular-nums outline-none"
                          />
                          <input
                            value={room.district}
                            onChange={(e) =>
                              updateRoom(room.id, {
                                district: e.target.value,
                                area: `${e.target.value}, Del's Hotel`,
                              })
                            }
                            placeholder="Wing"
                            className="glass-input rounded-xl px-3 py-2 text-[12.5px] outline-none"
                          />
                          <input
                            value={room.category}
                            onChange={(e) => updateRoom(room.id, {category: e.target.value})}
                            placeholder="Category"
                            className="glass-input rounded-xl px-3 py-2 text-[12.5px] outline-none"
                          />
                          <input
                            value={room.rating}
                            onChange={(e) => updateRoom(room.id, {rating: e.target.value})}
                            placeholder="Rating"
                            className="glass-input rounded-xl px-3 py-2 text-[12.5px] outline-none"
                          />
                        </div>

                        <textarea
                          rows={2}
                          value={room.description}
                          onChange={(e) =>
                            updateRoom(room.id, {description: e.target.value})
                          }
                          placeholder="Room description"
                          className="glass-input w-full rounded-xl px-3 py-2 text-[12.5px] outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ── HERO & DINING ── */}
              {activeTab === 'hero-dining' && (
                <div className="space-y-8">
                  {/* Featured Promotion Showcase Editor */}
                  <section className="glass-panel space-y-5 rounded-[22px] p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="font-gilda text-[22px] text-[#1d1a1c]">
                          Featured Showcase &amp; Promotions ({data.featured.items.length})
                        </h2>
                        <p className="text-[12.5px] text-[#4b4046]">
                          Replace photos, tags, titles, and captions for the Pool Pavilion, Bar,
                          Forum, and Banquet Hall showcase.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          addFeaturedItem({
                            tag: 'Highlight',
                            title: "New Del's Hotel Feature",
                            caption: 'Describe this space, setup, or event package.',
                            photo: '/assets/aistudio/premium-room-turquoise_428cb31d.jpg',
                          });
                          notify('Featured card added.');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#f39419] px-4 py-1.5 text-[12.5px] font-semibold text-white"
                      >
                        <Plus size={14} />
                        <span>Add Feature</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                      <input
                        value={data.featured.heading}
                        onChange={(e) => updateFeatured({heading: e.target.value})}
                        placeholder="Section heading"
                        className="glass-input rounded-xl px-3.5 py-2.5 text-[13.5px] font-semibold outline-none"
                      />
                      <textarea
                        rows={2}
                        value={data.featured.description}
                        onChange={(e) => updateFeatured({description: e.target.value})}
                        placeholder="Section description"
                        className="glass-input rounded-xl px-3.5 py-2.5 text-[13px] outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                      {data.featured.items.map((item) => (
                        <div key={item.id} className="space-y-3 rounded-2xl bg-white/55 p-4">
                          <div className="flex items-center justify-between gap-2">
                            <input
                              value={item.tag}
                              onChange={(e) =>
                                updateFeaturedItem(item.id, {tag: e.target.value})
                              }
                              className="glass-input w-36 rounded-lg px-2.5 py-1 text-[11.5px] font-semibold outline-none"
                              placeholder="Tag"
                            />
                            <button
                              type="button"
                              aria-label="Delete showcase card"
                              onClick={() => deleteFeaturedItem(item.id)}
                              className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                          <ImageUploaderField
                            label="Showcase Photo"
                            value={item.photo}
                            onChange={(photo) => {
                              updateFeaturedItem(item.id, {photo});
                              notify('Showcase photo updated.');
                            }}
                            previewClass="h-20 w-24"
                          />
                          <input
                            value={item.title}
                            onChange={(e) =>
                              updateFeaturedItem(item.id, {title: e.target.value})
                            }
                            placeholder="Feature title"
                            className="glass-input w-full rounded-lg px-3 py-1.5 text-[13px] font-semibold outline-none"
                          />
                          <textarea
                            rows={2}
                            value={item.caption}
                            onChange={(e) =>
                              updateFeaturedItem(item.id, {caption: e.target.value})
                            }
                            placeholder="Caption"
                            className="glass-input w-full rounded-lg px-3 py-1.5 text-[12.5px] outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Hero slides */}
                  <section className="space-y-4">
                    <h2 className="font-gilda text-[22px] text-[#1d1a1c]">
                      Hero Carousel Slides
                    </h2>
                    <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
                      {data.heroSlides.map((slide, idx) => (
                        <div key={slide.id} className="glass-panel space-y-3 rounded-[22px] p-5">
                          <div className="text-[12px] font-semibold text-[#b87b16]">
                            Slide {idx + 1}
                          </div>
                          <ImageUploaderField
                            label="Background Photo"
                            value={slide.photo}
                            onChange={(url) => {
                              updateHeroSlide(slide.id, {photo: url, thumb: url});
                              notify(`Hero slide ${idx + 1} updated.`);
                            }}
                            previewClass="h-16 w-24"
                          />
                          <input
                            value={slide.titleLines.join(' / ')}
                            onChange={(e) =>
                              updateHeroSlide(slide.id, {
                                titleLines: e.target.value
                                  .split('/')
                                  .map((line) => line.trim())
                                  .filter(Boolean),
                              })
                            }
                            placeholder="Title (use / for new line)"
                            className="glass-input w-full rounded-xl px-3 py-2 text-[13px] outline-none"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              value={slide.captionTitle}
                              onChange={(e) =>
                                updateHeroSlide(slide.id, {captionTitle: e.target.value})
                              }
                              placeholder="Caption title"
                              className="glass-input rounded-xl px-3 py-2 text-[12.5px] outline-none"
                            />
                            <input
                              value={slide.captionLocation}
                              onChange={(e) =>
                                updateHeroSlide(slide.id, {captionLocation: e.target.value})
                              }
                              placeholder="Caption subtitle"
                              className="glass-input rounded-xl px-3 py-2 text-[12.5px] outline-none"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Dining section */}
                  <section className="glass-panel space-y-5 rounded-[22px] p-6">
                    <div className="flex items-center gap-2">
                      <UtensilsCrossed size={18} className="text-[#b87b16]" />
                      <h2 className="font-gilda text-[22px] text-[#1d1a1c]">
                        Grill &amp; Restaurant Content &amp; Photos
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        value={data.dining.title}
                        onChange={(e) => updateDining({title: e.target.value})}
                        placeholder="Restaurant heading"
                        className="glass-input rounded-xl px-3.5 py-2.5 text-[13.5px] font-semibold outline-none"
                      />
                      <input
                        value={data.dining.hours}
                        onChange={(e) => updateDining({hours: e.target.value})}
                        placeholder="Dining hours"
                        className="glass-input rounded-xl px-3.5 py-2.5 text-[13.5px] outline-none"
                      />
                    </div>
                    <textarea
                      rows={3}
                      value={data.dining.description}
                      onChange={(e) => updateDining({description: e.target.value})}
                      className="glass-input w-full rounded-xl px-3.5 py-2.5 text-[13.5px] outline-none"
                    />

                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                      <ImageUploaderField
                        label="Main Feature Photo"
                        value={data.dining.photos.main}
                        onChange={(url) =>
                          updateDining({photos: {...data.dining.photos, main: url}})
                        }
                      />
                      <ImageUploaderField
                        label="Lounge Photo"
                        value={data.dining.photos.lounge}
                        onChange={(url) =>
                          updateDining({photos: {...data.dining.photos, lounge: url}})
                        }
                      />
                      <ImageUploaderField
                        label="Terrace Photo"
                        value={data.dining.photos.terrace}
                        onChange={(url) =>
                          updateDining({photos: {...data.dining.photos, terrace: url}})
                        }
                      />
                    </div>

                    <div className="border-t border-[#1d1a1c]/10 pt-5">
                      <h3 className="mb-3 text-[14px] font-semibold text-[#1d1a1c]">
                        Signature Menu Items
                      </h3>
                      <div className="space-y-2.5">
                        {data.dining.menu.map((m) => (
                          <div
                            key={m.id}
                            className="grid grid-cols-1 items-center gap-2 rounded-xl bg-white/55 p-3 sm:grid-cols-[1.2fr_1.6fr_0.5fr_auto]"
                          >
                            <input
                              value={m.name}
                              onChange={(e) =>
                                updateDining({
                                  menu: data.dining.menu.map((item) =>
                                    item.id === m.id ? {...item, name: e.target.value} : item
                                  ),
                                })
                              }
                              className="glass-input rounded-lg px-2.5 py-1.5 text-[13px] font-medium outline-none"
                            />
                            <input
                              value={m.desc}
                              onChange={(e) =>
                                updateDining({
                                  menu: data.dining.menu.map((item) =>
                                    item.id === m.id ? {...item, desc: e.target.value} : item
                                  ),
                                })
                              }
                              className="glass-input rounded-lg px-2.5 py-1.5 text-[12.5px] outline-none"
                            />
                            <input
                              value={m.price}
                              onChange={(e) =>
                                updateDining({
                                  menu: data.dining.menu.map((item) =>
                                    item.id === m.id ? {...item, price: e.target.value} : item
                                  ),
                                })
                              }
                              className="glass-input rounded-lg px-2.5 py-1.5 text-[13px] font-semibold outline-none"
                            />
                            <button
                              type="button"
                              aria-label="Remove dish"
                              onClick={() =>
                                updateDining({
                                  menu: data.dining.menu.filter((item) => item.id !== m.id),
                                })
                              }
                              className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        ))}
                      </div>

                      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-[1.2fr_1.6fr_0.5fr_auto]">
                        <input
                          value={nmName}
                          onChange={(e) => setNmName(e.target.value)}
                          placeholder="New dish name"
                          className="glass-input rounded-lg px-3 py-2 text-[13px] outline-none"
                        />
                        <input
                          value={nmDesc}
                          onChange={(e) => setNmDesc(e.target.value)}
                          placeholder="Description"
                          className="glass-input rounded-lg px-3 py-2 text-[13px] outline-none"
                        />
                        <input
                          value={nmPrice}
                          onChange={(e) => setNmPrice(e.target.value)}
                          placeholder="$24"
                          className="glass-input rounded-lg px-3 py-2 text-[13px] outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!nmName.trim()) return;
                            updateDining({
                              menu: [
                                ...data.dining.menu,
                                {
                                  id: `m-${Date.now()}`,
                                  name: nmName.trim(),
                                  desc: nmDesc.trim(),
                                  price: nmPrice.trim() || '$20',
                                },
                              ],
                            });
                            setNmName('');
                            setNmDesc('');
                            notify('Menu item added.');
                          }}
                          className="rounded-lg bg-[#1d1a1c] px-4 py-2 text-[12.5px] font-semibold text-white"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </section>
                </div>
              )}

              {/* ── CLIENTELE, REVIEWS & FAQS ── */}
              {activeTab === 'content' && (
                <div className="space-y-8">
                  {/* Clientele manager */}
                  <section className="glass-panel space-y-5 rounded-[22px] p-6">
                    <h2 className="font-gilda text-[22px] text-[#1d1a1c]">
                      Clientele &amp; Partner Logos ({data.clientele.length})
                    </h2>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {data.clientele.map((c) => (
                        <div
                          key={c.id}
                          className="flex flex-col gap-3 rounded-2xl bg-white/55 p-4"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex flex-1 gap-2">
                              <input
                                value={c.acronym}
                                onChange={(e) =>
                                  updateClientele(c.id, {acronym: e.target.value})
                                }
                                className="glass-input w-24 rounded-lg px-2.5 py-1.5 text-[12.5px] font-semibold outline-none"
                              />
                              <input
                                value={c.name}
                                onChange={(e) => updateClientele(c.id, {name: e.target.value})}
                                className="glass-input flex-1 rounded-lg px-2.5 py-1.5 text-[12.5px] outline-none"
                              />
                            </div>
                            <button
                              type="button"
                              aria-label={`Remove ${c.acronym}`}
                              onClick={() => {
                                deleteClientele(c.id);
                                notify('Clientele removed.');
                              }}
                              className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                          <ImageUploaderField
                            label="Logo Image"
                            value={c.logo}
                            onChange={(logo) => {
                              updateClientele(c.id, {logo});
                              notify('Clientele logo updated.');
                            }}
                            previewClass="h-14 w-16"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-[#1d1a1c]/10 pt-4 space-y-3">
                      <h3 className="text-[13.5px] font-semibold">Add New Partner Logo</h3>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <input
                          value={ncAcronym}
                          onChange={(e) => setNcAcronym(e.target.value)}
                          placeholder="Short name (e.g. LGU)"
                          className="glass-input rounded-xl px-3 py-2 text-[13px] outline-none"
                        />
                        <input
                          value={ncName}
                          onChange={(e) => setNcName(e.target.value)}
                          placeholder="Full organization name"
                          className="glass-input rounded-xl px-3 py-2 text-[13px] outline-none sm:col-span-2"
                        />
                      </div>
                      <ImageUploaderField
                        label="Partner Logo"
                        value={ncLogo}
                        onChange={setNcLogo}
                        previewClass="h-14 w-16"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!ncAcronym.trim() || !ncName.trim()) return;
                          addClientele({
                            acronym: ncAcronym.trim(),
                            name: ncName.trim(),
                            logo: ncLogo,
                          });
                          setNcAcronym('');
                          setNcName('');
                          notify('Partner logo added.');
                        }}
                        className="rounded-full bg-[#1d1a1c] px-5 py-2 text-[12.5px] font-semibold text-white"
                      >
                        + Add Clientele
                      </button>
                    </div>
                  </section>

                  {/* Reviews manager */}
                  <section className="glass-panel space-y-4 rounded-[22px] p-6">
                    <h2 className="font-gilda text-[22px] text-[#1d1a1c]">
                      Guest Reviews ({data.reviews.length})
                    </h2>
                    <div className="space-y-2.5">
                      {data.reviews.map((rev) => (
                        <div
                          key={rev.id}
                          className="flex items-start justify-between gap-3 rounded-xl bg-white/55 p-4"
                        >
                          <div className="min-w-0">
                            <div className="font-semibold text-[#1d1a1c]">
                              {rev.name}{' '}
                              <span className="text-[12px] font-normal text-[#6d6067]">
                                · {rev.stay} ({rev.rating}★)
                              </span>
                            </div>
                            <p className="mt-1 text-[13px] text-[#4b4046]">{rev.quote}</p>
                          </div>
                          <button
                            type="button"
                            aria-label="Delete review"
                            onClick={() => deleteReview(rev.id)}
                            className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 border-t border-[#1d1a1c]/10 pt-4 sm:grid-cols-2">
                      <input
                        value={nrReviewName}
                        onChange={(e) => setNrReviewName(e.target.value)}
                        placeholder="Reviewer name"
                        className="glass-input rounded-xl px-3 py-2 text-[13px] outline-none"
                      />
                      <select
                        value={nrReviewStay}
                        onChange={(e) => setNrReviewStay(e.target.value)}
                        className="glass-input rounded-xl px-3 py-2 text-[13px] outline-none"
                      >
                        {data.rooms.map((r) => (
                          <option key={r.id}>{r.name}</option>
                        ))}
                      </select>
                      <textarea
                        rows={2}
                        value={nrReviewQuote}
                        onChange={(e) => setNrReviewQuote(e.target.value)}
                        placeholder="Positive review text..."
                        className="glass-input rounded-xl px-3 py-2 text-[13px] outline-none sm:col-span-2"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!nrReviewName.trim() || !nrReviewQuote.trim()) return;
                          addReview({
                            name: nrReviewName.trim(),
                            stay: nrReviewStay,
                            date: 'December 2026',
                            rating: 5,
                            quote: nrReviewQuote.trim(),
                            avatar: data.reviews[0]?.avatar || '',
                          });
                          setNrReviewName('');
                          setNrReviewQuote('');
                          notify('Review published.');
                        }}
                        className="w-fit rounded-full bg-[#1d1a1c] px-5 py-2 text-[12.5px] font-semibold text-white"
                      >
                        + Add Review
                      </button>
                    </div>
                  </section>

                  {/* FAQs manager */}
                  <section className="glass-panel space-y-4 rounded-[22px] p-6">
                    <div className="flex items-center gap-2">
                      <HelpCircle size={18} className="text-[#b87b16]" />
                      <h2 className="font-gilda text-[22px] text-[#1d1a1c]">
                        Frequently Asked Questions
                      </h2>
                    </div>
                    <div className="space-y-3">
                      {data.faqs.map((faq) => (
                        <div key={faq.id} className="space-y-2 rounded-xl bg-white/55 p-4">
                          <div className="flex gap-2">
                            <input
                              value={faq.q}
                              onChange={(e) => updateFaq(faq.id, {q: e.target.value})}
                              className="glass-input flex-1 rounded-lg px-3 py-1.5 text-[13px] font-semibold outline-none"
                            />
                            <button
                              type="button"
                              aria-label="Delete FAQ"
                              onClick={() => deleteFaq(faq.id)}
                              className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                          <textarea
                            rows={2}
                            value={faq.a}
                            onChange={(e) => updateFaq(faq.id, {a: e.target.value})}
                            className="glass-input w-full rounded-lg px-3 py-1.5 text-[12.5px] outline-none"
                          />
                        </div>
                      ))}
                    </div>
                    <div className="space-y-2 border-t border-[#1d1a1c]/10 pt-4">
                      <input
                        value={nfQ}
                        onChange={(e) => setNfQ(e.target.value)}
                        placeholder="New FAQ question"
                        className="glass-input w-full rounded-xl px-3 py-2 text-[13px] outline-none"
                      />
                      <textarea
                        rows={2}
                        value={nfA}
                        onChange={(e) => setNfA(e.target.value)}
                        placeholder="FAQ answer"
                        className="glass-input w-full rounded-xl px-3 py-2 text-[13px] outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!nfQ.trim() || !nfA.trim()) return;
                          addFaq({q: nfQ.trim(), a: nfA.trim()});
                          setNfQ('');
                          setNfA('');
                          notify('FAQ added.');
                        }}
                        className="rounded-full bg-[#1d1a1c] px-5 py-2 text-[12.5px] font-semibold text-white"
                      >
                        + Add FAQ
                      </button>
                    </div>
                  </section>
                </div>
              )}

              {/* ── INTERFACE & SETTINGS ── */}
              {activeTab === 'interface' && (
                <div className="space-y-6">
                  {/* Currency & Gradient Theme Picker */}
                  <section className="glass-panel rounded-[22px] p-6">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <Palette size={18} className="text-[#b87b16]" />
                        <h2 className="font-gilda text-[22px] text-[#1d1a1c]">
                          Currency &amp; Abstract Gradient Atmosphere
                        </h2>
                      </div>
                      <div className="flex items-center gap-1.5 rounded-full bg-white/75 p-1">
                        {(['PHP', 'USD', 'EUR'] as CurrencyCode[]).map((code) => (
                          <button
                            key={code}
                            type="button"
                            onClick={() => {
                              updateSettings({currency: code});
                              notify(`Default currency set to ${CURRENCY_META[code].label}.`);
                            }}
                            className={`rounded-full px-3.5 py-1 text-[12px] font-semibold transition-colors ${
                              data.settings.currency === code
                                ? 'bg-[#1d1a1c] text-white'
                                : 'text-[#4b4046] hover:bg-white'
                            }`}
                          >
                            {CURRENCY_META[code].label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      {(Object.keys(GRADIENT_THEMES) as GradientThemeId[]).map((id) => {
                        const theme = GRADIENT_THEMES[id];
                        const active = data.settings.gradientTheme === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => {
                              updateSettings({gradientTheme: id});
                              notify(`Switched background to ${theme.label}.`);
                            }}
                            className={`overflow-hidden rounded-2xl border-2 text-left transition-all ${
                              active ? 'border-[#1d1a1c] shadow-lg' : 'border-white/70'
                            }`}
                          >
                            <div
                              className="h-20 w-full"
                              style={{background: theme.swatch}}
                            />
                            <div className="flex items-center justify-between bg-white/80 px-3.5 py-2.5 text-[13px] font-semibold">
                              <span>{theme.label}</span>
                              {active && <Check size={14} />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  {/* Section visibility toggles */}
                  <section className="glass-panel rounded-[22px] p-6">
                    <h2 className="font-gilda mb-4 text-[22px] text-[#1d1a1c]">
                      Website Sections Control
                    </h2>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {SECTION_LABELS.map((sec) => {
                        const enabled = data.settings.sectionVisibility[sec.key];
                        return (
                          <button
                            key={sec.key}
                            type="button"
                            onClick={() => {
                              updateSectionVisibility(sec.key, !enabled);
                              notify(`${sec.label} ${enabled ? 'hidden' : 'shown'}.`);
                            }}
                            className={`flex items-center justify-between rounded-xl border px-4 py-3 text-[13px] font-medium transition-all ${
                              enabled
                                ? 'border-emerald-200 bg-white/80 text-[#1d1a1c]'
                                : 'border-[#1d1a1c]/10 bg-white/35 text-[#6d6067]'
                            }`}
                          >
                            <span>{sec.label}</span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                enabled
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {enabled ? 'Visible' : 'Hidden'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  {/* Branding & Contact */}
                  <section className="glass-panel space-y-4 rounded-[22px] p-6">
                    <h2 className="font-gilda text-[22px] text-[#1d1a1c]">
                      Branding, Contact Info &amp; Headings
                    </h2>
                    <ImageUploaderField
                      label="Official Site Logo"
                      value={data.settings.logoUrl}
                      onChange={(logoUrl) => {
                        updateSettings({logoUrl});
                        notify('Site logo updated.');
                      }}
                      previewClass="h-16 w-20"
                    />
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[12px] font-semibold text-[#4b4046]">
                          Brand Name
                        </label>
                        <input
                          value={data.settings.brandName}
                          onChange={(e) => updateSettings({brandName: e.target.value})}
                          className="glass-input w-full rounded-xl px-3.5 py-2 text-[13.5px] outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[12px] font-semibold text-[#4b4046]">
                          Tagline
                        </label>
                        <input
                          value={data.settings.tagline}
                          onChange={(e) => updateSettings({tagline: e.target.value})}
                          className="glass-input w-full rounded-xl px-3.5 py-2 text-[13.5px] outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[12px] font-semibold text-[#4b4046]">
                          Address
                        </label>
                        <input
                          value={data.settings.address}
                          onChange={(e) => updateSettings({address: e.target.value})}
                          className="glass-input w-full rounded-xl px-3.5 py-2 text-[13.5px] outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[12px] font-semibold text-[#4b4046]">
                          Primary Phone
                        </label>
                        <input
                          value={data.settings.phones[0] || ''}
                          onChange={(e) =>
                            updateSettings({
                              phones: [e.target.value, data.settings.phones[1] || ''],
                            })
                          }
                          className="glass-input w-full rounded-xl px-3.5 py-2 text-[13.5px] outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[12px] font-semibold text-[#4b4046]">
                          Secondary Phone
                        </label>
                        <input
                          value={data.settings.phones[1] || ''}
                          onChange={(e) =>
                            updateSettings({
                              phones: [data.settings.phones[0] || '', e.target.value],
                            })
                          }
                          className="glass-input w-full rounded-xl px-3.5 py-2 text-[13.5px] outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[12px] font-semibold text-[#4b4046]">
                          Rooms Section Heading
                        </label>
                        <input
                          value={data.settings.staysHeading}
                          onChange={(e) => updateSettings({staysHeading: e.target.value})}
                          className="glass-input w-full rounded-xl px-3.5 py-2 text-[13.5px] outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[12px] font-semibold text-[#4b4046]">
                          Reviews Section Heading
                        </label>
                        <input
                          value={data.settings.reviewsHeading}
                          onChange={(e) => updateSettings({reviewsHeading: e.target.value})}
                          className="glass-input w-full rounded-xl px-3.5 py-2 text-[13.5px] outline-none"
                        />
                      </div>
                    </div>
                  </section>

                  {/* Passcode & Reset */}
                  <section className="glass-panel grid grid-cols-1 gap-6 rounded-[22px] p-6 md:grid-cols-2">
                    <div className="space-y-3">
                      <h3 className="font-gilda text-[20px] text-[#1d1a1c]">
                        Update Admin Passcode
                      </h3>
                      <p className="text-[12.5px] text-[#4b4046]">
                        Passcodes are stored as salted SHA-256 digests. Change your default
                        passcode before sharing publicly.
                      </p>
                      <div className="flex gap-2">
                        <input
                          type="password"
                          value={newPasscode}
                          onChange={(e) => setNewPasscode(e.target.value)}
                          placeholder="New passcode (min 6 chars)"
                          className="glass-input flex-1 rounded-xl px-3.5 py-2 text-[13px] outline-none"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            if (newPasscode.trim().length < 6) {
                              notify('Use at least 6 characters.');
                              return;
                            }
                            await changeAdminPasscode(newPasscode);
                            setNewPasscode('');
                            notify('Admin passcode updated.');
                          }}
                          className="rounded-xl bg-[#1d1a1c] px-4 py-2 text-[12.5px] font-semibold text-white"
                        >
                          Update
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h3 className="font-gilda text-[20px] text-[#1d1a1c]">
                        Reset Website Defaults
                      </h3>
                      <p className="text-[12.5px] text-[#4b4046]">
                        Restore original room photos, content, gradient theme, and sample
                        bookings.
                      </p>
                      {!confirmReset ? (
                        <button
                          type="button"
                          onClick={() => setConfirmReset(true)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 bg-rose-50 px-4 py-2 text-[12.5px] font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          <RotateCcw size={14} />
                          <span>Reset to Factory Defaults</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              await resetAllData();
                              setConfirmReset(false);
                              notify('Website reset to defaults.');
                            }}
                            className="rounded-full bg-rose-600 px-4 py-2 text-[12.5px] font-semibold text-white"
                          >
                            Confirm Reset
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmReset(false)}
                            className="rounded-full px-3 py-2 text-[12.5px] font-medium text-[#4b4046]"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  </section>
                </div>
              )}
            </main>
          </div>
        </div>
      )}
    </>
  );
}
