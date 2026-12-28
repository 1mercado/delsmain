/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Globe,
  Heart,
  MapPin,
  Menu,
  Calendar,
  Users,
  Send,
  Star,
  User,
  Wifi,
  Wine,
  Anchor,
  Award,
  Film,
  Bell,
  X,
  Check,
} from 'lucide-react';
import {HotelSections} from './components/HotelSections';
import {LiveChatWidget} from './components/LiveChatWidget';
import {AmbientBackdrop} from './components/AmbientBackdrop';
import {AdminConsole} from './components/AdminConsole';
import {
  CURRENCY_META,
  CurrencyCode,
  GRADIENT_THEMES,
  RoomItem,
  formatMoney,
  useSiteStore,
} from './store/SiteStore';

const CLOUD_IMAGE =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005635_6590354a-216c-40a2-9f84-93abe97dc7b1.png&w=2400&q=85';

const INTERIOR_THUMBS = [
  {
    src: '/assets/aistudio/premium-room-deluxe-emerald_5d092cc9.jpg',
    alt: 'Deluxe Amber Queen bedroom with crystal chandelier and marble wall',
  },
  {
    src: '/assets/aistudio/premium-room-deluxe-tan_51d7d42c.jpg',
    alt: 'Premier Taupe Deluxe bedroom with modern ring LED chandelier',
  },
  {
    src: '/assets/aistudio/premium-room-turquoise_428cb31d.jpg',
    alt: 'Premier Turquoise Deluxe bedroom with blue-gold marble accent wall',
  },
];

const AVATARS = [
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005635_2bc44540-0fec-4b94-9f47-722c00c851dd.png&w=120&q=85',
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005635_fee8e948-a5dc-4e86-9ecc-dc8dbce6b660.png&w=120&q=85',
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005635_ce259660-2765-42ee-a5b0-3afee70b11aa.png&w=120&q=85',
];

const AMENITIES = [
  { label: 'Wi-Fi', icon: Wifi },
  { label: 'Personal Bar', icon: Wine },
  { label: 'Private Pier', icon: Anchor },
  { label: 'Superhost', icon: Award },
  { label: 'Own Cinema', icon: Film },
  { label: 'Room Service', icon: Bell },
];

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function formatShortDate(d: Date | null): string {
  if (!d) return 'Add date';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatDetailDate(d: Date | null, fallback: string): string {
  if (!d) return fallback;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function sameDay(a: Date | null, b: Date | null): boolean {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isBeforeDay(a: Date, b: Date): boolean {
  const da = new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime();
  const db = new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime();
  return da < db;
}

function isBetweenDay(d: Date, start: Date | null, end: Date | null): boolean {
  if (!start || !end) return false;
  const td = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const ts = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime();
  const te = new Date(end.getFullYear(), end.getMonth(), end.getDate()).getTime();
  return td > ts && td < te;
}

function toHighResUrl(url: string): string {
  return url.replace('&w=700&', '&w=1400&');
}

const CLICKABLE_SELECTOR =
  'a, button, [role="button"], .stay-card, .rail-thumb-btn, .search-field-btn, input, select';

function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const isRec = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).has('rec');
  }, []);

  useEffect(() => {
    const el = cursorRef.current;
    if (!el) return;

    const hasFine =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(pointer: fine)').matches;
    if (!hasFine) return;

    let visible = false;

    const onMove = (e: PointerEvent) => {
      el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      if (!visible) {
        visible = true;
        el.classList.add('is-visible');
      }
      const target = e.target as HTMLElement | null;
      const clickable = target ? target.closest(CLICKABLE_SELECTOR) : null;
      if (clickable) {
        el.classList.add('is-hover');
      } else {
        el.classList.remove('is-hover');
      }
    };

    const onDown = () => {
      el.classList.add('is-pressed');
    };

    const onUp = () => {
      el.classList.remove('is-pressed');
    };

    const onLeave = () => {
      visible = false;
      el.classList.remove('is-visible');
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={`krung-cursor ${isRec ? 'is-rec' : ''}`}
    />
  );
}

interface StayCardProps {
  property: RoomItem;
  currency: CurrencyCode;
  isLiked: boolean;
  onToggleLike: (id: number) => void;
  onOpen: (property: RoomItem, rect: DOMRect) => void;
  colIndex: number;
  visible: boolean;
  immediate?: boolean;
}

function StayCard({
  property,
  currency,
  isLiked,
  onToggleLike,
  onOpen,
  colIndex,
  visible,
  immediate = false,
}: StayCardProps) {
  const imgBoxRef = useRef<HTMLDivElement | null>(null);
  const [popping, setPopping] = useState(false);

  const handleHeart = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPopping(false);
    requestAnimationFrame(() => setPopping(true));
    onToggleLike(property.id);
  };

  const handleClick = () => {
    if (!imgBoxRef.current) return;
    onOpen(property, imgBoxRef.current.getBoundingClientRect());
  };

  const shown = immediate || visible;

  return (
    <article
      ref={imgBoxRef}
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
      className="stay-card group relative overflow-hidden rounded-[18px] border border-white/45 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d1a1c]"
      style={{
        aspectRatio: '4 / 5',
        boxShadow: '0 16px 40px rgba(88,42,58,.18)',
        opacity: shown ? 1 : 0,
        transform: shown ? undefined : 'translateY(40px)',
        transitionDelay: shown && !immediate ? `${(colIndex % 3) * 90}ms` : '0ms',
        background: 'linear-gradient(155deg, #d7b2a1 0%, #8f6b6c 100%)',
      }}
    >
      <img
        src={property.photo}
        alt={`${property.name} in ${property.area}`}
        referrerPolicy="no-referrer"
        loading="lazy"
        className="stay-card-img absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Bottom darkening gradient scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(25,18,20,0.06) 0%, rgba(25,18,20,0) 42%, rgba(22,16,18,0.52) 74%, rgba(16,12,14,0.84) 100%)',
        }}
      />

      {/* Top-left price pill */}
      <div
        className="absolute top-3 left-3 z-10 rounded-[6px] px-2.5 py-1 text-[11.5px] font-semibold tracking-tight text-[#1d1a1c] tabular-nums"
        style={{
          background: 'rgba(255,255,255,0.82)',
          backdropFilter: 'blur(6px)',
          WebkitBackdropFilter: 'blur(6px)',
        }}
      >
        {formatMoney(property.price, currency)}
        <span className="font-normal text-[#1d1a1c]/60">/night</span>
      </div>

      {/* Top-right heart button */}
      <button
        type="button"
        aria-label={isLiked ? `Remove ${property.name} from favorites` : `Save ${property.name}`}
        onClick={handleHeart}
        className="absolute top-3 right-3 z-10 flex h-[30px] w-[30px] items-center justify-center rounded-full bg-white text-[#1d1a1c] shadow-[0_4px_12px_rgba(0,0,0,0.16)] transition-transform duration-200 hover:scale-105"
      >
        <Heart
          size={15}
          strokeWidth={1.9}
          className={popping ? 'heart-pop' : ''}
          style={{
            color: isLiked ? '#ff4d5e' : '#1d1a1c',
            fill: isLiked ? '#ff4d5e' : 'transparent',
          }}
        />
      </button>

      {/* Bottom-left metadata */}
      <div className="pointer-events-none absolute right-3 bottom-3.5 left-3.5 z-10 text-white">
        <h3 className="truncate text-[15.5px] font-semibold leading-tight tracking-[-0.01em] text-white">
          {property.name}
        </h3>
        <div className="mt-1 flex items-center gap-1 text-[11.5px] font-normal text-white/85">
          <MapPin size={11} strokeWidth={1.9} className="shrink-0 opacity-90" />
          <span className="truncate">{property.area}</span>
        </div>
        <div className="mt-1.5 flex items-center gap-1">
          <div className="flex items-center gap-[2px]" aria-label={`Rated ${property.rating} out of 5`}>
            {[0, 1, 2, 3, 4].map((s) => (
              <Star
                key={s}
                size={11}
                strokeWidth={0}
                fill="#f7c325"
                color="#f7c325"
              />
            ))}
          </div>
          <span className="ml-0.5 text-[11.5px] font-medium text-white/90 tabular-nums">
            {property.rating}
          </span>
        </div>
      </div>
    </article>
  );
}

export default function App() {
  const {data, updateSettings, addBooking, addInquiry} = useSiteStore();
  const {settings, heroSlides} = data;
  const vis = settings.sectionVisibility;
  const currency = settings.currency;
  const activeRooms = useMemo(
    () => data.rooms.filter((r) => r.available),
    [data.rooms]
  );
  const railThumbs = useMemo(
    () =>
      [...heroSlides]
        .reverse()
        .map((s) => ({slideId: s.id, alt: s.captionTitle, src: s.thumb})),
    [heroSlides]
  );

  // Viewport measurements for rail geometry
  const [viewport, setViewport] = useState({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  });

  useEffect(() => {
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Intro state
  const [introTitlesReady, setIntroTitlesReady] = useState(false);
  const [introThumbsReady, setIntroThumbsReady] = useState(false);
  const [introRingsReady, setIntroRingsReady] = useState(false);
  const [introSearchReady, setIntroSearchReady] = useState(false);
  const [captionVisible, setCaptionVisible] = useState(false);
  const [connectorShown, setConnectorShown] = useState(false);

  // Slide state
  const [activeSlide, setActiveSlide] = useState(0);
  const [captionSlide, setCaptionSlide] = useState(0);
  const activeSlideRef = useRef(0);
  const outgoingSlideRef = useRef<number | null>(null);
  const isWipingRef = useRef(false);
  const wipeRafRef = useRef<number | null>(null);
  const captionTimerRef = useRef<number | null>(null);
  const autoTimerRef = useRef<number | null>(null);

  // Direct DOM refs for 60fps wipe, Ken Burns, parallax, and scroll choreography
  const slideWrapperRefs = useRef<(HTMLDivElement | null)[]>([]);
  const slidePhotoRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mistBandRef = useRef<HTMLDivElement | null>(null);
  const heroStackRef = useRef<HTMLDivElement | null>(null);
  const bottomCloudBankRef = useRef<HTMLDivElement | null>(null);
  const topCloudLayerRef = useRef<HTMLDivElement | null>(null);
  const railParallaxRef = useRef<HTMLDivElement | null>(null);

  // Ken Burns & pointer parallax tracking
  const kbStartRef = useRef<number>(performance.now());
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const pointerCurrentRef = useRef({ x: 0, y: 0 });

  // Nav & popovers state
  const [navSolid, setNavSolid] = useState(false);
  const [visitorsMenuOpen, setVisitorsMenuOpen] = useState(false);
  const [visitorRole, setVisitorRole] = useState<'Visitors' | 'Hosts'>('Visitors');
  const [globeMenuOpen, setGlobeMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactSent, setContactSent] = useState(false);
  const [contactEmail, setContactEmail] = useState('');
  const [contactMsg, setContactMsg] = useState('');

  // Search bar state
  const searchShellRef = useRef<HTMLDivElement | null>(null);
  const [activeField, setActiveField] = useState<
    'dest' | 'checkin' | 'checkout' | 'guests' | null
  >('checkin');
  const [hoveredField, setHoveredField] = useState<string | null>(null);
  const [openPopover, setOpenPopover] = useState<'dest' | 'calendar' | 'guests' | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<string>("All Del's");
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuota = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);
  const [checkIn, setCheckIn] = useState<Date | null>(null);
  const [checkOut, setCheckOut] = useState<Date | null>(null);
  const [calYear, setCalYear] = useState(2026);
  const [calMonth, setCalMonth] = useState(11); // December 2026
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);

  // Stays grid state
  const staysRef = useRef<HTMLElement | null>(null);
  const [staysVisible, setStaysVisible] = useState(false);
  const [likedIds, setLikedIds] = useState<Record<number, boolean>>({});
  const [showAllStays, setShowAllStays] = useState(true);

  // Detail page & shared-element flight state
  const [detailProperty, setDetailProperty] = useState<RoomItem | null>(null);
  const [detailMounted, setDetailMounted] = useState(false);
  const [detailShown, setDetailShown] = useState(false);
  const [detailBlocksShown, setDetailBlocksShown] = useState(false);
  const [flightDone, setFlightDone] = useState(false);
  const [flightStyle, setFlightStyle] = useState<React.CSSProperties | null>(null);
  const [flightPhoto, setFlightPhoto] = useState<string | null>(null);
  const [activeGalleryImg, setActiveGalleryImg] = useState<string | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [bookedIds, setBookedIds] = useState<Record<number, string>>({});
  const [detailGuests, setDetailGuests] = useState(2);
  const [guestNameInput, setGuestNameInput] = useState('');
  const [guestPhoneInput, setGuestPhoneInput] = useState('');
  const [guestEmailInput, setGuestEmailInput] = useState('');
  const [rateOpen, setRateOpen] = useState(false);
  const [userRating, setUserRating] = useState(5);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);

  const detailMainImgRef = useRef<HTMLDivElement | null>(null);
  const detailOverlayRef = useRef<HTMLDivElement | null>(null);

  // Preload all hero slides and cloud image for crisp wipes
  useEffect(() => {
    heroSlides.forEach((s) => {
      const img = new Image();
      img.src = s.photo;
    });
    const cloud = new Image();
    cloud.src = CLOUD_IMAGE;
  }, [heroSlides]);

  // Intro sequence timings
  useEffect(() => {
    const t1 = window.setTimeout(() => setIntroTitlesReady(true), 250);
    const t2 = window.setTimeout(() => setIntroThumbsReady(true), 350);
    const t3 = window.setTimeout(() => setIntroRingsReady(true), 420);
    const t4 = window.setTimeout(() => setIntroSearchReady(true), 280);
    const t5 = window.setTimeout(() => {
      setConnectorShown(true);
      setCaptionVisible(true);
    }, 900);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(t5);
    };
  }, []);

  // Scroll choreography & nav solid trigger
  useEffect(() => {
    let rafId = 0;

    const applyScroll = () => {
      const sy = window.scrollY || window.pageYOffset || 0;
      const vh = window.innerHeight || 900;

      setNavSolid(sy > vh * 0.3 || detailMounted);

      if (heroStackRef.current) {
        heroStackRef.current.style.transform = `translate3d(0, ${sy * 0.42}px, 0)`;
      }
      if (bottomCloudBankRef.current) {
        const s = 1 + (0.35 * sy) / vh;
        bottomCloudBankRef.current.style.transform = `translate3d(0, ${-sy * 0.38}px, 0) scale(${s})`;
      }
      if (topCloudLayerRef.current) {
        const op = clamp(sy / (0.45 * vh), 0, 1);
        topCloudLayerRef.current.style.opacity = String(op);
        topCloudLayerRef.current.style.transform = `translate3d(0, ${-sy * 0.14}px, 0) scaleY(-1)`;
      }
      if (railParallaxRef.current) {
        const op = clamp(1 - sy / (0.5 * vh), 0, 1);
        railParallaxRef.current.style.transform = `translate3d(0, ${sy * 0.2}px, 0)`;
        railParallaxRef.current.style.opacity = String(op);
      }
    };

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(applyScroll);
    };

    applyScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [detailMounted]);

  // Trigger initial slide visibility
  useEffect(() => {
    heroSlides.forEach((_, idx) => {
      const wrap = slideWrapperRefs.current[idx];
      if (!wrap) return;
      if (idx === 0) {
        wrap.style.visibility = 'visible';
        wrap.style.zIndex = '2';
        wrap.style.webkitMaskImage = 'none';
        wrap.style.maskImage = 'none';
      } else {
        wrap.style.visibility = 'hidden';
        wrap.style.zIndex = '1';
      }
    });
  }, [heroSlides.length]);

  // Ken Burns + subtle pointer parallax loop
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const vw = window.innerWidth || 1440;
      const vh = window.innerHeight || 900;
      pointerTargetRef.current = {
        x: ((e.clientX / vw) * 2 - 1) * -0.6,
        y: ((e.clientY / vh) * 2 - 1) * -0.5,
      };
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;
    const tick = (now: number) => {
      pointerCurrentRef.current.x +=
        (pointerTargetRef.current.x - pointerCurrentRef.current.x) * 0.06;
      pointerCurrentRef.current.y +=
        (pointerTargetRef.current.y - pointerCurrentRef.current.y) * 0.06;

      if (!isWipingRef.current) {
        const elapsed = Math.min(12, Math.max(0, (now - kbStartRef.current) / 1000));
        const scale = 1.04 + elapsed * 0.0035;
        const activePhoto = slidePhotoRefs.current[activeSlideRef.current];
        if (activePhoto) {
          activePhoto.style.transform = `translate3d(${pointerCurrentRef.current.x}%, ${pointerCurrentRef.current.y}%, 0) scale(${scale})`;
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  // Soft misty right-to-left wipe transition
  const triggerSlideTransition = useCallback((targetIdx: number) => {
    if (targetIdx === activeSlideRef.current || isWipingRef.current) return;

    const fromIdx = activeSlideRef.current;
    outgoingSlideRef.current = fromIdx;
    activeSlideRef.current = targetIdx;
    isWipingRef.current = true;

    // Immediately re-layout rail & hide connector/caption
    setActiveSlide(targetIdx);
    setConnectorShown(false);
    setCaptionVisible(false);

    if (captionTimerRef.current) window.clearTimeout(captionTimerRef.current);
    captionTimerRef.current = window.setTimeout(() => {
      setCaptionSlide(targetIdx);
      setConnectorShown(true);
      setCaptionVisible(true);
    }, 650);

    const incomingWrap = slideWrapperRefs.current[targetIdx];
    const outgoingWrap = slideWrapperRefs.current[fromIdx];
    const incomingPhoto = slidePhotoRefs.current[targetIdx];
    const outgoingPhoto = slidePhotoRefs.current[fromIdx];
    const mist = mistBandRef.current;

    // Hide unrelated slide
    heroSlides.forEach((_, idx) => {
      const w = slideWrapperRefs.current[idx];
      if (!w) return;
      if (idx === targetIdx) {
        w.style.visibility = 'visible';
        w.style.zIndex = '3';
      } else if (idx === fromIdx) {
        w.style.visibility = 'visible';
        w.style.zIndex = '2';
        w.style.webkitMaskImage = 'none';
        w.style.maskImage = 'none';
      } else {
        w.style.visibility = 'hidden';
        w.style.zIndex = '1';
      }
    });

    const duration = 1250;
    const startTime = performance.now();

    const step = (now: number) => {
      const rawT = clamp((now - startTime) / duration, 0, 1);
      const p = easeInOutCubic(rawT);

      const transStop = p * 135;
      const opaqueStop = p * 135 - 35;
      const midStop = (transStop + opaqueStop) / 2;

      if (incomingWrap) {
        const mask = `linear-gradient(to left, #000 ${opaqueStop}%, rgba(0,0,0,0.6) ${midStop}%, transparent ${transStop}%)`;
        incomingWrap.style.webkitMaskImage = mask;
        incomingWrap.style.maskImage = mask;
      }

      if (incomingPhoto) {
        const sc = 1.12 - 0.08 * p;
        const tx = 2 * (1 - p);
        incomingPhoto.style.transform = `translate3d(${tx}%, 0, 0) scale(${sc})`;
      }

      if (outgoingPhoto) {
        const sc = 1.04 + 0.05 * p;
        const tx = -2 * p;
        outgoingPhoto.style.transform = `translate3d(${tx}%, 0, 0) scale(${sc})`;
      }

      if (mist) {
        const opacity = Math.sin(Math.PI * rawT) * 0.95;
        const leftPct = 100 - midStop - 17;
        mist.style.opacity = String(opacity);
        mist.style.left = `${leftPct}%`;
      }

      if (rawT < 1) {
        wipeRafRef.current = requestAnimationFrame(step);
      } else {
        if (incomingWrap) {
          incomingWrap.style.zIndex = '2';
          incomingWrap.style.webkitMaskImage = 'none';
          incomingWrap.style.maskImage = 'none';
        }
        if (outgoingWrap) {
          outgoingWrap.style.visibility = 'hidden';
          outgoingWrap.style.zIndex = '1';
        }
        if (mist) {
          mist.style.opacity = '0';
        }
        kbStartRef.current = performance.now();
        isWipingRef.current = false;
        outgoingSlideRef.current = null;
      }
    };

    if (wipeRafRef.current) cancelAnimationFrame(wipeRafRef.current);
    wipeRafRef.current = requestAnimationFrame(step);
  }, [heroSlides]);

  // Auto advance slides every 5.2s (paused when detail page is open)
  const resetAutoTimer = useCallback(() => {
    if (autoTimerRef.current) window.clearInterval(autoTimerRef.current);
    if (detailMounted || heroSlides.length < 2) return;
    autoTimerRef.current = window.setInterval(() => {
      const next = (activeSlideRef.current + 1) % heroSlides.length;
      triggerSlideTransition(next);
    }, 5200);
  }, [detailMounted, heroSlides.length, triggerSlideTransition]);

  useEffect(() => {
    resetAutoTimer();
    return () => {
      if (autoTimerRef.current) window.clearInterval(autoTimerRef.current);
    };
  }, [resetAutoTimer]);

  const handleThumbClick = (slideId: number) => {
    triggerSlideTransition(slideId);
    resetAutoTimer();
  };

  // Cleanup rafs on unmount
  useEffect(() => {
    return () => {
      if (wipeRafRef.current) cancelAnimationFrame(wipeRafRef.current);
      if (captionTimerRef.current) window.clearTimeout(captionTimerRef.current);
    };
  }, []);

  // IntersectionObserver for stays cards stagger entrance
  useEffect(() => {
    const el = staysRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setStaysVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Close popovers on click outside
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchShellRef.current && !searchShellRef.current.contains(target)) {
        setOpenPopover(null);
      }
      if (!(target as HTMLElement)?.closest?.('[data-nav-menu]')) {
        setVisitorsMenuOpen(false);
        setGlobeMenuOpen(false);
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const closeDetailPage = useCallback(() => {
    setDetailShown(false);
    setDetailBlocksShown(false);
    setLightboxOpen(false);
    window.setTimeout(() => {
      setDetailMounted(false);
      setDetailProperty(null);
      setFlightStyle(null);
      setFlightPhoto(null);
      setFlightDone(false);
      const sy = window.scrollY || 0;
      setNavSolid(sy > (window.innerHeight || 900) * 0.3);
    }, 520);
  }, []);

  // Escape key closes detail or modals
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxOpen) {
          setLightboxOpen(false);
        } else if (contactOpen) {
          setContactOpen(false);
        } else if (detailMounted) {
          closeDetailPage();
        }
        setOpenPopover(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, contactOpen, detailMounted, closeDetailPage]);

  // Body scroll lock when detail page is open
  useEffect(() => {
    if (detailMounted) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [detailMounted]);

  // Open property detail with shared-element photo flight
  const openDetail = useCallback(
    (property: RoomItem, sourceRect: DOMRect) => {
      const isAlreadyOpen = detailMounted;
      setDetailProperty(property);
      setActiveGalleryImg(null);
      setRateOpen(false);
      setRatingSubmitted(false);
      setDetailGuests(Math.max(1, adults + children));
      setFlightDone(false);
      setDetailBlocksShown(false);
      setFlightPhoto(property.photo);

      // Start floating clone right over clicked card
      setFlightStyle({
        position: 'fixed',
        top: sourceRect.top,
        left: sourceRect.left,
        width: sourceRect.width,
        height: sourceRect.height,
        borderRadius: 12,
        zIndex: 120,
        objectFit: 'cover',
        pointerEvents: 'none',
        boxShadow: '0 24px 60px rgba(45,25,20,0.28)',
      });

      setDetailMounted(true);
      setNavSolid(true);

      if (detailOverlayRef.current) {
        detailOverlayRef.current.scrollTop = 0;
      }

      requestAnimationFrame(() => {
        setDetailShown(true);
        requestAnimationFrame(() => {
          const destEl = detailMainImgRef.current;
          if (!destEl) {
            setFlightDone(true);
            setFlightStyle(null);
            setDetailBlocksShown(true);
            return;
          }
          const destRect = destEl.getBoundingClientRect();

          // Kick off staggered block reveals at 250ms
          window.setTimeout(() => setDetailBlocksShown(true), isAlreadyOpen ? 120 : 250);

          const startTime = performance.now();
          const duration = 900;

          const animateFlight = (now: number) => {
            const rawT = clamp((now - startTime) / duration, 0, 1);
            const p = easeInOutCubic(rawT);

            const curTop = sourceRect.top + (destRect.top - sourceRect.top) * p;
            const curLeft = sourceRect.left + (destRect.left - sourceRect.left) * p;
            const curW = sourceRect.width + (destRect.width - sourceRect.width) * p;
            const curH = sourceRect.height + (destRect.height - sourceRect.height) * p;
            const curR = 12 - 2 * p;

            setFlightStyle({
              position: 'fixed',
              top: curTop,
              left: curLeft,
              width: curW,
              height: curH,
              borderRadius: curR,
              zIndex: 120,
              objectFit: 'cover',
              pointerEvents: 'none',
              boxShadow: `0 ${24 - 14 * p}px ${60 - 30 * p}px rgba(45,25,20,${0.28 - 0.16 * p})`,
            });

            if (rawT < 1) {
              requestAnimationFrame(animateFlight);
            } else {
              setFlightDone(true);
              setFlightStyle(null);
              setFlightPhoto(null);
            }
          };
          requestAnimationFrame(animateFlight);
        });
      });
    },
    [adults, children, detailMounted]
  );

  const handleGoHome = () => {
    if (detailMounted) {
      closeDetailPage();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToStays = () => {
    if (detailMounted) {
      closeDetailPage();
      window.setTimeout(() => {
        staysRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 540);
      return;
    }
    staysRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const toggleLike = (id: number) => {
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Calendar grid days (Monday first)
  const calendarDays = useMemo(() => {
    const first = new Date(calYear, calMonth, 1);
    const startWeekday = (first.getDay() + 6) % 7; // Mon = 0 .. Sun = 6
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const cells: (Date | null)[] = [];
    for (let i = 0; i < startWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(new Date(calYear, calMonth, d));
    }
    return cells;
  }, [calYear, calMonth]);

  const handlePickDate = (d: Date) => {
    if (!checkIn || (checkIn && checkOut)) {
      setCheckIn(d);
      setCheckOut(null);
      setActiveField('checkout');
      return;
    }
    if (isBeforeDay(d, checkIn)) return;
    setCheckOut(d);
    setActiveField('guests');
    setOpenPopover('guests');
  };

  const totalGuests = adults + children;
  const guestsLabel =
    totalGuests === 0 ? 'Add guests' : `${totalGuests} guest${totalGuests === 1 ? '' : 's'}`;

  const districts = useMemo(
    () => ["All Del's", ...Array.from(new Set(activeRooms.map((p) => p.district)))],
    [activeRooms]
  );

  const visibleProperties = useMemo(() => {
    if (showAllStays || selectedDistrict === "All Del's") return activeRooms;
    return activeRooms.filter((p) => p.district === selectedDistrict);
  }, [showAllStays, selectedDistrict, activeRooms]);

  const similarProperties = useMemo(() => {
    if (!detailProperty) return activeRooms.slice(0, 3);
    return activeRooms.filter((p) => p.id !== detailProperty.id).slice(0, 4);
  }, [detailProperty, activeRooms]);

  const detailThumbs = useMemo(() => {
    if (!detailProperty) return INTERIOR_THUMBS;
    const others = activeRooms.filter((p) => p.id !== detailProperty.id);
    return others.slice(0, 3).map((p) => ({
      src: p.photo,
      alt: `${p.name} at ${settings.brandName}`,
    }));
  }, [detailProperty, activeRooms, settings.brandName]);

  // Rail exact numerical geometry for smooth animated reflow
  const railGeo = useMemo(() => {
    const vw = viewport.w;
    const hh = Math.max(680, viewport.h);
    const isMobile = vw <= 640;

    const activeSize = clamp(vw * 0.113, isMobile ? 76 : 96, 190);
    const inactiveSize = clamp(vw * 0.054, isMobile ? 42 : 46, 92);
    const gap = Math.max(8, vw * 0.009);
    const centerX = vw * (isMobile ? 0.84 : 0.855);
    const startY = 74 + hh * 0.085;

    let cursorY = startY;
    const items = railThumbs.map((t) => {
      const isActive = t.slideId === activeSlide;
      const size = isActive ? activeSize : inactiveSize;
      const top = cursorY;
      const left = centerX - size / 2;
      cursorY += size + gap;
      return { ...t, isActive, size, top, left, centerY: top + size / 2 };
    });

    const activeItem = items.find((i) => i.isActive) || items[items.length - 1];
    const innerRadius = activeSize / 2 + vw * 0.05;
    const outerRadius = activeSize / 2 + vw * 0.108;
    const connectorLen = Math.max(40, vw * 0.047);
    const connectorRightEdge = centerX - activeSize / 2 - vw * 0.008;
    const captionRightEdge =
      connectorRightEdge - connectorLen - Math.max(16, vw * 0.012);
    const captionBarH = Math.max(84, vw * 0.065);

    return {
      items,
      centerX,
      activeCenterY: activeItem ? activeItem.centerY : startY,
      innerRadius,
      outerRadius,
      connectorLen,
      connectorLeft: connectorRightEdge - connectorLen,
      captionRight: Math.max(16, vw - captionRightEdge),
      captionBarH,
    };
  }, [viewport, activeSlide, railThumbs]);

  const currentCaption = heroSlides[captionSlide] || heroSlides[0];

  const detailCheckInText = formatDetailDate(checkIn, 'Dec 22, 2026');
  const detailCheckOutText = formatDetailDate(checkOut, 'Dec 27, 2026');
  const stayNights = useMemo(() => {
    if (!checkIn || !checkOut) return 1;
    const diff = Math.round(
      (new Date(checkOut.getFullYear(), checkOut.getMonth(), checkOut.getDate()).getTime() -
        new Date(checkIn.getFullYear(), checkIn.getMonth(), checkIn.getDate()).getTime()) /
        86400000
    );
    return Math.max(1, diff);
  }, [checkIn, checkOut]);

  const bookingRef = detailProperty ? bookedIds[detailProperty.id] || '' : '';
  const isBooked = Boolean(bookingRef);
  const isDetailLiked = detailProperty ? Boolean(likedIds[detailProperty.id]) : false;

  const isFieldRaised = (field: 'dest' | 'checkin' | 'checkout' | 'guests') => {
    if (openPopover === 'calendar' && (field === 'checkin' || field === 'checkout')) {
      return activeField === field;
    }
    return hoveredField === field || activeField === field;
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-clip">
      <AmbientBackdrop />
      <CustomCursor />

      {gmpQuotaExceeded && (
        <div className="sticky top-0 z-[200] border-b border-amber-200 bg-amber-50/95 px-4 py-2.5 text-center text-xs text-amber-900 shadow-sm backdrop-blur-md md:text-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-amber-950 underline hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* ───────── FIXED NAVIGATION BAR ───────── */}
      <header
        className="fixed top-0 right-0 left-0 z-[150] flex h-[74px] items-center justify-between transition-all duration-500"
        style={{
          paddingLeft: 'clamp(20px, 9.5vw, 170px)',
          paddingRight: 'clamp(20px, 9.5vw, 170px)',
          background: navSolid ? 'rgba(255,248,244,0.58)' : 'transparent',
          backdropFilter: navSolid ? 'blur(24px) saturate(160%)' : 'none',
          WebkitBackdropFilter: navSolid ? 'blur(24px) saturate(160%)' : 'none',
          color: navSolid ? '#1d1a1c' : 'rgba(255,255,255,0.92)',
          borderBottom: navSolid
            ? '1px solid rgba(255,255,255,0.55)'
            : '1px solid rgba(255,255,255,0.28)',
          boxShadow: navSolid ? '0 8px 32px rgba(90,42,58,0.08)' : 'none',
        }}
      >
        {/* Left side */}
        <div className="flex items-center shrink-0" data-nav-menu>
          <button
            type="button"
            onClick={handleGoHome}
            aria-label={`${settings.brandName} Home`}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 transition-opacity hover:opacity-85"
          >
            <img
              src={settings.logoUrl}
              alt={`${settings.brandName} ${settings.tagline} logo`}
              className="h-[46px] w-auto object-contain drop-shadow-[0_2px_6px_rgba(30,18,12,0.35)]"
            />
          </button>

          <div
            aria-hidden="true"
            className="mx-[24px] hidden h-[42px] w-[1px] sm:block"
            style={{
              backgroundColor: navSolid ? 'rgba(29,26,28,0.25)' : 'rgba(255,255,255,0.45)',
            }}
          />

          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => {
                setVisitorsMenuOpen((v) => !v);
                setGlobeMenuOpen(false);
                setUserMenuOpen(false);
              }}
              className="flex items-center gap-1 text-[12.5px] font-medium whitespace-nowrap transition-opacity hover:opacity-80"
            >
              <span>{visitorRole}</span>
              <ChevronDown size={12} strokeWidth={2} />
            </button>

            {visitorsMenuOpen && (
              <div className="popover-drop absolute top-full left-0 mt-3 w-40 rounded-xl bg-white p-1.5 text-[#1d1a1c] shadow-[0_18px_40px_rgba(60,30,30,0.18)]">
                {(['Visitors', 'Hosts'] as const).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => {
                      setVisitorRole(role);
                      setVisitorsMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] transition-colors ${
                      visitorRole === role
                        ? 'bg-[#f7d9c6]/50 font-semibold text-[#1d1a1c]'
                        : 'hover:bg-[#fdf0e7]'
                    }`}
                  >
                    <span>{role}</span>
                    {visitorRole === role && <Check size={13} />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Center links (hidden <= 1000px) */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-[32px] text-[14.5px] font-medium lg:flex"
        >
          <button
            type="button"
            onClick={scrollToStays}
            className="nav-link-wipe whitespace-nowrap shrink-0"
          >
            Suites
          </button>
          <button
            type="button"
            onClick={() => {
              if (detailMounted) closeDetailPage();
              window.setTimeout(() => {
                document.getElementById('featured')?.scrollIntoView({ behavior: 'smooth' });
              }, detailMounted ? 540 : 0);
            }}
            className="nav-link-wipe whitespace-nowrap shrink-0"
          >
            Showcase
          </button>
          <button
            type="button"
            onClick={() => {
              if (detailMounted) closeDetailPage();
              window.setTimeout(() => {
                document.getElementById('dining')?.scrollIntoView({ behavior: 'smooth' });
              }, detailMounted ? 540 : 0);
            }}
            className="nav-link-wipe whitespace-nowrap shrink-0"
          >
            Dining
          </button>
          <button
            type="button"
            onClick={() => {
              if (detailMounted) closeDetailPage();
              window.setTimeout(() => {
                document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' });
              }, detailMounted ? 540 : 0);
            }}
            className="nav-link-wipe whitespace-nowrap shrink-0"
          >
            Reviews
          </button>
          <button
            type="button"
            onClick={() => {
              if (detailMounted) closeDetailPage();
              window.setTimeout(() => {
                document.getElementById('clienteles')?.scrollIntoView({ behavior: 'smooth' });
              }, detailMounted ? 540 : 0);
            }}
            className="nav-link-wipe whitespace-nowrap shrink-0"
          >
            Clientele
          </button>
          <button
            type="button"
            onClick={() => {
              if (detailMounted) closeDetailPage();
              window.setTimeout(() => {
                document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
              }, detailMounted ? 540 : 0);
            }}
            className="nav-link-wipe whitespace-nowrap shrink-0"
          >
            Contact
          </button>
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-4 shrink-0" data-nav-menu>
          <button
            type="button"
            onClick={scrollToStays}
            className="hidden text-[14px] font-medium whitespace-nowrap shrink-0 transition-opacity hover:opacity-80 lg:block"
          >
            Book a Stay
          </button>

          <div className="relative">
            <button
              type="button"
              aria-label="Language and currency"
              onClick={() => {
                setGlobeMenuOpen((v) => !v);
                setVisitorsMenuOpen(false);
                setUserMenuOpen(false);
              }}
              className="flex h-8 items-center gap-1.5 rounded-full px-1.5 text-[12px] font-semibold transition-opacity hover:opacity-75"
            >
              <Globe size={17} strokeWidth={1.6} />
              <span className="hidden sm:inline">{CURRENCY_META[currency].symbol}</span>
            </button>

            {globeMenuOpen && (
              <div className="popover-drop absolute top-full right-0 mt-3 w-44 rounded-xl bg-white p-1.5 text-[#1d1a1c] shadow-[0_18px_40px_rgba(60,30,30,0.18)]">
                {(['PHP', 'USD', 'EUR'] as CurrencyCode[]).map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => {
                      updateSettings({currency: cur});
                      setGlobeMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] transition-colors ${
                      currency === cur
                        ? 'bg-[#f7d9c6]/50 font-semibold'
                        : 'hover:bg-[#fdf0e7]'
                    }`}
                  >
                    <span>{CURRENCY_META[cur].label}</span>
                    {currency === cur && <Check size={13} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              aria-label="Account menu"
              onClick={() => {
                setUserMenuOpen((v) => !v);
                setGlobeMenuOpen(false);
                setVisitorsMenuOpen(false);
              }}
              className="flex items-center gap-2 rounded-[9px] px-2 py-1 transition-opacity hover:opacity-85"
              style={{
                border: navSolid
                  ? '1.5px solid rgba(29,26,28,0.45)'
                  : '1.5px solid rgba(255,255,255,0.75)',
              }}
            >
              <Menu size={15} strokeWidth={1.8} />
              <span
                className="flex h-[22px] w-[22px] items-center justify-center rounded-full"
                style={{
                  backgroundColor: navSolid ? '#1d1a1c' : 'rgba(255,255,255,0.92)',
                  color: navSolid ? '#f7d9c6' : '#3a3034',
                }}
              >
                <User size={13} strokeWidth={2} />
              </span>
            </button>

            {userMenuOpen && (
              <div className="popover-drop absolute top-full right-0 mt-3 w-48 rounded-xl bg-white p-1.5 text-[#1d1a1c] shadow-[0_18px_40px_rgba(60,30,30,0.18)]">
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    scrollToStays();
                  }}
                  className="block w-full rounded-lg px-3 py-2 text-left text-[13px] font-medium hover:bg-[#fdf0e7]"
                >
                  Saved stays ({Object.values(likedIds).filter(Boolean).length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    scrollToStays();
                  }}
                  className="block w-full rounded-lg px-3 py-2 text-left text-[13px] hover:bg-[#fdf0e7]"
                >
                  Explore Del&apos;s
                </button>
                <div className="my-1 h-px bg-[#1d1a1c]/10" />
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    setContactOpen(true);
                    setContactSent(false);
                  }}
                  className="block w-full rounded-lg px-3 py-2 text-left text-[13px] hover:bg-[#fdf0e7]"
                >
                  Help &amp; Contact
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ───────── MAIN HERO ───────── */}
      <main>
        {vis.hero && (
        <section
          aria-label={`${settings.brandName} showcase`}
          className="relative z-[15] h-screen min-h-[680px] w-full bg-transparent"
        >
          {/* Inner clip layer with soft bottom mask so the hero dissolves directly into the live abstract gradient */}
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{
              WebkitMaskImage:
                'linear-gradient(180deg, #000 0%, #000 60%, rgba(0,0,0,0.48) 84%, transparent 100%)',
              maskImage:
                'linear-gradient(180deg, #000 0%, #000 60%, rgba(0,0,0,0.48) 84%, transparent 100%)',
            }}
          >
          {/* Slide stack (scroll lags +0.42 * scrollY) */}
          <div
            ref={heroStackRef}
            className="absolute inset-0 will-change-transform"
          >
            {heroSlides.map((slide, idx) => (
              <div
                key={slide.id}
                ref={(el) => {
                  slideWrapperRefs.current[idx] = el;
                }}
                className="absolute inset-0 overflow-hidden"
                style={{
                  zIndex: idx === 0 ? 2 : 1,
                  visibility: idx === 0 ? 'visible' : 'hidden',
                }}
              >
                {/* Photo layer */}
                <div
                  ref={(el) => {
                    slidePhotoRefs.current[idx] = el;
                  }}
                  className="absolute will-change-transform"
                  style={{
                    inset: '-3%',
                    backgroundImage: `url("${slide.photo}")`,
                    backgroundSize: 'cover',
                    backgroundPosition: slide.photoPosition,
                    transform: 'scale(1.04)',
                  }}
                />

                {/* Top mauve tint behind nav */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(84,64,74,0.42) 0%, rgba(84,64,74,0.08) 26%, transparent 46%)',
                  }}
                />

                {/* Giant gradient-faded title INSIDE the slide so wipe reveals photo + title together */}
                <h1
                  className="hero-title-responsive pointer-events-none absolute z-[4] font-urbanist font-bold uppercase select-none"
                  style={{
                    fontSize: slide.titleSize,
                    left: slide.titleLeft,
                    top: slide.titleTop,
                    lineHeight: slide.titleLineHeight,
                    whiteSpace: 'nowrap',
                    letterSpacing: '-0.02em',
                  }}
                >
                  {slide.titleLines.map((line, lineIdx) => {
                    const words = line.split(' ');
                    return (
                      <span key={lineIdx} className="block">
                        {words.map((word, wIdx) => {
                          const order = lineIdx * 3 + wIdx;
                          return (
                            <span
                              key={wIdx}
                              className="inline-block overflow-hidden align-top"
                              style={{
                                marginRight: wIdx < words.length - 1 ? '0.22em' : 0,
                                paddingBottom: '0.06em',
                              }}
                            >
                              <span
                                className={`hero-title-word ${
                                  introTitlesReady ? 'is-entered' : ''
                                }`}
                                style={{
                                  transitionDelay: `${order * 90}ms`,
                                }}
                              >
                                {word}
                              </span>
                            </span>
                          );
                        })}
                      </span>
                    );
                  })}
                </h1>
              </div>
            ))}

            {/* Soft blush-white misty wipe band */}
            <div
              ref={mistBandRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 z-[5] w-[34vw]"
              style={{
                opacity: 0,
                background:
                  'radial-gradient(ellipse at center, rgba(255,236,226,0.75) 0%, rgba(255,236,226,0.34) 44%, transparent 74%)',
                filter: 'blur(10px)',
                willChange: 'left, opacity',
              }}
            />
          </div>

          {/* Top drifting cloud layer (flipped vertically, fades in on scroll) */}
          <div
            ref={topCloudLayerRef}
            aria-hidden="true"
            className="cloud-mask-top pointer-events-none absolute right-[-4%] left-[-4%] z-[6] will-change-transform"
            style={{
              top: '-30%',
              height: '80%',
              opacity: 0,
              mixBlendMode: 'screen',
              transform: 'scaleY(-1)',
            }}
          >
            <div
              className="cloud-front h-full w-full"
              style={{
                backgroundImage: `url("${CLOUD_IMAGE}")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center bottom',
              }}
            />
          </div>

          {/* Bottom volumetric cloud bank */}
          <div
            ref={bottomCloudBankRef}
            aria-hidden="true"
            className="pointer-events-none absolute right-[-4%] bottom-[-6%] left-[-4%] z-[7] h-[78%] will-change-transform"
            style={{
              mixBlendMode: 'screen',
              transformOrigin: 'center bottom',
            }}
          >
            <div
              className="cloud-back cloud-mask-bottom absolute inset-0"
              style={{
                backgroundImage: `url("${CLOUD_IMAGE}")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center bottom',
              }}
            />
            <div
              className="cloud-front cloud-mask-bottom absolute inset-0"
              style={{
                backgroundImage: `url("${CLOUD_IMAGE}")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center bottom',
              }}
            />
          </div>

          {/* Subtle misty glow blending hero edge softly into the live abstract gradient canvas */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 left-0 z-[8] h-[38%]"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,232,226,0) 0%, rgba(248,214,218,0.22) 60%, rgba(245,212,222,0.46) 100%)',
            }}
          />

          {/* Right rail: concentric rings, thumbnails, connector, caption */}
          <div
            ref={railParallaxRef}
            className="pointer-events-none absolute inset-0 z-[12] will-change-transform"
          >
            {/* Concentric rings centered on active thumbnail */}
            <div
              aria-hidden="true"
              className="absolute rounded-full"
              style={{
                border: '1.6px solid rgba(255,255,255,0.5)',
                width: railGeo.innerRadius * 2,
                height: railGeo.innerRadius * 2,
                left: railGeo.centerX - railGeo.innerRadius,
                top: railGeo.activeCenterY - railGeo.innerRadius,
                opacity: introRingsReady ? 1 : 0,
                transition:
                  'top 0.9s var(--ease), left 0.9s var(--ease), width 0.9s var(--ease), height 0.9s var(--ease), opacity 0.9s var(--out)',
              }}
            />
            <div
              aria-hidden="true"
              className="absolute rounded-full"
              style={{
                border: '1.6px solid rgba(255,255,255,0.5)',
                width: railGeo.outerRadius * 2,
                height: railGeo.outerRadius * 2,
                left: railGeo.centerX - railGeo.outerRadius,
                top: railGeo.activeCenterY - railGeo.outerRadius,
                opacity: introRingsReady ? 1 : 0,
                transition:
                  'top 0.9s var(--ease), left 0.9s var(--ease), width 0.9s var(--ease), height 0.9s var(--ease), opacity 1.1s var(--out)',
              }}
            />

            {/* Connector horizontal bar (hidden <= 640px) */}
            <div
              aria-hidden="true"
              className="absolute hidden h-[3px] rounded-full bg-white sm:block"
              style={{
                width: railGeo.connectorLen,
                left: railGeo.connectorLeft,
                top: railGeo.activeCenterY - 1.5,
                transformOrigin: 'right center',
                transform: connectorShown ? 'scaleX(1)' : 'scaleX(0)',
                transition:
                  'top 0.9s var(--ease), left 0.9s var(--ease), width 0.9s var(--ease), transform 0.5s var(--out)',
              }}
            />

            {/* Caption block (hidden <= 640px) */}
            <div
              className="absolute hidden items-center gap-4 text-right text-white sm:flex"
              style={{
                right: railGeo.captionRight,
                top: railGeo.activeCenterY,
                transform: 'translateY(-50%)',
                transition: 'top 0.9s var(--ease)',
              }}
            >
              <div
                className="flex flex-col items-end"
                style={{
                  clipPath: captionVisible ? 'inset(0 0 0 0)' : 'inset(0 100% 0 0)',
                  transition: 'clip-path 0.9s var(--out)',
                }}
              >
                <h2
                  className="font-urbanist font-light text-white"
                  style={{
                    fontSize: 'clamp(26px, 2.75vw, 40px)',
                    lineHeight: 1.08,
                    textShadow: '0 4px 20px rgba(45,25,28,0.35)',
                  }}
                >
                  {currentCaption.captionTitle}
                </h2>
                <p
                  className="mt-2 max-w-[250px] text-white/88"
                  style={{
                    fontSize: 'clamp(12px, 1vw, 14.5px)',
                    lineHeight: 1.45,
                    textShadow: '0 2px 14px rgba(45,25,28,0.38)',
                  }}
                >
                  {currentCaption?.captionLocation}
                </p>
              </div>
              {/* Vertical white bar */}
              <div
                aria-hidden="true"
                className="w-[3px] shrink-0 rounded-full bg-white"
                style={{
                  height: railGeo.captionBarH,
                  transformOrigin: 'top center',
                  transform: captionVisible ? 'scaleY(1)' : 'scaleY(0)',
                  transition: 'transform 0.6s var(--out)',
                }}
              />
            </div>

            {/* Three vertical thumbnails */}
            {railGeo.items.map((item, idx) => (
              <button
                key={item.slideId}
                type="button"
                aria-label={`View slide: ${heroSlides[item.slideId]?.captionTitle || item.alt}`}
                onClick={() => handleThumbClick(item.slideId)}
                className="rail-thumb-btn pointer-events-auto absolute rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                style={{
                  top: item.top,
                  left: item.left,
                  width: item.size,
                  height: item.size,
                  transition:
                    'top 0.9s var(--ease), left 0.9s var(--ease), width 0.9s var(--ease), height 0.9s var(--ease)',
                }}
              >
                {/* Halo ring 9px outside active thumbnail */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute rounded-full transition-opacity duration-500"
                  style={{
                    inset: -9,
                    border: '1.6px solid rgba(255,255,255,0.55)',
                    opacity: item.isActive && introThumbsReady ? 1 : 0,
                  }}
                />
                <span
                  className="rail-thumb-inner block h-full w-full overflow-hidden rounded-full"
                  style={{
                    border: '3px solid rgba(255,255,255,0.92)',
                    boxShadow: '0 10px 26px rgba(60,30,30,0.28)',
                    transform: introThumbsReady ? undefined : 'scale(0)',
                    transition: introThumbsReady
                      ? 'transform 0.35s var(--out), box-shadow 0.35s var(--out)'
                      : `transform 0.7s var(--out) ${350 + idx * 140}ms`,
                  }}
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </span>
              </button>
            ))}
          </div>
          </div>
          {/* End inner clip layer */}

          {/* ───────── SEARCH BAR ───────── */}
          <div
            ref={searchShellRef}
            className="search-bar-shell absolute left-1/2 z-[20] flex h-[90px] w-[min(900px,calc(100%-40px))] items-center rounded-[28px] px-3"
            style={{
              bottom: 'calc(20vh + 2px)',
              background: 'rgba(255,252,250,0.72)',
              backdropFilter: 'blur(26px) saturate(160%)',
              WebkitBackdropFilter: 'blur(26px) saturate(160%)',
              border: '1px solid rgba(255,255,255,0.74)',
              boxShadow:
                '0 22px 64px rgba(88,42,58,0.16), inset 0 1px 0 rgba(255,255,255,0.88)',
              opacity: introSearchReady ? 1 : 0,
              transform: introSearchReady
                ? 'translate3d(-50%, 0, 0)'
                : 'translate3d(-50%, 30px, 0)',
              transition: 'opacity 1s var(--out), transform 1s var(--out)',
            }}
          >
            <div className="grid w-full grid-cols-2 items-center gap-1 sm:flex sm:flex-1 sm:gap-1">
              {/* Destination */}
              <button
                type="button"
                onMouseEnter={() => setHoveredField('dest')}
                onMouseLeave={() => setHoveredField(null)}
                onClick={() => {
                  setActiveField('dest');
                  setOpenPopover((p) => (p === 'dest' ? null : 'dest'));
                }}
                className="search-field-btn flex h-[64px] items-center gap-3 rounded-[14px] px-4 text-left transition-all duration-200 sm:h-[72px] sm:flex-[1.35]"
                style={{
                  background: isFieldRaised('dest') ? '#ffffff' : 'transparent',
                  boxShadow: isFieldRaised('dest')
                    ? '0 8px 24px rgba(120,80,70,0.14)'
                    : 'none',
                }}
              >
                <MapPin size={16} strokeWidth={1.7} className="shrink-0 text-[#5c5156]" />
                <div className="min-w-0">
                  <div className="truncate text-[17px] font-medium leading-tight text-[#1d1a1c] sm:text-[21px]">
                    {selectedDistrict === "All Del's" ? "Del's" : selectedDistrict}
                  </div>
                  <div className="truncate text-[12px] text-[#8a7f83] sm:text-[13px]">
                    {selectedDistrict === "All Del's"
                      ? 'Choose your suite wing'
                      : "Del's Hotel wing"}
                  </div>
                </div>
              </button>

              {/* Check in */}
              <button
                type="button"
                onMouseEnter={() => setHoveredField('checkin')}
                onMouseLeave={() => setHoveredField(null)}
                onClick={() => {
                  setActiveField('checkin');
                  setOpenPopover('calendar');
                }}
                className="search-field-btn flex h-[64px] items-center gap-3 rounded-[14px] px-4 text-left transition-all duration-200 sm:h-[72px] sm:flex-1"
                style={{
                  background: isFieldRaised('checkin') ? '#ffffff' : 'transparent',
                  boxShadow: isFieldRaised('checkin')
                    ? '0 8px 24px rgba(120,80,70,0.14)'
                    : 'none',
                }}
              >
                <Calendar size={16} strokeWidth={1.7} className="shrink-0 text-[#5c5156]" />
                <div className="min-w-0">
                  <div className="truncate text-[17px] font-medium leading-tight text-[#1d1a1c] sm:text-[21px]">
                    Check in
                  </div>
                  <div className="truncate text-[12px] text-[#8a7f83] tabular-nums sm:text-[13px]">
                    {formatShortDate(checkIn)}
                  </div>
                </div>
              </button>

              {/* Check out */}
              <button
                type="button"
                onMouseEnter={() => setHoveredField('checkout')}
                onMouseLeave={() => setHoveredField(null)}
                onClick={() => {
                  setActiveField('checkout');
                  setOpenPopover('calendar');
                }}
                className="search-field-btn flex h-[64px] items-center gap-3 rounded-[14px] px-4 text-left transition-all duration-200 sm:h-[72px] sm:flex-1"
                style={{
                  background: isFieldRaised('checkout') ? '#ffffff' : 'transparent',
                  boxShadow: isFieldRaised('checkout')
                    ? '0 8px 24px rgba(120,80,70,0.14)'
                    : 'none',
                }}
              >
                <Calendar size={16} strokeWidth={1.7} className="shrink-0 text-[#5c5156]" />
                <div className="min-w-0">
                  <div className="truncate text-[17px] font-medium leading-tight text-[#1d1a1c] sm:text-[21px]">
                    Check out
                  </div>
                  <div className="truncate text-[12px] text-[#8a7f83] tabular-nums sm:text-[13px]">
                    {formatShortDate(checkOut)}
                  </div>
                </div>
              </button>

              {/* Visitors */}
              <button
                type="button"
                onMouseEnter={() => setHoveredField('guests')}
                onMouseLeave={() => setHoveredField(null)}
                onClick={() => {
                  setActiveField('guests');
                  setOpenPopover((p) => (p === 'guests' ? null : 'guests'));
                }}
                className="search-field-btn flex h-[64px] items-center gap-3 rounded-[14px] px-4 text-left transition-all duration-200 sm:h-[72px] sm:flex-1"
                style={{
                  background: isFieldRaised('guests') ? '#ffffff' : 'transparent',
                  boxShadow: isFieldRaised('guests')
                    ? '0 8px 24px rgba(120,80,70,0.14)'
                    : 'none',
                }}
              >
                <Users size={16} strokeWidth={1.7} className="shrink-0 text-[#5c5156]" />
                <div className="min-w-0">
                  <div className="truncate text-[17px] font-medium leading-tight text-[#1d1a1c] sm:text-[21px]">
                    Visitors
                  </div>
                  <div className="truncate text-[12px] text-[#8a7f83] tabular-nums sm:text-[13px]">
                    {guestsLabel}
                  </div>
                </div>
              </button>

              {/* Send button (desktop right square, mobile full-width bar) */}
              <button
                type="button"
                aria-label="Search stays"
                onClick={() => {
                  setOpenPopover(null);
                  setShowAllStays(selectedDistrict === "All Del's");
                  scrollToStays();
                }}
                className="col-span-2 mt-1 flex h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-[11px] bg-[#1d1a1c] text-white transition-transform duration-200 hover:rotate-[-8deg] hover:scale-110 sm:col-span-1 sm:mt-0 sm:ml-2 sm:mr-2 sm:h-[40px] sm:w-[40px]"
              >
                <Send size={16} strokeWidth={1.8} />
                <span className="text-[14px] font-medium sm:hidden">Search Stays</span>
              </button>
            </div>

            {/* Destination popover */}
            {openPopover === 'dest' && (
              <div className="popover-drop absolute top-full left-3 z-30 mt-3 w-[260px] rounded-[18px] bg-white p-2 shadow-[0_24px_60px_rgba(80,40,35,0.2)]">
                <div className="px-3 py-1.5 text-[11.5px] font-semibold uppercase tracking-wide text-[#8a7f83]">
                  Del&apos;s Hotel Wings
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {districts.map((dist) => (
                    <button
                      key={dist}
                      type="button"
                      onClick={() => {
                        setSelectedDistrict(dist);
                        setShowAllStays(dist === "All Del's");
                        setOpenPopover(null);
                        setActiveField('checkin');
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[13.5px] transition-colors ${
                        selectedDistrict === dist
                          ? 'bg-[#f7d9c6]/60 font-semibold text-[#1d1a1c]'
                          : 'text-[#1d1a1c] hover:bg-[#fdf0e7]'
                      }`}
                    >
                      <span>{dist}</span>
                      {selectedDistrict === dist && <Check size={14} />}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Calendar range popover */}
            {openPopover === 'calendar' && (
              <div className="popover-drop absolute top-full left-1/2 z-30 mt-3 w-[290px] -translate-x-1/2 rounded-[18px] bg-white p-5 shadow-[0_24px_60px_rgba(80,40,35,0.2)]">
                <div className="mb-3 flex items-center justify-between">
                  <button
                    type="button"
                    aria-label="Previous month"
                    onClick={() => {
                      if (calMonth === 0) {
                        setCalMonth(11);
                        setCalYear((y) => y - 1);
                      } else {
                        setCalMonth((m) => m - 1);
                      }
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[#1d1a1c] transition-colors hover:bg-[#fdf0e7]"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <div className="text-[15px] font-semibold text-[#1d1a1c]">
                    {MONTH_NAMES[calMonth]} {calYear}
                  </div>
                  <button
                    type="button"
                    aria-label="Next month"
                    onClick={() => {
                      if (calMonth === 11) {
                        setCalMonth(0);
                        setCalYear((y) => y + 1);
                      } else {
                        setCalMonth((m) => m + 1);
                      }
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[#1d1a1c] transition-colors hover:bg-[#fdf0e7]"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>

                <div className="mb-1 grid grid-cols-7 text-center text-[11.5px] font-medium text-[#8a7f83]">
                  {WEEKDAYS.map((wd) => (
                    <div key={wd} className="flex h-7 items-center justify-center">
                      {wd}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-y-1">
                  {calendarDays.map((d, idx) => {
                    if (!d) return <div key={`empty-${idx}`} className="h-[34px]" />;
                    const isStart = sameDay(d, checkIn);
                    const isEnd = sameDay(d, checkOut);
                    const inRange = isBetweenDay(d, checkIn, checkOut);
                    const disabled =
                      Boolean(checkIn && !checkOut && isBeforeDay(d, checkIn));

                    return (
                      <div
                        key={d.toISOString()}
                        className="flex h-[34px] items-center justify-center"
                        style={{
                          background: inRange
                            ? '#fae4d7'
                            : isStart && checkOut
                            ? 'linear-gradient(90deg, transparent 50%, #fae4d7 50%)'
                            : isEnd
                            ? 'linear-gradient(90deg, #fae4d7 50%, transparent 50%)'
                            : 'transparent',
                        }}
                      >
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => handlePickDate(d)}
                          className={`flex h-[34px] w-[34px] items-center justify-center rounded-[9px] text-[13px] font-medium tabular-nums transition-colors ${
                            isStart || isEnd
                              ? 'bg-[#1d1a1c] text-white'
                              : disabled
                              ? 'text-[#1d1a1c]/25'
                              : 'text-[#1d1a1c] hover:bg-[#f7d9c6]/60'
                          }`}
                        >
                          {d.getDate()}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Visitors popover */}
            {openPopover === 'guests' && (
              <div className="popover-drop absolute top-full right-3 z-30 mt-3 w-[270px] rounded-[18px] bg-white p-5 shadow-[0_24px_60px_rgba(80,40,35,0.2)]">
                <div className="flex items-center justify-between py-2">
                  <div>
                    <div className="text-[14.5px] font-semibold text-[#1d1a1c]">Adults</div>
                    <div className="text-[12px] text-[#8a7f83]">Ages 13 or above</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label="Decrease adults"
                      onClick={() => setAdults((a) => Math.max(1, a - 1))}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#1d1a1c]/20 text-[16px] text-[#1d1a1c] transition-colors hover:border-[#1d1a1c]"
                    >
                      −
                    </button>
                    <span className="w-5 text-center text-[14px] font-semibold tabular-nums">
                      {adults}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase adults"
                      onClick={() => setAdults((a) => Math.min(12, a + 1))}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#1d1a1c]/20 text-[16px] text-[#1d1a1c] transition-colors hover:border-[#1d1a1c]"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="my-2 h-px bg-[#1d1a1c]/8" />

                <div className="flex items-center justify-between py-2">
                  <div>
                    <div className="text-[14.5px] font-semibold text-[#1d1a1c]">Children</div>
                    <div className="text-[12px] text-[#8a7f83]">Ages 2–12</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label="Decrease children"
                      onClick={() => setChildren((c) => Math.max(0, c - 1))}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#1d1a1c]/20 text-[16px] text-[#1d1a1c] transition-colors hover:border-[#1d1a1c]"
                    >
                      −
                    </button>
                    <span className="w-5 text-center text-[14px] font-semibold tabular-nums">
                      {children}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase children"
                      onClick={() => setChildren((c) => Math.min(10, c + 1))}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#1d1a1c]/20 text-[16px] text-[#1d1a1c] transition-colors hover:border-[#1d1a1c]"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
        )}

        {/* ───────── "RECOMENDED PLACES TO STAY" SECTION ───────── */}
        {vis.stays && (
        <section
          id="stays"
          ref={staysRef}
          className="stays-section-pull relative z-[10] pb-24"
          style={{
            marginTop: vis.hero ? '-17vh' : '96px',
            paddingLeft: 'clamp(20px, 9.5vw, 170px)',
            paddingRight: 'clamp(20px, 9.5vw, 170px)',
          }}
        >
          <div className="mb-8 flex items-center justify-between gap-4">
            <h2
              className="font-gilda font-normal text-[#1d1a1c]"
              style={{ fontSize: 'clamp(26px, 2.45vw, 36px)', textWrap: 'balance' }}
            >
              {settings.staysHeading}
            </h2>
            <button
              type="button"
              onClick={() => {
                setSelectedDistrict("All Del's");
                setShowAllStays(true);
              }}
              className="shrink-0 rounded-[20px] border-[1.4px] border-[#1d1a1c] px-5 py-2 text-[13.5px] font-medium text-[#1d1a1c] transition-colors duration-200 hover:bg-[#1d1a1c] hover:text-white whitespace-nowrap"
            >
              See All
            </button>
          </div>

          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
            style={{ gap: 'clamp(18px, 2.4vw, 32px)' }}
          >
            {visibleProperties.map((prop, idx) => (
              <StayCard
                key={prop.id}
                property={prop}
                currency={currency}
                isLiked={Boolean(likedIds[prop.id])}
                onToggleLike={toggleLike}
                onOpen={openDetail}
                colIndex={idx}
                visible={staysVisible}
              />
            ))}
          </div>
        </section>
        )}

        <HotelSections
          onScrollToSuites={scrollToStays}
          onScrollToTop={handleGoHome}
        />
      </main>

      {/* ───────── PROPERTY DETAIL OVERLAY ───────── */}
      {detailMounted && detailProperty && (
        <div
          ref={detailOverlayRef}
          role="dialog"
          aria-modal="true"
          aria-label={detailProperty.name}
          className="immersive-detail-bg fixed inset-0 z-[100] overflow-y-auto transition-opacity duration-[550ms]"
          style={{
            opacity: detailShown ? 1 : 0,
            background: GRADIENT_THEMES[settings.gradientTheme].detailBg,
          }}
        >
          {/* Ambient glow highlight inside detail overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 left-0 h-[340px]"
            style={{
              background:
                'radial-gradient(ellipse 80% 70% at 50% 0%, rgba(255,255,255,0.42) 0%, transparent 72%)',
            }}
          />

          <div
            className="relative z-10 pt-[104px] pb-20"
            style={{
              paddingLeft: 'clamp(20px, 9.5vw, 170px)',
              paddingRight: 'clamp(20px, 9.5vw, 170px)',
            }}
          >
            {/* Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className={`detail-reveal mb-7 flex flex-wrap items-center gap-2 text-[12.5px] font-medium text-[#1d1a1c] ${
                detailBlocksShown ? 'is-shown' : ''
              }`}
              style={{ transitionDelay: '250ms' }}
            >
              <button
                type="button"
                onClick={closeDetailPage}
                className="transition-opacity hover:opacity-65"
              >
                Home
              </button>
              <span aria-hidden="true" className="opacity-45">
                ›
              </span>
              <span>Type of places to stay</span>
              <span aria-hidden="true" className="opacity-45">
                ›
              </span>
              <span>{detailProperty.category}</span>
              <span aria-hidden="true" className="opacity-45">
                ›
              </span>
              <span className="text-[#8a7f83]">
                {detailProperty.name}, {detailProperty.area}
              </span>
            </nav>

            {/* Two-column detail layout (1.18fr / 1fr) */}
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.18fr_1fr] lg:items-start">
              {/* Left column: main photo + 3 interior thumbnails */}
              <div>
                <div
                  ref={detailMainImgRef}
                  className="relative w-full overflow-hidden rounded-[10px] bg-[#f7d9c6]/60"
                  style={{
                    aspectRatio: '512 / 445',
                    visibility: flightDone ? 'visible' : 'hidden',
                  }}
                >
                  {/* Cached w=700 base layer */}
                  <img
                    src={activeGalleryImg || detailProperty.photo}
                    alt={`${detailProperty.name} preview`}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  {/* High-res w=1400 layer */}
                  {!activeGalleryImg && (
                    <img
                      src={toHighResUrl(detailProperty.photo)}
                      alt={`${detailProperty.name} in ${detailProperty.area}`}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  )}

                  {/* Heart button on detail main image */}
                  <button
                    type="button"
                    aria-label={isDetailLiked ? 'Remove from favorites' : 'Save stay'}
                    onClick={() => toggleLike(detailProperty.id)}
                    className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-[0_8px_22px_rgba(0,0,0,0.16)] transition-transform duration-200 hover:scale-105"
                  >
                    <Heart
                      size={18}
                      strokeWidth={1.9}
                      style={{
                        color: isDetailLiked ? '#ff4d5e' : '#1d1a1c',
                        fill: isDetailLiked ? '#ff4d5e' : 'transparent',
                      }}
                    />
                  </button>
                </div>

                {/* 3 square interior thumbnails */}
                <div
                  className={`detail-reveal mt-4 grid grid-cols-3 gap-4 ${
                    detailBlocksShown ? 'is-shown' : ''
                  }`}
                  style={{ transitionDelay: '320ms' }}
                >
                  {detailThumbs.map((thumb, idx) => (
                    <button
                      key={thumb.src}
                      type="button"
                      onClick={() => {
                        if (idx === 2) {
                          setLightboxOpen(true);
                        } else {
                          setActiveGalleryImg((cur) =>
                            cur === thumb.src ? null : thumb.src
                          );
                        }
                      }}
                      className="group relative aspect-square overflow-hidden rounded-[12px] border border-white/55 transition-transform duration-300 hover:-translate-y-1"
                    >
                      <img
                        src={thumb.src}
                        alt={thumb.alt}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      {idx === 2 && (
                        <div className="absolute inset-0 flex items-center justify-center bg-[#1d1a1c]/52 text-[17px] font-semibold tracking-tight text-white backdrop-blur-[2px]">
                          All {activeRooms.length}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Right column */}
              <div className="flex flex-col">
                <div
                  className={`detail-reveal ${detailBlocksShown ? 'is-shown' : ''}`}
                  style={{ transitionDelay: '320ms' }}
                >
                  <h1 className="font-gilda text-[34px] font-normal leading-tight text-[#1d1a1c] sm:text-[38px]">
                    {detailProperty.name}
                  </h1>
                  <div className="mt-2.5 flex items-center gap-2 text-[13.5px] text-[#5c5156]">
                    <span>Hosted by</span>
                    <img
                      src={AVATARS[0]}
                      alt="Ploy Sirikul"
                      referrerPolicy="no-referrer"
                      className="h-[20px] w-[20px] rounded-full object-cover"
                    />
                    <span className="font-medium text-[#1d1a1c]">Ploy Sirikul</span>
                  </div>
                </div>

                <div
                  className={`detail-reveal mt-6 ${detailBlocksShown ? 'is-shown' : ''}`}
                  style={{ transitionDelay: '390ms' }}
                >
                  <h2 className="font-gilda text-[21px] font-normal text-[#1d1a1c]">
                    About {detailProperty.name}
                  </h2>
                  <p className="mt-2 text-[14.5px] leading-[1.68] text-[#5c5156]">
                    {detailProperty.description}
                  </p>
                </div>

                {/* Booking card */}
                <div
                  className={`detail-reveal glass-panel-strong mt-7 rounded-[22px] p-6 ${
                    detailBlocksShown ? 'is-shown' : ''
                  }`}
                  style={{ transitionDelay: '460ms' }}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <div className="text-[26px] font-semibold tracking-tight text-[#1d1a1c] tabular-nums">
                      {formatMoney(detailProperty.price, currency)}
                      <span className="ml-1 text-[14px] font-normal text-[#8a7f83]">
                        /night
                      </span>
                    </div>
                    <div className="text-[12.5px] font-medium text-[#5c5156] tabular-nums">
                      Total ({stayNights} night{stayNights === 1 ? '' : 's'}):{' '}
                      <span className="font-semibold text-[#1d1a1c]">
                        {formatMoney(detailProperty.price * stayNights, currency)}
                      </span>
                    </div>
                  </div>

                  {/* Pale grey date box */}
                  <div className="mt-4 grid grid-cols-2 divide-x divide-[#1d1a1c]/10 rounded-[12px] bg-[#f5f3f4]">
                    <div className="p-3">
                      <div className="text-[11px] font-medium uppercase tracking-wide text-[#8a7f83]">
                        Check In
                      </div>
                      <div className="mt-0.5 text-[14px] font-semibold text-[#1d1a1c] tabular-nums">
                        {detailCheckInText}
                      </div>
                    </div>
                    <div className="p-3">
                      <div className="text-[11px] font-medium uppercase tracking-wide text-[#8a7f83]">
                        Check Out
                      </div>
                      <div className="mt-0.5 text-[14px] font-semibold text-[#1d1a1c] tabular-nums">
                        {detailCheckOutText}
                      </div>
                    </div>
                  </div>

                  {/* Guests row */}
                  <div className="mt-4 flex items-center justify-between px-1">
                    <span className="text-[14px] font-medium text-[#1d1a1c]">Guests</span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        aria-label="Decrease detail guests"
                        onClick={() => setDetailGuests((g) => Math.max(1, g - 1))}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#1d1a1c]/20 text-[16px] text-[#1d1a1c] transition-colors hover:border-[#1d1a1c]"
                      >
                        −
                      </button>
                      <span className="w-5 text-center text-[14px] font-semibold tabular-nums">
                        {detailGuests}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase detail guests"
                        onClick={() => setDetailGuests((g) => Math.min(14, g + 1))}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#1d1a1c]/20 text-[16px] text-[#1d1a1c] transition-colors hover:border-[#1d1a1c]"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {!isBooked && (
                    <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <input
                        type="text"
                        value={guestNameInput}
                        onChange={(e) => setGuestNameInput(e.target.value)}
                        placeholder="Your name (optional)"
                        className="rounded-xl border border-[#1d1a1c]/15 bg-white/80 px-3.5 py-2 text-[13px] outline-none focus:border-[#1d1a1c]"
                      />
                      <input
                        type="tel"
                        value={guestPhoneInput}
                        onChange={(e) => setGuestPhoneInput(e.target.value)}
                        placeholder="Mobile # (optional)"
                        className="rounded-xl border border-[#1d1a1c]/15 bg-white/80 px-3.5 py-2 text-[13px] outline-none focus:border-[#1d1a1c]"
                      />
                      <input
                        type="email"
                        value={guestEmailInput}
                        onChange={(e) => setGuestEmailInput(e.target.value)}
                        placeholder="Email for confirmation (optional)"
                        className="rounded-xl border border-[#1d1a1c]/15 bg-white/80 px-3.5 py-2 text-[13px] outline-none focus:border-[#1d1a1c] sm:col-span-2"
                      />
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={isBooked}
                    onClick={() => {
                      const rec = addBooking({
                        type: 'room',
                        guestName: guestNameInput.trim() || 'Website Guest',
                        email: guestEmailInput.trim() || 'guest@delshotel.ph',
                        phone: guestPhoneInput.trim() || '—',
                        itemName: detailProperty.name,
                        checkIn: checkIn
                          ? checkIn.toISOString().slice(0, 10)
                          : '2026-12-22',
                        checkOut: checkOut
                          ? checkOut.toISOString().slice(0, 10)
                          : '2026-12-27',
                        guests: detailGuests,
                        totalAmount: detailProperty.price * stayNights,
                        status: 'Pending',
                        notes: 'Booked via Del’s Hotel website',
                      });
                      setBookedIds((prev) => ({
                        ...prev,
                        [detailProperty.id]: rec.id,
                      }));
                    }}
                    className="mt-5 flex w-full items-center justify-center rounded-full py-3.5 text-[15px] font-semibold text-white transition-all duration-300 hover:brightness-105"
                    style={{
                      backgroundColor: isBooked ? '#1d9a5c' : '#f39419',
                    }}
                  >
                    {isBooked ? `Booked ✓ · ${bookingRef}` : `Book Now · ${formatMoney(detailProperty.price * stayNights, currency)}`}
                  </button>
                </div>

                {/* Rating row between hairlines */}
                <div
                  className={`detail-reveal mt-7 border-y border-[#1d1a1c]/10 py-5 ${
                    detailBlocksShown ? 'is-shown' : ''
                  }`}
                  style={{ transitionDelay: '530ms' }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-[20px] font-semibold text-[#1d1a1c] tabular-nums">
                          4.8
                        </span>
                        <span className="text-[13px] text-[#8a7f83] tabular-nums">
                          (128 reviews)
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-[3px]">
                        {[0, 1, 2, 3, 4].map((s) => (
                          <Star
                            key={s}
                            size={12}
                            strokeWidth={0}
                            fill="#ff4d5e"
                            color="#ff4d5e"
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex -space-x-2.5">
                      {AVATARS.map((av, idx) => (
                        <img
                          key={av}
                          src={av}
                          alt={`Reviewer ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          className="h-[38px] w-[38px] rounded-full border-2 border-white object-cover"
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setRateOpen((r) => !r)}
                      className="rounded-full border border-[#1d1a1c]/35 px-4 py-1.5 text-[13px] font-medium text-[#1d1a1c] transition-colors hover:bg-[#1d1a1c] hover:text-white"
                    >
                      {ratingSubmitted ? 'Rated' : 'Rate Now'}
                    </button>
                  </div>

                  {rateOpen && (
                    <div className="mt-4 flex items-center justify-between rounded-xl bg-[#fdf0e7] px-4 py-2.5">
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            aria-label={`Rate ${n} stars`}
                            onClick={() => setUserRating(n)}
                          >
                            <Star
                              size={18}
                              fill={n <= userRating ? '#f7c325' : 'transparent'}
                              color={n <= userRating ? '#f7c325' : '#8a7f83'}
                            />
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setRatingSubmitted(true);
                          setRateOpen(false);
                        }}
                        className="rounded-full bg-[#1d1a1c] px-3.5 py-1 text-[12px] font-medium text-white"
                      >
                        Submit
                      </button>
                    </div>
                  )}
                </div>

                {/* Amenities 3 × 2 grid */}
                <div
                  className={`detail-reveal mt-6 ${detailBlocksShown ? 'is-shown' : ''}`}
                  style={{ transitionDelay: '600ms' }}
                >
                  <h3 className="mb-4 text-[16px] font-semibold text-[#1d1a1c]">
                    Amenities
                  </h3>
                  <div className="grid grid-cols-2 gap-y-4 gap-x-6 sm:grid-cols-3">
                    {AMENITIES.map((item) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={item.label}
                          className="flex items-center gap-2.5 text-[13.5px] text-[#5c5156]"
                        >
                          <Icon size={17} strokeWidth={1.6} className="text-[#1d1a1c]" />
                          <span>{item.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Similar Places to Stay */}
            <div
              className={`detail-reveal mt-20 ${detailBlocksShown ? 'is-shown' : ''}`}
              style={{ transitionDelay: '670ms' }}
            >
              <h2 className="font-gilda mb-7 text-[28px] font-normal text-[#1d1a1c]">
                Similar Places to Stay
              </h2>
              <div
                className="grid grid-cols-2 lg:grid-cols-4"
                style={{ gap: 'clamp(14px, 2.2vw, 30px)' }}
              >
                {similarProperties.map((prop, idx) => (
                  <StayCard
                    key={prop.id}
                    property={prop}
                    currency={currency}
                    isLiked={Boolean(likedIds[prop.id])}
                    onToggleLike={toggleLike}
                    onOpen={openDetail}
                    colIndex={idx}
                    visible
                    immediate
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating shared-element image clone during flight */}
      {flightStyle && flightPhoto && (
        <img
          src={flightPhoto}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          style={flightStyle}
        />
      )}

      {/* Gallery lightbox modal */}
      {lightboxOpen && detailProperty && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[180] flex items-center justify-center bg-[#1d1a1c]/85 p-6 backdrop-blur-sm"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="glass-panel-strong relative w-full max-w-4xl rounded-[24px] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-gilda text-[22px] text-[#1d1a1c]">
                {detailProperty.name} — All Rooms Gallery
              </h3>
              <button
                type="button"
                aria-label="Close gallery"
                onClick={() => setLightboxOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/60"
              >
                <X size={18} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {activeRooms.map((room) => (
                <div
                  key={room.id}
                  className="group relative aspect-[4/5] overflow-hidden rounded-xl border border-white/50"
                >
                  <img
                    src={room.photo}
                    alt={room.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-x-0 bottom-0 px-3 py-2 text-[12px] font-medium text-white"
                    style={{
                      background:
                        'linear-gradient(180deg, transparent 0%, rgba(16,12,14,0.78) 100%)',
                    }}
                  >
                    {room.name}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Contact Us modal */}
      {contactOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[190] flex items-center justify-center bg-[#1d1a1c]/45 p-6 backdrop-blur-sm"
          onClick={() => setContactOpen(false)}
        >
          <div
            className="popover-drop relative w-full max-w-md rounded-[22px] bg-white p-7 shadow-[0_28px_70px_rgba(40,20,20,0.28)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close contact dialog"
              onClick={() => setContactOpen(false)}
              className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#fdf0e7]"
            >
              <X size={18} />
            </button>
            <h3 className="font-gilda text-[28px] text-[#1d1a1c]">
              Contact Del&apos;s Hotel
            </h3>
            <p className="mt-1 text-[14px] text-[#5c5156]">
              Our concierge team replies within a few hours.
            </p>
            {contactSent ? (
              <div className="mt-6 rounded-xl bg-[#e7f6ee] p-4 text-[14px] font-medium text-[#186940]">
                Thank you. Your inquiry has been received by Del&apos;s Hotel front desk.
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!contactEmail.includes('@')) return;
                  addInquiry({
                    name: 'Quick Contact Guest',
                    email: contactEmail.trim(),
                    phone: '',
                    topic: 'General Concierge',
                    message: contactMsg.trim(),
                  });
                  setContactSent(true);
                  setContactEmail('');
                  setContactMsg('');
                }}
                className="mt-5 flex flex-col gap-3"
              >
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="Your email address"
                  className="rounded-xl border border-[#1d1a1c]/15 px-4 py-3 text-[14px] outline-none focus:border-[#1d1a1c]"
                />
                <textarea
                  rows={3}
                  required
                  value={contactMsg}
                  onChange={(e) => setContactMsg(e.target.value)}
                  placeholder="Tell us about your Del's Hotel stay dates or dining question"
                  className="resize-none rounded-xl border border-[#1d1a1c]/15 px-4 py-3 text-[14px] outline-none focus:border-[#1d1a1c]"
                />
                <button
                  type="submit"
                  className="mt-1 rounded-full bg-[#1d1a1c] py-3 text-[14px] font-semibold text-white transition-opacity hover:opacity-90"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Floating Front Desk Live Chat Support */}
      {vis.liveChat && <LiveChatWidget />}

      {/* Admin Login Modal & Full CMS Console */}
      <AdminConsole />
    </div>
  );
}
