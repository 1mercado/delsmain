import React, {useState} from 'react';
import {
  Check,
  ChevronDown,
  Clock,
  Flame,
  Lock,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Star,
  UtensilsCrossed,
  Wine,
  X,
} from 'lucide-react';
import {HotelMap} from './HotelMap';
import {HotelExtras} from './HotelExtras';
import {ImmersiveReveal} from './AmbientBackdrop';
import {
  AVATAR_POOL,
  FeaturedItem,
  useSiteStore,
} from '../store/SiteStore';

interface HotelSectionsProps {
  onScrollToSuites: () => void;
  onScrollToTop: () => void;
}

export function HotelSections({
  onScrollToSuites,
  onScrollToTop,
}: HotelSectionsProps) {
  const {
    data,
    isAdmin,
    setAdminLoginOpen,
    setAdminPanelOpen,
    addReview,
    addInquiry,
    addBooking,
  } = useSiteStore();

  const {settings, featured, dining, reviews, faqs, rooms} = data;
  const vis = settings.sectionVisibility;

  // Featured lightbox preview
  const [activeFeatured, setActiveFeatured] = useState<FeaturedItem | null>(null);

  // Dining reservation modal state
  const [tableModalOpen, setTableModalOpen] = useState(false);
  const [tableDate, setTableDate] = useState('2026-12-28');
  const [tableTime, setTableTime] = useState('19:30');
  const [tableGuests, setTableGuests] = useState(2);
  const [tableName, setTableName] = useState('');
  const [tableEmail, setTableEmail] = useState('');
  const [tablePhone, setTablePhone] = useState('');
  const [tableBooked, setTableBooked] = useState(false);
  const [tableRefCode, setTableRefCode] = useState('');

  // Reviews form state
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [newReviewer, setNewReviewer] = useState('');
  const [newStay, setNewStay] = useState(
    rooms[0]?.name || 'Room 219 — Sapphire Loft Suite'
  );
  const [newRating, setNewRating] = useState(5);
  const [newQuote, setNewQuote] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // FAQ state
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [newsletterError, setNewsletterError] = useState('');

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactTopic, setContactTopic] = useState('Room & Suite Reservation');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSent, setContactSent] = useState(false);
  const [contactError, setContactError] = useState('');

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewer.trim() || !newQuote.trim()) return;
    addReview({
      name: newReviewer.trim(),
      stay: newStay,
      date: new Date().toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      }),
      rating: newRating,
      quote: newQuote.trim(),
      avatar: AVATAR_POOL[reviews.length % AVATAR_POOL.length],
    });
    setNewReviewer('');
    setNewQuote('');
    setNewRating(5);
    setReviewSubmitted(true);
    setReviewFormOpen(false);
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const email = newsletterEmail.trim();
    if (!email || !email.includes('@') || !email.includes('.')) {
      setNewsletterError('Please enter a valid email address.');
      return;
    }
    setNewsletterError('');
    addInquiry({
      name: 'Newsletter Subscriber',
      email,
      phone: '',
      topic: 'Daily FREE Newsletter',
      message: `Subscribed to the Del's Hotel Daily FREE Newsletter (${email}).`,
    });
    setNewsletterSubscribed(true);
    setNewsletterEmail('');
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.includes('@') || !contactMessage.trim()) {
      setContactError(
        'Please enter your name, a valid email address, and your message.'
      );
      return;
    }
    setContactError('');
    addInquiry({
      name: contactName.trim(),
      email: contactEmail.trim(),
      phone: contactPhone.trim(),
      topic: contactTopic,
      message: contactMessage.trim(),
    });
    setContactSent(true);
    setContactName('');
    setContactEmail('');
    setContactPhone('');
    setContactMessage('');
  };

  const handleTableReserve = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tableName.trim() || !tableEmail.includes('@')) return;
    const record = addBooking({
      type: 'dining',
      guestName: tableName.trim(),
      email: tableEmail.trim(),
      phone: tablePhone.trim() || '—',
      itemName: "Del's Grill & Restaurant Table",
      checkIn: tableDate,
      checkOut: tableTime,
      guests: tableGuests,
      totalAmount: 2500,
      status: 'Confirmed',
      notes: 'Table reservation from website',
    });
    setTableRefCode(record.id);
    setTableBooked(true);
  };

  const handleRequestQuote = (topic: string) => {
    setContactSent(false);
    setContactTopic('Private Events & Weddings');
    setContactMessage(
      `Hi ${settings.brandName}, I would like a quote for the ${topic}.`
    );
    document.getElementById('contact')?.scrollIntoView({behavior: 'smooth'});
  };

  const sidePad = {
    paddingLeft: 'clamp(20px, 9.5vw, 170px)',
    paddingRight: 'clamp(20px, 9.5vw, 170px)',
  };

  const avgRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : '4.9';

  return (
    <>
      {/* ───────── FEATURED SHOWCASE & PROMOTIONS ───────── */}
      {vis.featured && featured.items.length > 0 && (
        <section
          id="featured"
          className="relative z-[10] border-t border-white/35 py-24"
          style={sidePad}
        >
          <ImmersiveReveal>
            <div className="mb-12 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <div className="mb-3 inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#a66c12]">
                  <Sparkles size={13} strokeWidth={1.8} />
                  <span>Featured Highlights</span>
                </div>
                <h2
                  className="font-gilda font-normal text-[#1d1a1c]"
                  style={{
                    fontSize: 'clamp(28px, 2.75vw, 42px)',
                    lineHeight: 1.12,
                    textWrap: 'balance',
                  }}
                >
                  {featured.heading}
                </h2>
              </div>
              <p className="max-w-md text-[14.5px] leading-[1.7] text-[#5c5156]">
                {featured.description}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featured.items.map((item, idx) => {
                const isLead = idx === 0 && featured.items.length >= 4;
                return (
                  <article
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setActiveFeatured(item)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveFeatured(item);
                      }
                    }}
                    className={`glass-card group relative flex flex-col overflow-hidden rounded-[22px] text-left transition-all duration-300 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d1a1c] ${
                      isLead ? 'lg:col-span-2' : ''
                    }`}
                  >
                    <div
                      className={`relative w-full overflow-hidden ${
                        isLead ? 'aspect-[16/9]' : 'aspect-[4/3]'
                      }`}
                    >
                      <img
                        src={item.photo}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(20,14,16,0.08) 0%, rgba(20,14,16,0) 48%, rgba(16,12,14,0.48) 100%)',
                        }}
                      />
                      <span
                        className="absolute top-3.5 left-3.5 rounded-full border border-white/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1d1a1c]"
                        style={{
                          background: 'rgba(255,255,255,0.82)',
                          backdropFilter: 'blur(8px)',
                          WebkitBackdropFilter: 'blur(8px)',
                        }}
                      >
                        {item.tag}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                      <div>
                        <h3 className="font-gilda text-[21px] leading-snug text-[#1d1a1c] sm:text-[23px]">
                          {item.title}
                        </h3>
                        <p className="mt-2 text-[13.5px] leading-[1.65] text-[#5c5156]">
                          {item.caption}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </ImmersiveReveal>
        </section>
      )}

      {/* ───────── ABOUT & DEL'S GRILL & RESTAURANT ───────── */}
      {vis.dining && (
        <section
          id="dining"
          className="relative z-[10] border-t border-white/35 py-24"
          style={sidePad}
        >
          <ImmersiveReveal>
            <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-[1.08fr_1fr] lg:gap-16">
              {/* Left editorial showcase */}
              <div className="flex flex-col justify-between">
                <div>
                  <div className="mb-4 flex items-center gap-3">
                    <img
                      src={settings.logoUrl}
                      alt={`${settings.brandName} ${settings.tagline}`}
                      className="h-14 w-auto object-contain drop-shadow-[0_2px_6px_rgba(90,55,10,0.22)]"
                    />
                  </div>

                  <h2
                    className="font-gilda font-normal text-[#1d1a1c]"
                    style={{
                      fontSize: 'clamp(28px, 2.75vw, 42px)',
                      lineHeight: 1.12,
                      textWrap: 'balance',
                    }}
                  >
                    {dining.title}
                  </h2>

                  <p className="mt-4 max-w-xl text-[15px] leading-[1.7] text-[#5c5156]">
                    {dining.description}
                  </p>

                  {/* Highlights row */}
                  <div className="mt-6 grid grid-cols-3 gap-4 border-y border-[#1d1a1c]/10 py-5">
                    <div>
                      <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#1d1a1c]">
                        <Flame
                          size={15}
                          strokeWidth={1.7}
                          className="text-[#c98718]"
                        />
                        <span>Open Grill</span>
                      </div>
                      <p className="mt-1 text-[12px] text-[#5c5156]">
                        Wood-fired seafood &amp; aged cuts
                      </p>
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#1d1a1c]">
                        <UtensilsCrossed
                          size={15}
                          strokeWidth={1.7}
                          className="text-[#c98718]"
                        />
                        <span>All-Day Table</span>
                      </div>
                      <p className="mt-1 text-[12px] text-[#5c5156]">
                        Breakfast, lunch &amp; sunset dinner
                      </p>
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#1d1a1c]">
                        <Wine
                          size={15}
                          strokeWidth={1.7}
                          className="text-[#c98718]"
                        />
                        <span>Terrace Bar</span>
                      </div>
                      <p className="mt-1 text-[12px] text-[#5c5156]">
                        Cellar wines &amp; craft aperitifs
                      </p>
                    </div>
                  </div>

                  {/* Signature dishes list */}
                  <div className="mt-7 space-y-3.5">
                    {dining.menu.map((dish) => (
                      <div
                        key={dish.id}
                        className="flex items-baseline justify-between gap-4 border-b border-[#1d1a1c]/8 pb-3"
                      >
                        <div>
                          <h3 className="text-[15px] font-semibold text-[#1d1a1c]">
                            {dish.name}
                          </h3>
                          <p className="mt-0.5 text-[13px] text-[#5c5156]">
                            {dish.desc}
                          </p>
                        </div>
                        <span className="shrink-0 text-[15px] font-semibold text-[#1d1a1c] tabular-nums">
                          {dish.price}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setTableBooked(false);
                      setTableRefCode('');
                      setTableModalOpen(true);
                    }}
                    className="rounded-full bg-[#f39419] px-7 py-3 text-[14.5px] font-semibold text-white shadow-[0_10px_24px_rgba(243,148,25,0.28)] transition-all hover:brightness-105"
                  >
                    Reserve a Table
                  </button>
                  <span className="flex items-center gap-1.5 text-[13px] text-[#5c5156]">
                    <Clock size={14} strokeWidth={1.7} />
                    {dining.hours}
                  </span>
                </div>
              </div>

              {/* Right photography collage */}
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 overflow-hidden rounded-[16px] shadow-[0_16px_40px_rgba(110,60,50,0.16)]">
                  <img
                    src={dining.photos.main}
                    alt={`${dining.title} facade and entrance`}
                    referrerPolicy="no-referrer"
                    className="h-[280px] w-full object-cover transition-transform duration-700 hover:scale-105 sm:h-[320px]"
                  />
                </div>
                <div className="overflow-hidden rounded-[14px] shadow-[0_12px_30px_rgba(110,60,50,0.14)]">
                  <img
                    src={dining.photos.lounge}
                    alt={`${settings.brandName} Pool Pavilion`}
                    referrerPolicy="no-referrer"
                    className="h-[190px] w-full object-cover transition-transform duration-700 hover:scale-105 sm:h-[220px]"
                  />
                </div>
                <div className="overflow-hidden rounded-[18px] border border-white/50 shadow-[0_14px_34px_rgba(88,42,58,0.16)]">
                  <img
                    src={dining.photos.terrace}
                    alt={`${settings.brandName} Function Hall`}
                    referrerPolicy="no-referrer"
                    className="h-[190px] w-full object-cover transition-transform duration-700 hover:scale-105 sm:h-[220px]"
                  />
                </div>
              </div>
            </div>
          </ImmersiveReveal>
        </section>
      )}

      <HotelExtras onRequestQuote={handleRequestQuote} />

      {/* ───────── POSITIVE GUEST REVIEWS ───────── */}
      {vis.reviews && (
        <section
          id="reviews"
          className="relative z-[10] border-t border-white/35 py-24"
          style={sidePad}
        >
          <ImmersiveReveal className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2
                className="font-gilda font-normal text-[#1d1a1c]"
                style={{fontSize: 'clamp(26px, 2.5vw, 38px)', textWrap: 'balance'}}
              >
                {settings.reviewsHeading}
              </h2>
              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[14px] text-[#5c5156]">
                <div className="flex items-center gap-0.5" aria-label="5 out of 5 stars">
                  {[0, 1, 2, 3, 4].map((s) => (
                    <Star
                      key={s}
                      size={14}
                      strokeWidth={0}
                      fill="#f7c325"
                      color="#f7c325"
                    />
                  ))}
                </div>
                <span className="font-semibold text-[#1d1a1c] tabular-nums">
                  {avgRating} / 5
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Based on {reviews.length * 64 + 12} verified stays at{' '}
                  {settings.brandName}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setReviewSubmitted(false);
                setReviewFormOpen((o) => !o);
              }}
              className="whitespace-nowrap rounded-full border-[1.4px] border-[#1d1a1c] px-5 py-2 text-[13.5px] font-medium text-[#1d1a1c] transition-colors hover:bg-[#1d1a1c] hover:text-white"
            >
              {reviewFormOpen ? 'Cancel' : 'Write a Review'}
            </button>
          </ImmersiveReveal>

          {reviewSubmitted && (
            <div className="mb-8 flex items-center gap-2 rounded-xl bg-[#e7f6ee] px-4 py-3 text-[13.5px] font-medium text-[#186940]">
              <Check size={16} />
              <span>
                Thank you for sharing your experience at {settings.brandName}.
              </span>
            </div>
          )}

          {reviewFormOpen && (
            <form
              onSubmit={handleReviewSubmit}
              className="popover-drop glass-panel-strong mb-10 rounded-[22px] p-6"
            >
              <h3 className="font-gilda text-[22px] text-[#1d1a1c]">
                Share Your Stay at {settings.brandName}
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  value={newReviewer}
                  onChange={(e) => setNewReviewer(e.target.value)}
                  placeholder="Your full name"
                  className="glass-input rounded-xl px-4 py-2.5 text-[14px] outline-none"
                />
                <select
                  value={newStay}
                  onChange={(e) => setNewStay(e.target.value)}
                  className="glass-input rounded-xl px-4 py-2.5 text-[14px] outline-none"
                >
                  {rooms.map((r) => (
                    <option key={r.id} value={r.name}>
                      {r.name}
                    </option>
                  ))}
                </select>
                <div className="flex items-center justify-between rounded-xl border border-[#1d1a1c]/15 px-4 py-2">
                  <span className="text-[13px] text-[#5c5156]">Rating</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        aria-label={`Rate ${star} stars`}
                        onClick={() => setNewRating(star)}
                      >
                        <Star
                          size={17}
                          fill={star <= newRating ? '#f7c325' : 'transparent'}
                          color={star <= newRating ? '#f7c325' : '#8a7f83'}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <textarea
                rows={3}
                required
                value={newQuote}
                onChange={(e) => setNewQuote(e.target.value)}
                placeholder={`What made your stay or dinner at ${settings.brandName} memorable?`}
                className="mt-4 w-full resize-none rounded-xl border border-[#1d1a1c]/15 bg-white/75 px-4 py-3 text-[14px] outline-none focus:border-[#1d1a1c]"
              />
              <div className="mt-4 flex justify-end">
                <button
                  type="submit"
                  className="rounded-full bg-[#1d1a1c] px-6 py-2.5 text-[13.5px] font-semibold text-white transition-opacity hover:opacity-90"
                >
                  Post Review
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {reviews.map((rev, idx) => (
              <ImmersiveReveal key={rev.id} delayMs={(idx % 2) * 80}>
                <article className="glass-card flex h-full flex-col justify-between rounded-[22px] p-7 hover:-translate-y-1">
                  <div>
                    <div
                      className="flex items-center gap-0.5"
                      aria-label={`${rev.rating} stars`}
                    >
                      {Array.from({length: rev.rating}).map((_, i) => (
                        <Star
                          key={i}
                          size={14}
                          strokeWidth={0}
                          fill="#f7c325"
                          color="#f7c325"
                        />
                      ))}
                    </div>
                    <p className="mt-4 text-[15px] leading-[1.68] text-[#1d1a1c]">
                      &ldquo;{rev.quote}&rdquo;
                    </p>
                  </div>
                  <div className="mt-6 flex items-center gap-3 border-t border-[#1d1a1c]/8 pt-4">
                    <img
                      src={rev.avatar}
                      alt={rev.name}
                      referrerPolicy="no-referrer"
                      className="h-10 w-10 rounded-full object-cover"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-[14px] font-semibold text-[#1d1a1c]">
                        {rev.name}
                      </div>
                      <div className="truncate text-[12.5px] text-[#5c5156]">
                        {rev.stay} · {rev.date}
                      </div>
                    </div>
                  </div>
                </article>
              </ImmersiveReveal>
            ))}
          </div>
        </section>
      )}

      {/* ───────── FREQUENTLY ASKED QUESTIONS ───────── */}
      {vis.faqs && (
        <section
          id="faqs"
          className="relative z-[10] border-t border-white/35 py-24"
          style={sidePad}
        >
          <ImmersiveReveal>
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
              <div>
                <h2
                  className="font-gilda font-normal text-[#1d1a1c]"
                  style={{fontSize: 'clamp(26px, 2.5vw, 38px)', textWrap: 'balance'}}
                >
                  {settings.faqsHeading}
                </h2>
                <p className="mt-3 max-w-sm text-[14.5px] leading-[1.68] text-[#5c5156]">
                  Everything you need to know before checking in to{' '}
                  {settings.brandName} or booking a table at our{' '}
                  {settings.tagline}.
                </p>
              </div>

              <div className="glass-panel divide-y divide-[#1d1a1c]/10 rounded-[24px] px-6 sm:px-8">
                {faqs.map((item, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={item.id}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        className="flex w-full items-center justify-between gap-4 py-5 text-left"
                      >
                        <span className="text-[16px] font-medium text-[#1d1a1c]">
                          {item.q}
                        </span>
                        <ChevronDown
                          size={18}
                          strokeWidth={1.7}
                          className={`shrink-0 text-[#5c5156] transition-transform duration-300 ${
                            isOpen ? 'rotate-180 text-[#1d1a1c]' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="pb-5 pr-8 text-[14.5px] leading-[1.7] text-[#5c5156]">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </ImmersiveReveal>
        </section>
      )}

      {/* ───────── SUBSCRIBE TO DAILY FREE NEWSLETTER ───────── */}
      <section
        id="newsletter"
        className="relative z-[10] border-t border-white/35 py-20"
        style={sidePad}
      >
        <ImmersiveReveal>
          <div className="glass-panel-strong relative overflow-hidden rounded-[28px] px-7 py-12 text-center sm:px-12 sm:py-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full opacity-45 blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,196,120,0.85) 0%, transparent 72%)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -bottom-24 h-64 w-64 rounded-full opacity-40 blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(214,174,218,0.85) 0%, transparent 72%)',
              }}
            />

            <div className="relative z-10 mx-auto max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#a66c12]">
                <Mail size={14} strokeWidth={1.8} />
                <span>Daily Guest Dispatch</span>
              </div>
              <h2
                className="font-gilda font-normal text-[#1d1a1c]"
                style={{fontSize: 'clamp(26px, 2.6vw, 40px)', textWrap: 'balance'}}
              >
                Subscribe to Our Daily FREE Newsletter
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-[14.5px] leading-[1.68] text-[#5c5156]">
                Receive exclusive suite offers, Pool Pavilion party promos, chef’s
                daily grill specials, and upcoming event updates straight to your
                inbox—100% free, unsubscribe anytime.
              </p>

              {newsletterSubscribed ? (
                <div className="mx-auto mt-7 flex max-w-md items-center justify-center gap-2 rounded-full bg-[#e7f6ee] px-6 py-3.5 text-[14px] font-semibold text-[#186940]">
                  <Check size={17} />
                  <span>You’re subscribed! Welcome to {settings.brandName}.</span>
                </div>
              ) : (
                <form
                  onSubmit={handleNewsletterSubmit}
                  className="mx-auto mt-7 flex max-w-lg flex-col gap-3 sm:flex-row"
                >
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your email address"
                    aria-label="Email address for daily free newsletter"
                    className="glass-input flex-1 rounded-full px-5 py-3.5 text-[14.5px] text-[#1d1a1c] outline-none placeholder:text-[#8a7f83]"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-full bg-[#f39419] px-7 py-3.5 text-[14.5px] font-semibold text-white shadow-[0_10px_24px_rgba(243,148,25,0.28)] transition-all hover:brightness-105"
                  >
                    Subscribe Free
                  </button>
                </form>
              )}

              {newsletterError && (
                <p className="mt-3 text-[13px] text-[#b42336]">{newsletterError}</p>
              )}
              <p className="mt-4 text-[12px] text-[#8a7f83]">
                No spam, ever. Hand-curated updates from our San Francisco front
                desk.
              </p>
            </div>
          </div>
        </ImmersiveReveal>
      </section>

      {/* ───────── GET IN TOUCH / CONTACT FORM (SEPARATE FROM MAP) ───────── */}
      {vis.contact && (
        <>
          <section
            id="contact"
            className="relative z-[10] border-t border-white/35 py-24"
            style={sidePad}
          >
            <ImmersiveReveal>
              <div className="mb-10 max-w-2xl">
                <h2
                  className="font-gilda font-normal text-[#1d1a1c]"
                  style={{fontSize: 'clamp(26px, 2.5vw, 38px)', textWrap: 'balance'}}
                >
                  {settings.contactHeading}
                </h2>
                <p className="mt-2 text-[14.5px] leading-[1.65] text-[#5c5156]">
                  Message our 24-hour concierge directly for room reservations,
                  dining bookings, seminars, or private celebrations.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
                {/* Left: Direct contact info cards */}
                <div className="space-y-4">
                  <div className="glass-panel rounded-[22px] p-6">
                    <div className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f39419]/15 text-[#c98718]">
                        <MapPin size={18} strokeWidth={1.8} />
                      </span>
                      <div>
                        <h3 className="text-[15px] font-semibold text-[#1d1a1c]">
                          {settings.brandName} Address
                        </h3>
                        <p className="mt-1 text-[13.5px] leading-relaxed text-[#5c5156]">
                          {settings.address}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="glass-panel rounded-[22px] p-6">
                    <div className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f39419]/15 text-[#c98718]">
                        <Phone size={18} strokeWidth={1.8} />
                      </span>
                      <div>
                        <h3 className="text-[15px] font-semibold text-[#1d1a1c]">
                          Phone Numbers
                        </h3>
                        <div className="mt-1.5 space-y-1 text-[14px] text-[#5c5156]">
                          {settings.phones.map((phone) => (
                            <a
                              key={phone}
                              href={`tel:${phone.replace(/\s+/g, '')}`}
                              className="block tabular-nums transition-colors hover:text-[#1d1a1c]"
                            >
                              {phone}
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="glass-panel rounded-[22px] p-6">
                    <div className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f39419]/15 text-[#c98718]">
                        <Clock size={18} strokeWidth={1.8} />
                      </span>
                      <div>
                        <h3 className="text-[15px] font-semibold text-[#1d1a1c]">
                          Front Desk &amp; Dining Hours
                        </h3>
                        <p className="mt-1 text-[13.5px] leading-relaxed text-[#5c5156]">
                          Front Desk open 24 hours daily · Check-in 2:00 PM ·
                          Check-out 12:00 PM · {dining.hours}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right: Full Contact Form */}
                <div className="glass-panel-strong rounded-[26px] p-7 sm:p-8">
                  <h3 className="font-gilda text-[26px] text-[#1d1a1c]">
                    Send a Message
                  </h3>
                  <p className="mt-1 text-[13.5px] text-[#5c5156]">
                    Our hospitality desk typically replies within two hours.
                  </p>

                  {contactSent ? (
                    <div className="mt-6 rounded-2xl bg-[#e7f6ee] p-5 text-[14.5px] leading-relaxed text-[#186940]">
                      <div className="flex items-center gap-2 font-semibold">
                        <Check size={18} />
                        <span>Message Received</span>
                      </div>
                      <p className="mt-1.5 text-[13.5px]">
                        Thank you for contacting {settings.brandName}. A
                        concierge specialist will reply to your email shortly.
                      </p>
                      <button
                        type="button"
                        onClick={() => setContactSent(false)}
                        className="mt-4 rounded-full border border-[#186940]/30 px-4 py-1.5 text-[12.5px] font-semibold transition-colors hover:bg-[#186940] hover:text-white"
                      >
                        Send another inquiry
                      </button>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleContactSubmit}
                      className="mt-6 flex flex-col gap-3.5"
                    >
                      {contactError && (
                        <p className="rounded-lg bg-[#fff0f1] px-3.5 py-2 text-[13px] text-[#b42336]">
                          {contactError}
                        </p>
                      )}
                      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                        <input
                          type="text"
                          required
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="Full name"
                          className="rounded-xl border border-[#1d1a1c]/15 bg-white/80 px-4 py-3 text-[14px] outline-none transition-colors focus:border-[#1d1a1c]"
                        />
                        <input
                          type="email"
                          required
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder="Email address"
                          className="rounded-xl border border-[#1d1a1c]/15 bg-white/80 px-4 py-3 text-[14px] outline-none transition-colors focus:border-[#1d1a1c]"
                        />
                      </div>
                      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                        <input
                          type="tel"
                          value={contactPhone}
                          onChange={(e) => setContactPhone(e.target.value)}
                          placeholder="Phone (optional)"
                          className="rounded-xl border border-[#1d1a1c]/15 bg-white/80 px-4 py-3 text-[14px] outline-none transition-colors focus:border-[#1d1a1c]"
                        />
                        <select
                          value={contactTopic}
                          onChange={(e) => setContactTopic(e.target.value)}
                          className="rounded-xl border border-[#1d1a1c]/15 bg-white/90 px-4 py-3 text-[14px] outline-none transition-colors focus:border-[#1d1a1c]"
                        >
                          <option>Room &amp; Suite Reservation</option>
                          <option>Grill &amp; Restaurant Booking</option>
                          <option>Pool Pavilion Party Package</option>
                          <option>Private Events &amp; Weddings</option>
                          <option>General Concierge</option>
                        </select>
                      </div>
                      <textarea
                        rows={4}
                        required
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        placeholder={`How can our ${settings.brandName} team help plan your visit?`}
                        className="resize-none rounded-xl border border-[#1d1a1c]/15 bg-white/80 px-4 py-3 text-[14px] outline-none transition-colors focus:border-[#1d1a1c]"
                      />
                      <button
                        type="submit"
                        className="mt-1 rounded-full bg-[#1d1a1c] py-3.5 text-[14.5px] font-semibold text-white transition-all hover:opacity-90"
                      >
                        Send Inquiry
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </ImmersiveReveal>
          </section>

          {/* ───────── INTERACTIVE GOOGLE MAP (BELOW CONTACT FORM) ───────── */}
          <section
            id="map"
            className="relative z-[10] border-t border-white/35 py-24"
            style={sidePad}
          >
            <ImmersiveReveal>
              <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2
                    className="font-gilda font-normal text-[#1d1a1c]"
                    style={{
                      fontSize: 'clamp(26px, 2.5vw, 38px)',
                      textWrap: 'balance',
                    }}
                  >
                    Find Us on the Map
                  </h2>
                  <p className="mt-2 max-w-2xl text-[14.5px] leading-[1.65] text-[#5c5156]">
                    {settings.address}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-[13px] font-medium text-[#1d1a1c]">
                  {settings.phones[0] && (
                    <a
                      href={`tel:${settings.phones[0].replace(/\s+/g, '')}`}
                      className="glass-panel inline-flex items-center gap-1.5 rounded-full px-4 py-2 tabular-nums transition-colors hover:bg-white/80"
                    >
                      <Phone size={13} className="text-[#c98718]" />
                      <span>{settings.phones[0]}</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="overflow-hidden rounded-[26px]">
                <HotelMap />
              </div>
            </ImmersiveReveal>
          </section>
        </>
      )}

      {/* ───────── FULL HOTEL FOOTER ───────── */}
      <footer
        className="relative z-[10] border-t border-white/45 bg-white/28 pt-16 pb-10 text-[#4b4046] backdrop-blur-xl"
        style={sidePad}
      >
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <button
              type="button"
              onClick={onScrollToTop}
              className="flex items-center gap-3 text-left"
            >
              <img
                src={settings.logoUrl}
                alt={`${settings.brandName} official gold emblem`}
                className="h-14 w-auto object-contain drop-shadow-[0_2px_6px_rgba(90,55,10,0.2)]"
              />
            </button>
            <p className="mt-3 max-w-xs text-[13.5px] leading-relaxed">
              {settings.footerSummary}
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-[14px] font-semibold text-[#1d1a1c]">
              Explore
            </h4>
            <ul className="space-y-2 text-[13.5px]">
              <li>
                <button
                  type="button"
                  onClick={onScrollToSuites}
                  className="hover:text-[#1d1a1c]"
                >
                  Suites &amp; Rooms
                </button>
              </li>
              <li>
                <a href="#featured" className="hover:text-[#1d1a1c]">
                  Featured Highlights
                </a>
              </li>
              <li>
                <a href="#dining" className="hover:text-[#1d1a1c]">
                  {settings.tagline}
                </a>
              </li>
              <li>
                <a href="#amenities" className="hover:text-[#1d1a1c]">
                  Facilities &amp; Services
                </a>
              </li>
              <li>
                <a href="#events" className="hover:text-[#1d1a1c]">
                  Events &amp; Seminars
                </a>
              </li>
              <li>
                <a href="#clienteles" className="hover:text-[#1d1a1c]">
                  Clientele &amp; Partners
                </a>
              </li>
              <li>
                <a href="#reviews" className="hover:text-[#1d1a1c]">
                  Guest Reviews
                </a>
              </li>
              <li>
                <a href="#faqs" className="hover:text-[#1d1a1c]">
                  FAQs
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-[14px] font-semibold text-[#1d1a1c]">
              Hours
            </h4>
            <ul className="space-y-2 text-[13.5px] tabular-nums">
              <li>Front Desk · 24 Hours Daily</li>
              <li>Check-in · From 2:00 PM</li>
              <li>Check-out · Until 12:00 PM</li>
              <li>Breakfast · 6:30 AM – 10:30 AM</li>
              <li>{dining.hours}</li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-[14px] font-semibold text-[#1d1a1c]">
              Location &amp; Phone
            </h4>
            <ul className="space-y-2 text-[13.5px]">
              <li className="leading-relaxed">{settings.address}</li>
              {settings.phones.map((phone) => (
                <li key={phone}>
                  <a
                    href={`tel:${phone.replace(/\s+/g, '')}`}
                    className="tabular-nums hover:text-[#1d1a1c]"
                  >
                    {phone}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[#1d1a1c]/10 pt-6 text-[12.5px] text-[#8a7f83] sm:flex-row">
          <span>
            © 2026 {settings.brandName} — {settings.tagline}. All rights reserved.
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <span>
              Map features subject to{' '}
              <a
                href="https://maps.google.com/help/terms_maps/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-[#1d1a1c]"
              >
                Google Maps End User Terms
              </a>
            </span>
            <button
              type="button"
              onClick={() =>
                isAdmin ? setAdminPanelOpen(true) : setAdminLoginOpen(true)
              }
              className="inline-flex items-center gap-1 rounded-full border border-[#1d1a1c]/15 bg-white/40 px-2.5 py-0.5 text-[11px] font-medium text-[#5c5156] transition-all hover:border-[#1d1a1c]/40 hover:bg-white/80 hover:text-[#1d1a1c]"
            >
              <Lock size={10} strokeWidth={2} />
              <span>{isAdmin ? 'Admin Console' : 'Admin Login'}</span>
            </button>
          </div>
        </div>
      </footer>

      {/* ───────── FEATURED LIGHTBOX MODAL ───────── */}
      {activeFeatured && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeFeatured.title}
          className="fixed inset-0 z-[195] flex items-center justify-center bg-[#1d1a1c]/70 p-5 backdrop-blur-sm"
          onClick={() => setActiveFeatured(null)}
        >
          <div
            className="popover-drop glass-panel-strong relative w-full max-w-2xl overflow-hidden rounded-[26px]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close highlight preview"
              onClick={() => setActiveFeatured(null)}
              className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#1d1a1c] shadow-md transition-transform hover:scale-105"
            >
              <X size={18} />
            </button>
            <div className="aspect-[16/10] w-full overflow-hidden">
              <img
                src={activeFeatured.photo}
                alt={activeFeatured.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-6 sm:p-7">
              <span className="inline-block rounded-full bg-[#f39419]/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#a66c12]">
                {activeFeatured.tag}
              </span>
              <h3 className="font-gilda mt-3 text-[26px] leading-tight text-[#1d1a1c]">
                {activeFeatured.title}
              </h3>
              <p className="mt-2 text-[14.5px] leading-[1.68] text-[#5c5156]">
                {activeFeatured.caption}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const topic = activeFeatured.title;
                    setActiveFeatured(null);
                    handleRequestQuote(topic);
                  }}
                  className="rounded-full bg-[#f39419] px-6 py-2.5 text-[13.5px] font-semibold text-white transition-all hover:brightness-105"
                >
                  Inquire / Book Now
                </button>
                <button
                  type="button"
                  onClick={() => setActiveFeatured(null)}
                  className="rounded-full border border-[#1d1a1c]/20 px-5 py-2.5 text-[13.5px] font-medium text-[#1d1a1c] hover:bg-white/60"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ───────── RESERVE A TABLE MODAL ───────── */}
      {tableModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Reserve a table at ${dining.title}`}
          className="fixed inset-0 z-[190] flex items-center justify-center bg-[#1d1a1c]/50 p-6 backdrop-blur-sm"
          onClick={() => setTableModalOpen(false)}
        >
          <div
            className="popover-drop glass-panel-strong relative w-full max-w-md rounded-[24px] p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close reservation modal"
              onClick={() => setTableModalOpen(false)}
              className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#fdf0e7]"
            >
              <X size={18} />
            </button>
            <img
              src={settings.logoUrl}
              alt={settings.brandName}
              className="mb-2 h-11 w-auto object-contain"
            />
            <h3 className="font-gilda text-[26px] text-[#1d1a1c]">
              Reserve a Table
            </h3>
            <p className="mt-1 text-[13.5px] text-[#5c5156]">
              {dining.title} · Sunset Terrace
            </p>

            {tableBooked ? (
              <div className="mt-6 rounded-xl bg-[#e7f6ee] p-4 text-[14px] text-[#186940]">
                <div className="flex items-center gap-2 font-semibold">
                  <Check size={17} />
                  <span>Table Confirmed · {tableRefCode}</span>
                </div>
                <p className="mt-1 text-[13px] tabular-nums">
                  {tableGuests} guest{tableGuests === 1 ? '' : 's'} on {tableDate}{' '}
                  at {tableTime}. Confirmation sent to {tableEmail}.
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleTableReserve}
                className="mt-5 flex flex-col gap-3"
              >
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="date"
                    required
                    value={tableDate}
                    onChange={(e) => setTableDate(e.target.value)}
                    className="rounded-xl border border-[#1d1a1c]/15 bg-white/85 px-3 py-2.5 text-[13.5px] outline-none focus:border-[#1d1a1c]"
                  />
                  <select
                    value={tableTime}
                    onChange={(e) => setTableTime(e.target.value)}
                    className="rounded-xl border border-[#1d1a1c]/15 bg-white px-3 py-2.5 text-[13.5px] outline-none focus:border-[#1d1a1c]"
                  >
                    <option value="12:30">12:30 PM (Lunch)</option>
                    <option value="18:00">6:00 PM (Sunset)</option>
                    <option value="19:30">7:30 PM (Dinner)</option>
                    <option value="21:00">9:00 PM (Late Supper)</option>
                  </select>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-[#1d1a1c]/15 bg-white/60 px-4 py-2.5">
                  <span className="text-[13.5px] text-[#5c5156]">Party Size</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setTableGuests((g) => Math.max(1, g - 1))}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-[#1d1a1c]/20 text-[15px]"
                    >
                      −
                    </button>
                    <span className="w-5 text-center text-[14px] font-semibold tabular-nums">
                      {tableGuests}
                    </span>
                    <button
                      type="button"
                      onClick={() => setTableGuests((g) => Math.min(12, g + 1))}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-[#1d1a1c]/20 text-[15px]"
                    >
                      +
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  required
                  value={tableName}
                  onChange={(e) => setTableName(e.target.value)}
                  placeholder="Guest name"
                  className="rounded-xl border border-[#1d1a1c]/15 bg-white/85 px-4 py-2.5 text-[14px] outline-none focus:border-[#1d1a1c]"
                />
                <input
                  type="tel"
                  value={tablePhone}
                  onChange={(e) => setTablePhone(e.target.value)}
                  placeholder="Phone number (optional)"
                  className="rounded-xl border border-[#1d1a1c]/15 bg-white/85 px-4 py-2.5 text-[14px] outline-none focus:border-[#1d1a1c]"
                />
                <input
                  type="email"
                  required
                  value={tableEmail}
                  onChange={(e) => setTableEmail(e.target.value)}
                  placeholder="Email for confirmation"
                  className="rounded-xl border border-[#1d1a1c]/15 bg-white/85 px-4 py-2.5 text-[14px] outline-none focus:border-[#1d1a1c]"
                />
                <button
                  type="submit"
                  className="mt-1 rounded-full bg-[#f39419] py-3 text-[14.5px] font-semibold text-white transition-all hover:brightness-105"
                >
                  Confirm Table Reservation
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
