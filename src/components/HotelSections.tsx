import React, {useState} from 'react';
import {
  Check,
  ChevronDown,
  Clock,
  Flame,
  MapPin,
  Phone,
  Star,
  UtensilsCrossed,
  Wine,
  X,
} from 'lucide-react';
import {HotelMap} from './HotelMap';
import {HotelExtras} from './HotelExtras';
import {ImmersiveReveal} from './AmbientBackdrop';

const LOGO_URL = '/assets/aistudio/dels-logo-gold_70a255c6.png';

const DINING_PHOTOS = {
  main: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005426_0b8053b2-b0af-4629-85b1-5800d8f100d0.png&w=500&q=85',
  lounge:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005420_531ca3bc-da2a-48a8-9506-30b46f6725a5.png&w=500&q=85',
  terrace:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005422_3d48e291-6d44-46fa-a18e-ab2f7c791839.png&w=500&q=85',
};

const AVATARS = [
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005635_2bc44540-0fec-4b94-9f47-722c00c851dd.png&w=120&q=85',
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005635_fee8e948-a5dc-4e86-9ecc-dc8dbce6b660.png&w=120&q=85',
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005635_ce259660-2765-42ee-a5b0-3afee70b11aa.png&w=120&q=85',
];

const SIGNATURE_MENU = [
  {
    name: 'Charcoal-Grilled River Prawns',
    desc: 'Garlic herb butter, charred lime, house chili emulsion',
    price: '$28',
  },
  {
    name: '48-Hour Smoked Beef Short Rib',
    desc: 'Tamarind glaze, roasted shallot purée, crispy basil',
    price: '$36',
  },
  {
    name: 'Wood-Fired Sea Bass',
    desc: 'Lemongrass crust, warm coconut fennel broth, jasmine rice',
    price: '$26',
  },
  {
    name: 'Del’s Golden Mango Tart',
    desc: 'Toasted coconut cream, pandan custard, honeycomb',
    price: '$14',
  },
];

interface ReviewItem {
  id: number;
  name: string;
  stay: string;
  date: string;
  rating: number;
  quote: string;
  avatar: string;
}

const INITIAL_REVIEWS: ReviewItem[] = [
  {
    id: 1,
    name: 'Hannah Lindqvist',
    stay: 'Room 219 — Sapphire Loft Suite',
    date: 'November 2026',
    rating: 5,
    quote:
      "Room 219 blew us away—the blue marble wall, warm wood ceiling, and loft layout gave our family so much space. Dinner at Del's Grill & Restaurant was the highlight of our stay.",
    avatar: AVATARS[0],
  },
  {
    id: 2,
    name: 'Marcus Delaney',
    stay: 'Room 231 — Gold Loft Suite',
    date: 'October 2026',
    rating: 5,
    quote:
      "Immaculate loft suite, tiered gold chandelier, and whisper-quiet beds. Easy access along the National Highway with genuinely warm front desk hospitality.",
    avatar: AVATARS[1],
  },
  {
    id: 3,
    name: 'Nadia Chen',
    stay: 'Deluxe Rose Queen',
    date: 'September 2026',
    rating: 5,
    quote:
      "We came for a quiet anniversary weekend and stayed an extra two nights. The plush rose suite and lantern-lit dinner table made Del's feel like our own hidden sanctuary.",
    avatar: AVATARS[2],
  },
  {
    id: 4,
    name: 'Thomas Alverez',
    stay: 'Premier Turquoise Deluxe',
    date: 'August 2026',
    rating: 5,
    quote:
      "Seamless check-in, spotless modern room, and an incredible breakfast spread included each morning. I have already recommended Del's Hotel to three colleagues.",
    avatar: AVATARS[1],
  },
];

const FAQS = [
  {
    q: 'What are the check-in and check-out times at Del’s Hotel?',
    a: 'Standard check-in begins at 2:00 PM and check-out is at 12:00 PM noon. Early check-in and late check-out are happily arranged whenever availability permits—simply note your arrival time when booking.',
  },
  {
    q: 'Is breakfast included, and what are Del’s Grill & Restaurant hours?',
    a: 'All suite and villa stays include our daily morning breakfast table from 6:30 AM to 10:30 AM. Del’s Grill & Restaurant serves lunch from 12:00 PM to 3:00 PM and sunset wood-fired dinner from 5:30 PM to 11:00 PM.',
  },
  {
    q: 'Do you offer airport transfers and private pier boat access?',
    a: 'Yes. Our concierge arranges private sedan and van transfers 24 hours a day. Guests also enjoy complimentary scheduled river shuttle departures from our private pier throughout the day.',
  },
  {
    q: 'What is your cancellation and modification policy?',
    a: 'Flexible reservations may be modified or canceled free of charge up to 48 hours before arrival. For peak holiday dates or group bookings, our front desk will confirm exact terms prior to payment.',
  },
  {
    q: 'Are families with children and extra beds accommodated?',
    a: 'Families are warmly welcomed across all room categories. Complimentary cribs for infants and rollaway beds for older children can be requested ahead of check-in.',
  },
  {
    q: 'Can Del’s Hotel host private dinners, weddings, or executive retreats?',
    a: 'Yes. Both the lantern-lit river terrace and our private dining salon inside Del’s Grill & Restaurant can be reserved for intimate celebrations, rehearsals, and corporate gatherings up to 80 guests.',
  },
];

interface HotelSectionsProps {
  onScrollToSuites: () => void;
  onScrollToTop: () => void;
}

export function HotelSections({
  onScrollToSuites,
  onScrollToTop,
}: HotelSectionsProps) {
  // Dining reservation modal state
  const [tableModalOpen, setTableModalOpen] = useState(false);
  const [tableDate, setTableDate] = useState('2026-12-28');
  const [tableTime, setTableTime] = useState('19:30');
  const [tableGuests, setTableGuests] = useState(2);
  const [tableName, setTableName] = useState('');
  const [tableEmail, setTableEmail] = useState('');
  const [tableBooked, setTableBooked] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState<ReviewItem[]>(INITIAL_REVIEWS);
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [newReviewer, setNewReviewer] = useState('');
  const [newStay, setNewStay] = useState('Room 219 — Sapphire Loft Suite');
  const [newRating, setNewRating] = useState(5);
  const [newQuote, setNewQuote] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // FAQ state
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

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
    const item: ReviewItem = {
      id: Date.now(),
      name: newReviewer.trim(),
      stay: newStay,
      date: 'December 2026',
      rating: newRating,
      quote: newQuote.trim(),
      avatar: AVATARS[reviews.length % AVATARS.length],
    };
    setReviews((prev) => [item, ...prev]);
    setNewReviewer('');
    setNewQuote('');
    setNewRating(5);
    setReviewSubmitted(true);
    setReviewFormOpen(false);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.includes('@') || !contactMessage.trim()) {
      setContactError('Please enter your name, a valid email address, and your message.');
      return;
    }
    setContactError('');
    setContactSent(true);
    setContactName('');
    setContactEmail('');
    setContactPhone('');
    setContactMessage('');
  };

  const handleTableReserve = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tableName.trim() || !tableEmail.includes('@')) return;
    setTableBooked(true);
  };

  const handleRequestQuote = (topic: string) => {
    setContactSent(false);
    setContactTopic('Private Events & Weddings');
    setContactMessage(`Hi Del's Hotel, I would like a quote for the ${topic}.`);
    document.getElementById('contact')?.scrollIntoView({behavior: 'smooth'});
  };

  const sidePad = {
    paddingLeft: 'clamp(20px, 9.5vw, 170px)',
    paddingRight: 'clamp(20px, 9.5vw, 170px)',
  };

  return (
    <>
      {/* ───────── ABOUT & DEL'S GRILL & RESTAURANT ───────── */}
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
                  src={LOGO_URL}
                  alt="Del's Hotel Grill & Restaurant"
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
                Del&apos;s Hotel Grill &amp; Restaurant
              </h2>

              <p className="mt-4 max-w-xl text-[15px] leading-[1.7] text-[#5c5156]">
                Welcome to Del&apos;s—where unhurried hospitality meets open-flame coastal
                and regional grilling. Dine beside the lantern-lit terrace as the sky turns
                peach and mauve over the water, paired with small-batch cocktails and warm
                table-side service from dawn breakfast through late supper.
              </p>

              {/* Highlights row */}
              <div className="mt-6 grid grid-cols-3 gap-4 border-y border-[#1d1a1c]/10 py-5">
                <div>
                  <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#1d1a1c]">
                    <Flame size={15} strokeWidth={1.7} className="text-[#c98718]" />
                    <span>Open Grill</span>
                  </div>
                  <p className="mt-1 text-[12px] text-[#5c5156]">
                    Wood-fired seafood &amp; aged cuts
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#1d1a1c]">
                    <UtensilsCrossed size={15} strokeWidth={1.7} className="text-[#c98718]" />
                    <span>All-Day Table</span>
                  </div>
                  <p className="mt-1 text-[12px] text-[#5c5156]">
                    Breakfast, lunch &amp; sunset dinner
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#1d1a1c]">
                    <Wine size={15} strokeWidth={1.7} className="text-[#c98718]" />
                    <span>Terrace Bar</span>
                  </div>
                  <p className="mt-1 text-[12px] text-[#5c5156]">
                    Cellar wines &amp; craft aperitifs
                  </p>
                </div>
              </div>

              {/* Signature dishes list */}
              <div className="mt-7 space-y-3.5">
                {SIGNATURE_MENU.map((dish) => (
                  <div
                    key={dish.name}
                    className="flex items-baseline justify-between gap-4 border-b border-[#1d1a1c]/8 pb-3"
                  >
                    <div>
                      <h3 className="text-[15px] font-semibold text-[#1d1a1c]">
                        {dish.name}
                      </h3>
                      <p className="mt-0.5 text-[13px] text-[#5c5156]">{dish.desc}</p>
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
                  setTableModalOpen(true);
                }}
                className="rounded-full bg-[#f39419] px-7 py-3 text-[14.5px] font-semibold text-white shadow-[0_10px_24px_rgba(243,148,25,0.28)] transition-all hover:brightness-105"
              >
                Reserve a Table
              </button>
              <span className="flex items-center gap-1.5 text-[13px] text-[#5c5156]">
                <Clock size={14} strokeWidth={1.7} />
                Daily 6:30 AM – 11:00 PM
              </span>
            </div>
          </div>

          {/* Right photography collage */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 overflow-hidden rounded-[16px] shadow-[0_16px_40px_rgba(110,60,50,0.16)]">
              <img
                src={DINING_PHOTOS.main}
                alt="Del's Hotel Grill & Restaurant lantern-lit riverfront terrace"
                referrerPolicy="no-referrer"
                className="h-[280px] w-full object-cover transition-transform duration-700 hover:scale-105 sm:h-[320px]"
              />
            </div>
            <div className="overflow-hidden rounded-[14px] shadow-[0_12px_30px_rgba(110,60,50,0.14)]">
              <img
                src={DINING_PHOTOS.lounge}
                alt="Warm teak interior lounge at Del's Hotel"
                referrerPolicy="no-referrer"
                className="h-[190px] w-full object-cover transition-transform duration-700 hover:scale-105 sm:h-[220px]"
              />
            </div>
            <div className="overflow-hidden rounded-[18px] border border-white/50 shadow-[0_14px_34px_rgba(88,42,58,0.16)]">
              <img
                src={DINING_PHOTOS.terrace}
                alt="Evening balcony view at Del's Hotel"
                referrerPolicy="no-referrer"
                className="h-[190px] w-full object-cover transition-transform duration-700 hover:scale-105 sm:h-[220px]"
              />
            </div>
          </div>
        </div>
        </ImmersiveReveal>
      </section>

      <HotelExtras onRequestQuote={handleRequestQuote} />

      {/* ───────── POSITIVE GUEST REVIEWS ───────── */}
      <section
        id="reviews"
        className="relative z-[10] border-t border-white/35 py-24"
        style={sidePad}
      >
        <ImmersiveReveal className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2
              className="font-gilda font-normal text-[#1d1a1c]"
              style={{ fontSize: 'clamp(26px, 2.5vw, 38px)', textWrap: 'balance' }}
            >
              Loved by Our Guests
            </h2>
            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[14px] text-[#5c5156]">
              <div className="flex items-center gap-0.5" aria-label="5 out of 5 stars">
                {[0, 1, 2, 3, 4].map((s) => (
                  <Star key={s} size={14} strokeWidth={0} fill="#f7c325" color="#f7c325" />
                ))}
              </div>
              <span className="font-semibold text-[#1d1a1c] tabular-nums">4.9 / 5</span>
              <span aria-hidden="true">·</span>
              <span>Based on {reviews.length * 64 + 12} verified stays at Del&apos;s Hotel</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setReviewSubmitted(false);
              setReviewFormOpen((o) => !o);
            }}
            className="rounded-full border-[1.4px] border-[#1d1a1c] px-5 py-2 text-[13.5px] font-medium text-[#1d1a1c] transition-colors hover:bg-[#1d1a1c] hover:text-white whitespace-nowrap"
          >
            {reviewFormOpen ? 'Cancel' : 'Write a Review'}
          </button>
        </ImmersiveReveal>

        {reviewSubmitted && (
          <div className="mb-8 flex items-center gap-2 rounded-xl bg-[#e7f6ee] px-4 py-3 text-[13.5px] font-medium text-[#186940]">
            <Check size={16} />
            <span>Thank you for sharing your experience at Del&apos;s Hotel.</span>
          </div>
        )}

        {reviewFormOpen && (
          <form
            onSubmit={handleReviewSubmit}
            className="popover-drop glass-panel-strong mb-10 rounded-[22px] p-6"
          >
            <h3 className="font-gilda text-[22px] text-[#1d1a1c]">
              Share Your Stay at Del&apos;s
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
                <option>Room 219 — Sapphire Loft Suite</option>
                <option>Room 231 — Gold Loft Suite</option>
                <option>Deluxe Amber Queen</option>
                <option>Premier Taupe Deluxe</option>
                <option>Deluxe Rose Queen</option>
                <option>Premier Turquoise Deluxe</option>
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
              placeholder="What made your stay or dinner at Del's Hotel memorable?"
              className="mt-4 w-full resize-none rounded-xl border border-[#1d1a1c]/15 px-4 py-3 text-[14px] outline-none focus:border-[#1d1a1c]"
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
            <article
              className="glass-card flex h-full flex-col justify-between rounded-[22px] p-7 hover:-translate-y-1"
            >
              <div>
                <div className="flex items-center gap-0.5" aria-label={`${rev.rating} stars`}>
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
              <div className="mt-6 flex items-center gap-3 pt-4 border-t border-[#1d1a1c]/8">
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

      {/* ───────── FREQUENTLY ASKED QUESTIONS ───────── */}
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
              style={{ fontSize: 'clamp(26px, 2.5vw, 38px)', textWrap: 'balance' }}
            >
              Frequently Asked Questions
            </h2>
            <p className="mt-3 max-w-sm text-[14.5px] leading-[1.68] text-[#5c5156]">
              Everything you need to know before checking in to Del&apos;s Hotel or
              booking a table at our Grill &amp; Restaurant.
            </p>
          </div>

          <div className="glass-panel divide-y divide-[#1d1a1c]/10 rounded-[24px] px-6 sm:px-8">
            {FAQS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.q}>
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

      {/* ───────── GOOGLE MAP & CONTACT FORM ───────── */}
      <section
        id="contact"
        className="relative z-[10] border-t border-white/35 py-24"
        style={sidePad}
      >
        <ImmersiveReveal>
        <div className="mb-10">
          <h2
            className="font-gilda font-normal text-[#1d1a1c]"
            style={{ fontSize: 'clamp(26px, 2.5vw, 38px)', textWrap: 'balance' }}
          >
            Find Us &amp; Get in Touch
          </h2>
          <p className="mt-2 max-w-xl text-[14.5px] leading-[1.65] text-[#5c5156]">
            Explore our riverside setting on the interactive map below or message our
            24-hour concierge directly for reservations, dining, or private events.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-start">
          {/* Left: Interactive Google Map + Concierge contact strip */}
          <div>
            <HotelMap />

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div className="flex items-start gap-2.5 text-[13.5px] text-[#5c5156] sm:col-span-2">
                <MapPin size={16} strokeWidth={1.7} className="mt-0.5 shrink-0 text-[#c98718]" />
                <div>
                  <div className="font-semibold text-[#1d1a1c]">Del&apos;s Hotel Address</div>
                  <div className="leading-relaxed">
                    National Highway, Barangay Karaos, San Francisco, Agusan del Sur,
                    Philippines
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-[13.5px] text-[#5c5156]">
                <Phone size={16} strokeWidth={1.7} className="mt-0.5 shrink-0 text-[#c98718]" />
                <div>
                  <div className="font-semibold text-[#1d1a1c]">Phone Numbers</div>
                  <a
                    href="tel:09488673546"
                    className="block tabular-nums transition-colors hover:text-[#1d1a1c]"
                  >
                    0948 867 3546
                  </a>
                  <a
                    href="tel:09989897155"
                    className="block tabular-nums transition-colors hover:text-[#1d1a1c]"
                  >
                    0998 989 7155
                  </a>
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
                  Thank you for contacting Del&apos;s Hotel. A concierge specialist will
                  reply to your email shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setContactSent(false)}
                  className="mt-4 rounded-full border border-[#186940]/30 px-4 py-1.5 text-[12.5px] font-semibold hover:bg-[#186940] hover:text-white transition-colors"
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="mt-6 flex flex-col gap-3.5">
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
                    className="rounded-xl border border-[#1d1a1c]/15 px-4 py-3 text-[14px] outline-none transition-colors focus:border-[#1d1a1c]"
                  />
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="Email address"
                    className="rounded-xl border border-[#1d1a1c]/15 px-4 py-3 text-[14px] outline-none transition-colors focus:border-[#1d1a1c]"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="Phone (optional)"
                    className="rounded-xl border border-[#1d1a1c]/15 px-4 py-3 text-[14px] outline-none transition-colors focus:border-[#1d1a1c]"
                  />
                  <select
                    value={contactTopic}
                    onChange={(e) => setContactTopic(e.target.value)}
                    className="rounded-xl border border-[#1d1a1c]/15 bg-white px-4 py-3 text-[14px] outline-none transition-colors focus:border-[#1d1a1c]"
                  >
                    <option>Room &amp; Suite Reservation</option>
                    <option>Grill &amp; Restaurant Booking</option>
                    <option>Airport Transfer &amp; Pier</option>
                    <option>Private Events &amp; Weddings</option>
                    <option>General Concierge</option>
                  </select>
                </div>
                <textarea
                  rows={4}
                  required
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="How can our Del's Hotel team help plan your visit?"
                  className="resize-none rounded-xl border border-[#1d1a1c]/15 px-4 py-3 text-[14px] outline-none transition-colors focus:border-[#1d1a1c]"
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
                src={LOGO_URL}
                alt="Del's Hotel official gold emblem"
                className="h-14 w-auto object-contain drop-shadow-[0_2px_6px_rgba(90,55,10,0.2)]"
              />
            </button>
            <p className="mt-3 max-w-xs text-[13.5px] leading-relaxed">
              Luxury riverside suites, tranquil villas, and wood-fired dining crafted for
              memorable stays at Del&apos;s.
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-[14px] font-semibold text-[#1d1a1c]">Explore</h4>
            <ul className="space-y-2 text-[13.5px]">
              <li>
                <button type="button" onClick={onScrollToSuites} className="hover:text-[#1d1a1c]">
                  Suites &amp; Villas
                </button>
              </li>
              <li>
                <a href="#dining" className="hover:text-[#1d1a1c]">
                  Grill &amp; Restaurant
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
              <li>
                <a href="#contact" className="hover:text-[#1d1a1c]">
                  Map &amp; Contact
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-[14px] font-semibold text-[#1d1a1c]">Hours</h4>
            <ul className="space-y-2 text-[13.5px] tabular-nums">
              <li>Front Desk · 24 Hours Daily</li>
              <li>Check-in · From 2:00 PM</li>
              <li>Check-out · Until 12:00 PM</li>
              <li>Breakfast · 6:30 AM – 10:30 AM</li>
              <li>Grill Dinner · 5:30 PM – 11:00 PM</li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-[14px] font-semibold text-[#1d1a1c]">
              Location &amp; Phone
            </h4>
            <ul className="space-y-2 text-[13.5px]">
              <li className="leading-relaxed">
                National Highway, Barangay Karaos, San Francisco, Agusan del Sur,
                Philippines
              </li>
              <li>
                <a
                  href="tel:09488673546"
                  className="tabular-nums hover:text-[#1d1a1c]"
                >
                  0948 867 3546
                </a>
              </li>
              <li>
                <a
                  href="tel:09989897155"
                  className="tabular-nums hover:text-[#1d1a1c]"
                >
                  0998 989 7155
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[#1d1a1c]/10 pt-6 text-[12.5px] text-[#8a7f83] sm:flex-row">
          <span>© 2026 Del&apos;s Hotel — Grill &amp; Restaurant. All rights reserved.</span>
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
        </div>
      </footer>

      {/* ───────── RESERVE A TABLE MODAL ───────── */}
      {tableModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Reserve a table at Del's Grill & Restaurant"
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
              src={LOGO_URL}
              alt="Del's Hotel"
              className="mb-2 h-11 w-auto object-contain"
            />
            <h3 className="font-gilda text-[26px] text-[#1d1a1c]">
              Reserve a Table
            </h3>
            <p className="mt-1 text-[13.5px] text-[#5c5156]">
              Del&apos;s Hotel Grill &amp; Restaurant · Sunset Terrace
            </p>

            {tableBooked ? (
              <div className="mt-6 rounded-xl bg-[#e7f6ee] p-4 text-[14px] text-[#186940]">
                <div className="flex items-center gap-2 font-semibold">
                  <Check size={17} />
                  <span>Table Confirmed</span>
                </div>
                <p className="mt-1 text-[13px] tabular-nums">
                  {tableGuests} guest{tableGuests === 1 ? '' : 's'} on {tableDate} at{' '}
                  {tableTime}. Confirmation sent to {tableEmail}.
                </p>
              </div>
            ) : (
              <form onSubmit={handleTableReserve} className="mt-5 flex flex-col gap-3">
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="date"
                    required
                    value={tableDate}
                    onChange={(e) => setTableDate(e.target.value)}
                    className="rounded-xl border border-[#1d1a1c]/15 px-3 py-2.5 text-[13.5px] outline-none focus:border-[#1d1a1c]"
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
                <div className="flex items-center justify-between rounded-xl border border-[#1d1a1c]/15 px-4 py-2.5">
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
                  className="rounded-xl border border-[#1d1a1c]/15 px-4 py-2.5 text-[14px] outline-none focus:border-[#1d1a1c]"
                />
                <input
                  type="email"
                  required
                  value={tableEmail}
                  onChange={(e) => setTableEmail(e.target.value)}
                  placeholder="Email for confirmation"
                  className="rounded-xl border border-[#1d1a1c]/15 px-4 py-2.5 text-[14px] outline-none focus:border-[#1d1a1c]"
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
