import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

export type GradientThemeId =
  | 'sunset-aurora'
  | 'royal-orchid'
  | 'warm-champagne'
  | 'ocean-dusk';

export type CurrencyCode = 'PHP' | 'USD' | 'EUR';

export interface HeroSlideItem {
  id: number;
  photo: string;
  photoPosition: string;
  titleLines: string[];
  titleSize: string;
  titleLeft: string;
  titleTop: string;
  titleLineHeight: number;
  captionTitle: string;
  captionLocation: string;
  thumb: string;
}

export interface RoomItem {
  id: number;
  name: string;
  area: string;
  district: string;
  price: number; // stored in PHP
  rating: string;
  reviews: number;
  category: string;
  description: string;
  available: boolean;
  photo: string;
}

export interface MenuItem {
  id: string;
  name: string;
  desc: string;
  price: string;
}

export interface DiningContent {
  title: string;
  description: string;
  hours: string;
  photos: {
    main: string;
    lounge: string;
    terrace: string;
  };
  menu: MenuItem[];
}

export interface FeaturedItem {
  id: string;
  tag: string;
  title: string;
  caption: string;
  photo: string;
}

export interface FeaturedContent {
  heading: string;
  description: string;
  items: FeaturedItem[];
}

export interface ClienteleItem {
  id: string;
  acronym: string;
  name: string;
  logo: string;
}

export interface ReviewItem {
  id: number;
  name: string;
  stay: string;
  date: string;
  rating: number;
  quote: string;
  avatar: string;
}

export interface FaqItem {
  id: string;
  q: string;
  a: string;
}

export type BookingType = 'room' | 'dining';
export type BookingStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Checked In'
  | 'Completed'
  | 'Cancelled';

export interface BookingRecord {
  id: string;
  type: BookingType;
  guestName: string;
  email: string;
  phone: string;
  itemName: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalAmount: number; // stored in PHP
  status: BookingStatus;
  createdAt: string;
  notes?: string;
}

export type InquiryStatus = 'New' | 'Replied' | 'Resolved';

export interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface SectionVisibility {
  hero: boolean;
  stays: boolean;
  featured: boolean;
  dining: boolean;
  policies: boolean;
  amenities: boolean;
  events: boolean;
  clientele: boolean;
  reviews: boolean;
  faqs: boolean;
  contact: boolean;
  liveChat: boolean;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  logoUrl: string;
  address: string;
  phones: string[];
  staysHeading: string;
  reviewsHeading: string;
  faqsHeading: string;
  contactHeading: string;
  footerSummary: string;
  currency: CurrencyCode;
  gradientTheme: GradientThemeId;
  sectionVisibility: SectionVisibility;
}

export interface SiteData {
  settings: SiteSettings;
  heroSlides: HeroSlideItem[];
  rooms: RoomItem[];
  featured: FeaturedContent;
  dining: DiningContent;
  clientele: ClienteleItem[];
  reviews: ReviewItem[];
  faqs: FaqItem[];
  bookings: BookingRecord[];
  inquiries: InquiryRecord[];
  adminPassHash: string;
}

const STORAGE_KEY = 'dels_hotel_cms_v2';
const HASH_SALT = 'dels-hotel-admin-v1:';
const DEFAULT_PASSCODE_VALUE = 'delshotel';

export const DEFAULT_LOGO = '/assets/aistudio/dels-logo-gold_70a255c6.png';

export const CURRENCY_META: Record<
  CurrencyCode,
  {symbol: string; label: string; rateFromPhp: number}
> = {
  PHP: {symbol: '₱', label: 'PHP (₱)', rateFromPhp: 1},
  USD: {symbol: '$', label: 'USD ($)', rateFromPhp: 1 / 56},
  EUR: {symbol: '€', label: 'EUR (€)', rateFromPhp: 1 / 61},
};

export function formatMoney(amountPhp: number, currency: CurrencyCode = 'PHP'): string {
  const meta = CURRENCY_META[currency] || CURRENCY_META.PHP;
  const converted = Math.round(amountPhp * meta.rateFromPhp);
  return `${meta.symbol}${converted.toLocaleString('en-US')}`;
}

export const AVATAR_POOL = [
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005635_2bc44540-0fec-4b94-9f47-722c00c851dd.png&w=120&q=85',
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005635_fee8e948-a5dc-4e86-9ecc-dc8dbce6b660.png&w=120&q=85',
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005635_ce259660-2765-42ee-a5b0-3afee70b11aa.png&w=120&q=85',
];

export const GRADIENT_THEMES: Record<
  GradientThemeId,
  {
    label: string;
    swatch: string;
    canvas: string;
    detailBg: string;
    orbA: string;
    orbB: string;
    orbC: string;
    orbD: string;
  }
> = {
  'sunset-aurora': {
    label: 'Sunset Aurora',
    swatch: 'linear-gradient(135deg, #ffd6b3 0%, #f6bdc6 48%, #cabce4 100%)',
    canvas:
      'radial-gradient(ellipse 92% 72% at 12% 10%, rgba(255, 214, 179, 0.92) 0%, transparent 62%), radial-gradient(ellipse 84% 70% at 88% 18%, rgba(214, 174, 212, 0.78) 0%, transparent 64%), radial-gradient(ellipse 80% 78% at 22% 58%, rgba(246, 189, 198, 0.78) 0%, transparent 62%), radial-gradient(ellipse 88% 68% at 82% 74%, rgba(202, 188, 228, 0.72) 0%, transparent 62%), radial-gradient(ellipse 90% 75% at 48% 96%, rgba(252, 222, 188, 0.92) 0%, transparent 60%), linear-gradient(155deg, #f8dccb 0%, #f0d0d8 32%, #e3cde2 64%, #f7dfd0 100%)',
    detailBg:
      'radial-gradient(ellipse 85% 60% at 10% 6%, rgba(255, 220, 190, 0.92) 0%, transparent 60%), radial-gradient(ellipse 75% 65% at 92% 14%, rgba(216, 182, 216, 0.76) 0%, transparent 62%), radial-gradient(ellipse 80% 65% at 20% 82%, rgba(244, 198, 206, 0.68) 0%, transparent 60%), linear-gradient(160deg, #fae2d3 0%, #f3d7de 38%, #e9d6e7 72%, #fbe8da 100%)',
    orbA: 'radial-gradient(circle at 40% 40%, rgba(255, 196, 138, 0.72) 0%, rgba(248, 168, 134, 0.34) 44%, transparent 72%)',
    orbB: 'radial-gradient(circle at 52% 45%, rgba(196, 146, 206, 0.62) 0%, rgba(226, 162, 190, 0.3) 48%, transparent 74%)',
    orbC: 'radial-gradient(circle at 50% 50%, rgba(250, 166, 184, 0.54) 0%, rgba(255, 202, 174, 0.28) 50%, transparent 74%)',
    orbD: 'radial-gradient(circle at 50% 50%, rgba(182, 168, 228, 0.56) 0%, rgba(228, 188, 212, 0.26) 46%, transparent 72%)',
  },
  'royal-orchid': {
    label: 'Royal Orchid',
    swatch: 'linear-gradient(135deg, #e7c6ff 0%, #f1c0e8 48%, #ffcfd2 100%)',
    canvas:
      'radial-gradient(ellipse 90% 70% at 14% 12%, rgba(214, 186, 250, 0.88) 0%, transparent 60%), radial-gradient(ellipse 84% 70% at 86% 20%, rgba(244, 176, 216, 0.8) 0%, transparent 62%), radial-gradient(ellipse 78% 72% at 24% 66%, rgba(188, 204, 248, 0.72) 0%, transparent 62%), radial-gradient(ellipse 86% 70% at 82% 80%, rgba(250, 198, 208, 0.78) 0%, transparent 60%), linear-gradient(155deg, #e8d8f5 0%, #f2d5e9 42%, #e2dcf5 72%, #f9dee4 100%)',
    detailBg: 'linear-gradient(155deg, #efe4f9 0%, #f6dfee 45%, #e8e3f7 100%)',
    orbA: 'radial-gradient(circle at 40% 40%, rgba(196, 152, 248, 0.68) 0%, rgba(224, 178, 246, 0.28) 48%, transparent 72%)',
    orbB: 'radial-gradient(circle at 52% 45%, rgba(244, 148, 202, 0.6) 0%, rgba(248, 192, 216, 0.28) 48%, transparent 74%)',
    orbC: 'radial-gradient(circle at 50% 50%, rgba(168, 188, 248, 0.52) 0%, rgba(216, 204, 248, 0.24) 50%, transparent 74%)',
    orbD: 'radial-gradient(circle at 50% 50%, rgba(252, 188, 198, 0.56) 0%, transparent 72%)',
  },
  'warm-champagne': {
    label: 'Warm Champagne',
    swatch: 'linear-gradient(135deg, #fce5b8 0%, #f5d4b6 48%, #ebd2c5 100%)',
    canvas:
      'radial-gradient(ellipse 90% 72% at 12% 8%, rgba(255, 224, 168, 0.9) 0%, transparent 62%), radial-gradient(ellipse 84% 70% at 88% 18%, rgba(242, 202, 168, 0.78) 0%, transparent 62%), radial-gradient(ellipse 80% 76% at 24% 62%, rgba(248, 214, 188, 0.8) 0%, transparent 62%), radial-gradient(ellipse 86% 68% at 82% 80%, rgba(232, 198, 178, 0.74) 0%, transparent 60%), linear-gradient(155deg, #fbf0dc 0%, #f6dfcb 40%, #f0d7cb 74%, #faeada 100%)',
    detailBg: 'linear-gradient(155deg, #fcf4e4 0%, #f8e5d4 45%, #f5dfd4 100%)',
    orbA: 'radial-gradient(circle at 40% 40%, rgba(248, 206, 128, 0.68) 0%, rgba(244, 188, 128, 0.28) 46%, transparent 72%)',
    orbB: 'radial-gradient(circle at 52% 45%, rgba(236, 176, 138, 0.56) 0%, transparent 74%)',
    orbC: 'radial-gradient(circle at 50% 50%, rgba(252, 222, 176, 0.62) 0%, transparent 74%)',
    orbD: 'radial-gradient(circle at 50% 50%, rgba(226, 182, 162, 0.48) 0%, transparent 72%)',
  },
  'ocean-dusk': {
    label: 'Ocean Dusk',
    swatch: 'linear-gradient(135deg, #b8dce8 0%, #d8cde8 52%, #f4c8d0 100%)',
    canvas:
      'radial-gradient(ellipse 92% 72% at 12% 10%, rgba(182, 222, 236, 0.88) 0%, transparent 62%), radial-gradient(ellipse 84% 70% at 88% 18%, rgba(206, 190, 234, 0.78) 0%, transparent 64%), radial-gradient(ellipse 80% 76% at 22% 60%, rgba(246, 200, 208, 0.72) 0%, transparent 62%), radial-gradient(ellipse 88% 68% at 82% 76%, rgba(176, 212, 228, 0.74) 0%, transparent 62%), linear-gradient(155deg, #d6eaf0 0%, #e1dcef 38%, #f2d8de 72%, #d9e8f0 100%)',
    detailBg: 'linear-gradient(155deg, #e0eff4 0%, #e8e4f3 48%, #f5dfe4 100%)',
    orbA: 'radial-gradient(circle at 40% 40%, rgba(126, 206, 228, 0.56) 0%, transparent 72%)',
    orbB: 'radial-gradient(circle at 52% 45%, rgba(184, 168, 228, 0.58) 0%, transparent 74%)',
    orbC: 'radial-gradient(circle at 50% 50%, rgba(244, 182, 194, 0.48) 0%, transparent 74%)',
    orbD: 'radial-gradient(circle at 50% 50%, rgba(146, 196, 224, 0.52) 0%, transparent 72%)',
  },
};

export function sanitizeImageUrl(raw: string, fallback = ''): string {
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/assets/') || trimmed.startsWith('./assets/')) return trimmed;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export async function hashAdminPasscode(passcode: string): Promise<string> {
  const input = `${HASH_SALT}${passcode}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv-${(h >>> 0).toString(16)}`;
}

export function createDefaultSiteData(): SiteData {
  return {
    settings: {
      brandName: "Del's Hotel",
      tagline: 'Grill & Restaurant',
      logoUrl: DEFAULT_LOGO,
      address:
        'National Highway, Barangay Karaos, San Francisco, Agusan del Sur, Philippines',
      phones: ['0948 867 3546', '0998 989 7155'],
      staysHeading: 'Recomended Places to Stay',
      reviewsHeading: 'Loved by Our Guests',
      faqsHeading: 'Frequently Asked Questions',
      contactHeading: 'Find Us & Get in Touch',
      footerSummary:
        'At DELS HOTEL, we believe that every guest deserves exceptional hospitality, comfort, and a memorable experience. From your arrival to your departure, our goal is to make you feel welcomed, valued, and right at home.',
      currency: 'PHP',
      gradientTheme: 'sunset-aurora',
      sectionVisibility: {
        hero: true,
        stays: true,
        featured: true,
        dining: true,
        policies: true,
        amenities: true,
        events: true,
        clientele: true,
        reviews: true,
        faqs: true,
        contact: true,
        liveChat: true,
      },
    },
    heroSlides: [
      {
        id: 0,
        photo: '/assets/aistudio/hero-wallpaper_0c16233f.webp',
        photoPosition: 'center 52%',
        titleLines: ['Welcome', "To Del's"],
        titleSize: '10.2vw',
        titleLeft: '2.6vw',
        titleTop: '11vh',
        titleLineHeight: 0.92,
        captionTitle: "Del's Hotel",
        captionLocation: 'Grill & Restaurant',
        thumb: '/assets/aistudio/hero-wallpaper_0c16233f.webp',
      },
      {
        id: 1,
        photo:
          'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_2a7781a6-ffd1-48f1-bb19-051b67063047.png&w=2400&q=85',
        photoPosition: 'center 42%',
        titleLines: ['Welcome to', 'The Sanctuary'],
        titleSize: '10.2vw',
        titleLeft: '2.6vw',
        titleTop: '11vh',
        titleLineHeight: 0.92,
        captionTitle: 'Sunset Suites',
        captionLocation: "Del's Hotel",
        thumb:
          'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_2697af01-b81b-4c9e-bb4f-7200cb1aa1e8.png&w=400&q=85',
      },
      {
        id: 2,
        photo:
          'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_73725010-6ca6-46d8-a732-fc33275a02e0.png&w=2400&q=85',
        photoPosition: 'center 38%',
        titleLines: ['Welcome', "To Del's"],
        titleSize: '10.2vw',
        titleLeft: '2.6vw',
        titleTop: '11vh',
        titleLineHeight: 0.92,
        captionTitle: 'Grill & Restaurant',
        captionLocation: "Del's Hotel",
        thumb:
          'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_e2768ec3-714b-47bc-b03e-4fc6794d5dd9.png&w=400&q=85',
      },
    ],
    rooms: [
      {
        id: 1,
        name: 'Room 219 — Sapphire Loft Suite',
        area: "Loft Suites, Del's Hotel",
        district: 'Loft Suites',
        price: 3800,
        rating: '4,9',
        reviews: 142,
        category: 'Loft Suites',
        description:
          'Signature duplex loft featuring a deep blue-and-gold marble wall, crystal chandelier, staircase shelving, and upper sleeping loft.',
        available: true,
        photo: '/assets/aistudio/premium-room-loft-blue_65d0019d.jpg',
      },
      {
        id: 2,
        name: 'Room 231 — Gold Loft Suite',
        area: "Loft Suites, Del's Hotel",
        district: 'Loft Suites',
        price: 4200,
        rating: '4,9',
        reviews: 136,
        category: 'Loft Suites',
        description:
          'Warm marble-clad family loft with a tiered gold crystal chandelier, built-in staircase storage, cream tufted bed, and upper loft.',
        available: true,
        photo: '/assets/aistudio/premium-room-suite-gold_08dc1262.jpg',
      },
      {
        id: 3,
        name: 'Deluxe Amber Queen',
        area: "Deluxe Wing, Del's Hotel",
        district: 'Deluxe Wing',
        price: 2500,
        rating: '4,8',
        reviews: 128,
        category: 'Deluxe Rooms',
        description:
          'Cozy warm-wood ceiling queen room with crystal chandelier, veined marble walls, blackout drapes, smart TV, and split AC.',
        available: true,
        photo: '/assets/aistudio/premium-room-deluxe-emerald_5d092cc9.jpg',
      },
      {
        id: 4,
        name: 'Premier Taupe Deluxe',
        area: "Deluxe Wing, Del's Hotel",
        district: 'Deluxe Wing',
        price: 2700,
        rating: '4,8',
        reviews: 119,
        category: 'Deluxe Rooms',
        description:
          'Contemporary scalloped taupe bed framed beneath a glowing ring LED chandelier, open closet shelving, and marble accent wall.',
        available: true,
        photo: '/assets/aistudio/premium-room-deluxe-tan_51d7d42c.jpg',
      },
      {
        id: 5,
        name: 'Deluxe Rose Queen',
        area: "Premier Floor, Del's Hotel",
        district: 'Premier Floor',
        price: 2600,
        rating: '4,9',
        reviews: 124,
        category: 'Deluxe Rooms',
        description:
          'Plush dusty-rose tufted queen bed paired with gold-veined slate marble, ambient wardrobe lighting, and warm wood accents.',
        available: true,
        photo: '/assets/aistudio/premium-room-pink_20a0dff9.jpg',
      },
      {
        id: 6,
        name: 'Premier Turquoise Deluxe',
        area: "Premier Floor, Del's Hotel",
        district: 'Premier Floor',
        price: 2900,
        rating: '4,9',
        reviews: 131,
        category: 'Deluxe Rooms',
        description:
          'Vibrant turquoise tufted bedset with abstract ocean-blue marble backdrop, ring LED chandelier, and backlit open closet.',
        available: true,
        photo: '/assets/aistudio/premium-room-turquoise_428cb31d.jpg',
      },
    ],
    featured: {
      heading: "Inside Del's Hotel: Events, Pool Pavilion & Celebrations",
      description:
        "More than a restful stay along the National Highway, Del's Hotel brings together Agusan del Sur's signature outdoor pool pavilion, floral-canopy poolside bar, and fully dressed function halls—trusted for provincial forums, agency seminars, banquets, and unforgettable private parties.",
      items: [
        {
          id: 'ft-1',
          tag: 'Pool Pavilion',
          title: "Del's Hotel Pool Pavilion",
          caption:
            'Sunlit adult and kiddie pools framed by tropical greenery, shaded gazebo seating, and direct access to our pavilion lounge.',
          photo: '/assets/aistudio/pool-pavilion_0aaba4b6.jpg',
        },
        {
          id: 'ft-2',
          tag: 'Grand Exterior',
          title: "Del's Hotel Grill & Restaurant",
          caption:
            'Modern facade welcoming guests along the National Highway with spacious parking, poolside dining, and dedicated function halls.',
          photo: '/assets/aistudio/hero-wallpaper_0c16233f.webp',
        },
        {
          id: 'ft-3',
          tag: 'Conferences & Forums',
          title: 'Provincial Product Accounts Forum',
          caption:
            'Full stage styling with gold Chiavari chairs, floral table runners, crisp linen head tables, and welcoming hospitality for regional leaders.',
          photo: '/assets/aistudio/forum-dissemination_14c0404b.jpg',
        },
        {
          id: 'ft-4',
          tag: 'Seminar Ready',
          title: 'Chandelier Plenary Function Hall',
          caption:
            'Acoustically comfortable setup equipped with podium, projection screen, high-speed Wi-Fi, and seamless catering service.',
          photo: '/assets/aistudio/premium-room-deluxe-tan_51d7d42c.jpg',
        },
        {
          id: 'ft-5',
          tag: 'Banquets & Parties',
          title: 'Red & Gold Reception Hall',
          caption:
            'Round-table banquet layout tailored for corporate dinners, anniversaries, graduations, and intimate family celebrations.',
          photo: '/assets/aistudio/function-hall_2ff1cd61.jpg',
        },
      ],
    },
    dining: {
      title: "Del's Hotel Grill & Restaurant",
      description:
        "Welcome to Del's—where unhurried hospitality meets open-flame coastal and regional grilling. Dine beside the lantern-lit terrace as the sky turns peach and mauve, paired with refreshing drinks and warm table-side service from dawn breakfast through late supper.",
      hours: 'Daily 6:30 AM – 11:00 PM',
      photos: {
        main: '/assets/aistudio/hero-wallpaper_0c16233f.webp',
        lounge: '/assets/aistudio/pool-pavilion_0aaba4b6.jpg',
        terrace: '/assets/aistudio/function-hall_2ff1cd61.jpg',
      },
      menu: [
        {
          id: 'm1',
          name: 'Char-Grilled River Prawns',
          desc: 'Garlic butter, calamansi glaze, toasted herb rice',
          price: '₱680',
        },
        {
          id: 'm2',
          name: 'Tamarind Smoked Short Ribs',
          desc: 'Slow-braised beef ribs, savory reduction, pickled shallots',
          price: '₱890',
        },
        {
          id: 'm3',
          name: 'Flame-Seared Sea Bass',
          desc: 'Lemongrass crust, green mango relish, coconut emulsion',
          price: '₱720',
        },
        {
          id: 'm4',
          name: 'Sunset Grill Platter for Two',
          desc: 'Seafood medley, spiced skewers, charred corn & dipping sauces',
          price: '₱1,450',
        },
      ],
    },
    clientele: [
      {id: 'c1', acronym: 'ATI', name: 'Agricultural Training Institute', logo: '/assets/aistudio/ati_85a1fa9d.jpg'},
      {id: 'c2', acronym: 'CDA', name: 'Cooperative Development Authority', logo: '/assets/aistudio/cda_7a962d6e.png'},
      {id: 'c3', acronym: 'DA', name: 'Department of Agriculture', logo: '/assets/aistudio/da_b566ec2f.jpg'},
      {id: 'c4', acronym: 'DENR', name: 'Dept. of Environment & Natural Resources', logo: '/assets/aistudio/denr_31f1a12b.jpg'},
      {id: 'c5', acronym: 'DepEd', name: 'Department of Education', logo: '/assets/aistudio/deped_990789d1.jpg'},
      {id: 'c6', acronym: 'DOH', name: 'Department of Health', logo: '/assets/aistudio/doh_aea94670.png'},
      {id: 'c7', acronym: 'DPWH', name: 'Dept. of Public Works & Highways', logo: '/assets/aistudio/dpwh_a41c50ea.png'},
      {id: 'c8', acronym: 'DTI', name: 'Department of Trade and Industry', logo: '/assets/aistudio/dti_bf382248.webp'},
      {id: 'c9', acronym: 'Palawan', name: 'Palawan Pawnshop · Express', logo: '/assets/aistudio/palawan-pawnshop_2ecdb4fa.jpg'},
      {id: 'c10', acronym: 'PNP', name: 'Philippine National Police', logo: '/assets/aistudio/Philippine_National_Police_seal.svg_8dadbd91.webp'},
      {id: 'c11', acronym: 'PNU', name: 'Philippine Normal University', logo: '/assets/aistudio/pnu_e782b4f9.webp'},
      {id: 'c12', acronym: 'PSA', name: 'Philippine Statistics Authority', logo: '/assets/aistudio/psa_c0bc53a8.webp'},
    ],
    reviews: [
      {
        id: 1,
        name: 'Hannah Lindqvist',
        stay: 'Room 219 — Sapphire Loft Suite',
        date: 'November 2026',
        rating: 5,
        quote:
          "Room 219 blew us away—the blue marble wall, warm wood ceiling, and loft layout gave our family so much space. Dinner at Del's Grill & Restaurant was the highlight of our stay.",
        avatar: AVATAR_POOL[0],
      },
      {
        id: 2,
        name: 'Marcus Delaney',
        stay: 'Room 231 — Gold Loft Suite',
        date: 'October 2026',
        rating: 5,
        quote:
          'Immaculate loft suite, tiered gold chandelier, and whisper-quiet beds. Easy access along the National Highway with genuinely warm front desk hospitality.',
        avatar: AVATAR_POOL[1],
      },
      {
        id: 3,
        name: 'Nadia Chen',
        stay: 'Deluxe Rose Queen',
        date: 'September 2026',
        rating: 5,
        quote:
          "We came for a quiet anniversary weekend and stayed an extra two nights. The plush rose suite and lantern-lit dinner table made Del's feel like our own hidden sanctuary.",
        avatar: AVATAR_POOL[2],
      },
      {
        id: 4,
        name: 'Thomas Alverez',
        stay: 'Premier Turquoise Deluxe',
        date: 'August 2026',
        rating: 5,
        quote:
          "Seamless check-in, spotless modern room, and an incredible breakfast spread included each morning. I have already recommended Del's Hotel to three colleagues.",
        avatar: AVATAR_POOL[1],
      },
    ],
    faqs: [
      {
        id: 'f1',
        q: 'What are the check-in and check-out times at Del’s Hotel?',
        a: 'Standard check-in begins at 2:00 PM and check-out is at 12:00 PM noon. Early check-in and late check-out are happily arranged whenever availability permits.',
      },
      {
        id: 'f2',
        q: 'Is breakfast included, and what are Del’s Grill & Restaurant hours?',
        a: 'All room and suite stays include daily breakfast from 6:30 AM to 10:30 AM. Del’s Grill & Restaurant serves lunch from 12:00 PM to 3:00 PM and dinner from 5:30 PM to 11:00 PM.',
      },
      {
        id: 'f3',
        q: 'How much are your Pool Pavilion party packages?',
        a: 'Exclusive Pool Party packages start at ₱8,000, including 3 main dishes (fish, pork, vegetables), noodle dish, desserts, fresh fruits, drinks, and kakanin. Message our front desk to customize.',
      },
      {
        id: 'f4',
        q: 'What is your cancellation and modification policy?',
        a: 'Flexible reservations may be modified or canceled free of charge up to 48 hours before arrival. For peak dates or seminar blocks, our front desk confirms exact terms prior to payment.',
      },
      {
        id: 'f5',
        q: 'Do you host seminars, forums, and government trainings?',
        a: 'Yes! Del’s Hotel hosts regional forums, seminars, banquets, and trainings with podium, AV screen, catering, rooms, and official BIR receipts.',
      },
    ],
    bookings: [
      {
        id: 'DL-2401',
        type: 'room',
        guestName: 'Maria Santos',
        email: 'maria.santos@email.com',
        phone: '0917 552 8821',
        itemName: 'Room 219 — Sapphire Loft Suite',
        checkIn: '2026-12-28',
        checkOut: '2026-12-30',
        guests: 4,
        totalAmount: 7600,
        status: 'Checked In',
        createdAt: '2026-12-26',
        notes: 'Early arrival requested',
      },
      {
        id: 'DL-2402',
        type: 'room',
        guestName: 'Carlos Mendoza',
        email: 'c.mendoza@agency.ph',
        phone: '0928 441 1903',
        itemName: 'Room 231 — Gold Loft Suite',
        checkIn: '2026-12-29',
        checkOut: '2027-01-01',
        guests: 3,
        totalAmount: 12600,
        status: 'Confirmed',
        createdAt: '2026-12-27',
        notes: 'Official receipt requested',
      },
      {
        id: 'DL-2403',
        type: 'dining',
        guestName: 'Hannah Lindqvist',
        email: 'hannah.l@mail.com',
        phone: '0919 882 3402',
        itemName: 'Pool Pavilion Party Package',
        checkIn: '2026-12-28',
        checkOut: '18:00',
        guests: 12,
        totalAmount: 8000,
        status: 'Confirmed',
        createdAt: '2026-12-27',
        notes: 'Family celebration',
      },
      {
        id: 'DL-2404',
        type: 'room',
        guestName: 'Josephine Reyes',
        email: 'j.reyes@email.com',
        phone: '0948 112 7730',
        itemName: 'Premier Turquoise Deluxe',
        checkIn: '2026-12-30',
        checkOut: '2027-01-02',
        guests: 2,
        totalAmount: 8700,
        status: 'Pending',
        createdAt: '2026-12-27',
      },
    ],
    inquiries: [
      {
        id: 'INQ-901',
        name: 'Engr. Ramon Villanueva',
        email: 'rvillanueva@dpwh-region.ph',
        phone: '0918 773 4120',
        topic: 'Private Events & Weddings',
        message: 'Requesting quotation for a 3-day seminar for 45 participants including meals and 15 rooms.',
        status: 'New',
        createdAt: '2026-12-27',
      },
      {
        id: 'INQ-902',
        name: 'Clarissa Gomez',
        email: 'clarissa.g@mail.com',
        phone: '0998 302 9184',
        topic: 'Room & Suite Reservation',
        message: 'Checking availability for Room 219 and Room 231 together for New Year weekend.',
        status: 'Replied',
        createdAt: '2026-12-26',
      },
    ],
    adminPassHash: '',
  };
}

interface SiteContextValue {
  data: SiteData;
  isAdmin: boolean;
  adminLoginOpen: boolean;
  adminPanelOpen: boolean;
  setAdminLoginOpen: (open: boolean) => void;
  setAdminPanelOpen: (open: boolean) => void;
  verifyAndLogin: (passcode: string) => Promise<boolean>;
  logoutAdmin: () => void;
  changeAdminPasscode: (newPasscode: string) => Promise<void>;
  updateSettings: (patch: Partial<SiteSettings>) => void;
  updateSectionVisibility: (key: keyof SectionVisibility, visible: boolean) => void;
  updateHeroSlide: (id: number, patch: Partial<HeroSlideItem>) => void;
  addRoom: (room: Omit<RoomItem, 'id'>) => void;
  updateRoom: (id: number, patch: Partial<RoomItem>) => void;
  deleteRoom: (id: number) => void;
  updateFeatured: (patch: Partial<FeaturedContent>) => void;
  updateFeaturedItem: (id: string, patch: Partial<FeaturedItem>) => void;
  addFeaturedItem: (item: Omit<FeaturedItem, 'id'>) => void;
  deleteFeaturedItem: (id: string) => void;
  updateDining: (patch: Partial<DiningContent>) => void;
  addClientele: (item: Omit<ClienteleItem, 'id'>) => void;
  updateClientele: (id: string, patch: Partial<ClienteleItem>) => void;
  deleteClientele: (id: string) => void;
  addReview: (review: Omit<ReviewItem, 'id'>) => void;
  updateReview: (id: number, patch: Partial<ReviewItem>) => void;
  deleteReview: (id: number) => void;
  addFaq: (faq: Omit<FaqItem, 'id'>) => void;
  updateFaq: (id: string, patch: Partial<FaqItem>) => void;
  deleteFaq: (id: string) => void;
  addBooking: (booking: Omit<BookingRecord, 'id' | 'createdAt'>) => BookingRecord;
  updateBookingStatus: (id: string, status: BookingStatus) => void;
  deleteBooking: (id: string) => void;
  addInquiry: (inquiry: Omit<InquiryRecord, 'id' | 'createdAt' | 'status'>) => InquiryRecord;
  updateInquiryStatus: (id: string, status: InquiryStatus) => void;
  deleteInquiry: (id: string) => void;
  resetAllData: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue | null>(null);

function loadInitialData(): SiteData {
  const defaults = createDefaultSiteData();
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<SiteData>;
    const migratedSlides = (parsed.heroSlides || defaults.heroSlides).map((s) => {
      const isSingleWelcome =
        s.titleLines.length === 1 &&
        s.titleLines[0].toLowerCase() === "welcome to del's";
      const useHeroWallpaper =
        s.id === 0 && s.photo.includes('images.higgs.ai');
      if (!isSingleWelcome && !useHeroWallpaper) return s;
      return {
        ...s,
        photo: useHeroWallpaper
          ? '/assets/aistudio/hero-wallpaper_0c16233f.webp'
          : s.photo,
        thumb: useHeroWallpaper
          ? '/assets/aistudio/hero-wallpaper_0c16233f.webp'
          : s.thumb,
        titleLines: isSingleWelcome ? ['Welcome', "To Del's"] : s.titleLines,
        titleSize: isSingleWelcome ? '10.2vw' : s.titleSize,
        titleLineHeight: isSingleWelcome ? 0.92 : s.titleLineHeight,
      };
    });
    const parsedDiningPhotos = parsed.dining?.photos;
    const isOldDiningPhotos =
      !parsedDiningPhotos || parsedDiningPhotos.main.includes('images.higgs.ai');
    const migratedFeaturedItems = (parsed.featured?.items || defaults.featured.items).map(
      (item) => {
        if (item.id === 'ft-1' && item.photo.includes('premium-room-turquoise')) {
          return {...item, photo: '/assets/aistudio/pool-pavilion_0aaba4b6.jpg'};
        }
        if (item.id === 'ft-2' && item.photo.includes('premium-room-loft-blue')) {
          return {
            ...item,
            tag: 'Grand Exterior',
            title: "Del's Hotel Grill & Restaurant",
            caption:
              'Modern facade welcoming guests along the National Highway with spacious parking, poolside dining, and dedicated function halls.',
            photo: '/assets/aistudio/hero-wallpaper_0c16233f.webp',
          };
        }
        if (item.id === 'ft-3' && item.photo.includes('premium-room-suite-gold')) {
          return {...item, photo: '/assets/aistudio/forum-dissemination_14c0404b.jpg'};
        }
        if (item.id === 'ft-5' && item.photo.includes('premium-room-pink')) {
          return {...item, photo: '/assets/aistudio/function-hall_2ff1cd61.jpg'};
        }
        return item;
      }
    );
    return {
      ...defaults,
      ...parsed,
      heroSlides: migratedSlides,
      settings: {
        ...defaults.settings,
        ...(parsed.settings || {}),
        footerSummary:
          !parsed.settings?.footerSummary ||
          parsed.settings.footerSummary.includes('crafted for memorable stays')
            ? defaults.settings.footerSummary
            : parsed.settings.footerSummary,
        sectionVisibility: {
          ...defaults.settings.sectionVisibility,
          ...(parsed.settings?.sectionVisibility || {}),
        },
      },
      featured: {
        ...defaults.featured,
        ...(parsed.featured || {}),
        items: migratedFeaturedItems,
      },
      dining: {
        ...defaults.dining,
        ...(parsed.dining || {}),
        photos: isOldDiningPhotos
          ? defaults.dining.photos
          : {
              ...defaults.dining.photos,
              ...parsedDiningPhotos,
            },
      },
    };
  } catch {
    return defaults;
  }
}

export function SiteProvider({children}: {children: React.ReactNode}) {
  const [data, setData] = useState<SiteData>(loadInitialData);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminLoginOpen, setAdminLoginOpen] = useState(false);
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);

  useEffect(() => {
    if (!data.adminPassHash) {
      hashAdminPasscode(DEFAULT_PASSCODE_VALUE).then((hash) => {
        setData((prev) => (prev.adminPassHash ? prev : {...prev, adminPassHash: hash}));
      });
    }
  }, [data.adminPassHash]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore quota errors
    }
  }, [data]);

  const verifyAndLogin = useCallback(
    async (passcode: string) => {
      const candidateHash = await hashAdminPasscode(passcode.trim());
      const expectedHash =
        data.adminPassHash || (await hashAdminPasscode(DEFAULT_PASSCODE_VALUE));
      if (candidateHash === expectedHash) {
        setIsAdmin(true);
        setAdminLoginOpen(false);
        setAdminPanelOpen(true);
        return true;
      }
      return false;
    },
    [data.adminPassHash]
  );

  const logoutAdmin = useCallback(() => {
    setIsAdmin(false);
    setAdminPanelOpen(false);
  }, []);

  const changeAdminPasscode = useCallback(async (newPasscode: string) => {
    const clean = newPasscode.trim();
    if (!clean) return;
    const hash = await hashAdminPasscode(clean);
    setData((prev) => ({...prev, adminPassHash: hash}));
  }, []);

  const updateSettings = useCallback((patch: Partial<SiteSettings>) => {
    setData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
        logoUrl: patch.logoUrl
          ? sanitizeImageUrl(patch.logoUrl, prev.settings.logoUrl)
          : prev.settings.logoUrl,
      },
    }));
  }, []);

  const updateSectionVisibility = useCallback(
    (key: keyof SectionVisibility, visible: boolean) => {
      setData((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          sectionVisibility: {
            ...prev.settings.sectionVisibility,
            [key]: visible,
          },
        },
      }));
    },
    []
  );

  const updateHeroSlide = useCallback(
    (id: number, patch: Partial<HeroSlideItem>) => {
      setData((prev) => ({
        ...prev,
        heroSlides: prev.heroSlides.map((s) =>
          s.id === id
            ? {
                ...s,
                ...patch,
                photo: patch.photo ? sanitizeImageUrl(patch.photo, s.photo) : s.photo,
                thumb: patch.thumb ? sanitizeImageUrl(patch.thumb, s.thumb) : s.thumb,
              }
            : s
        ),
      }));
    },
    []
  );

  const addRoom = useCallback((room: Omit<RoomItem, 'id'>) => {
    setData((prev) => ({
      ...prev,
      rooms: [
        ...prev.rooms,
        {
          ...room,
          id: Math.max(0, ...prev.rooms.map((r) => r.id)) + 1,
          photo: sanitizeImageUrl(
            room.photo,
            '/assets/aistudio/premium-room-deluxe-tan_51d7d42c.jpg'
          ),
        },
      ],
    }));
  }, []);

  const updateRoom = useCallback((id: number, patch: Partial<RoomItem>) => {
    setData((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) =>
        r.id === id
          ? {
              ...r,
              ...patch,
              photo: patch.photo ? sanitizeImageUrl(patch.photo, r.photo) : r.photo,
            }
          : r
      ),
    }));
  }, []);

  const deleteRoom = useCallback((id: number) => {
    setData((prev) => ({
      ...prev,
      rooms: prev.rooms.filter((r) => r.id !== id),
    }));
  }, []);

  const updateFeatured = useCallback((patch: Partial<FeaturedContent>) => {
    setData((prev) => ({
      ...prev,
      featured: {...prev.featured, ...patch},
    }));
  }, []);

  const updateFeaturedItem = useCallback((id: string, patch: Partial<FeaturedItem>) => {
    setData((prev) => ({
      ...prev,
      featured: {
        ...prev.featured,
        items: prev.featured.items.map((item) =>
          item.id === id
            ? {
                ...item,
                ...patch,
                photo: patch.photo
                  ? sanitizeImageUrl(patch.photo, item.photo)
                  : item.photo,
              }
            : item
        ),
      },
    }));
  }, []);

  const addFeaturedItem = useCallback((item: Omit<FeaturedItem, 'id'>) => {
    setData((prev) => ({
      ...prev,
      featured: {
        ...prev.featured,
        items: [
          ...prev.featured.items,
          {
            ...item,
            id: `ft-${Date.now()}`,
            photo: sanitizeImageUrl(
              item.photo,
              '/assets/aistudio/premium-room-turquoise_428cb31d.jpg'
            ),
          },
        ],
      },
    }));
  }, []);

  const deleteFeaturedItem = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      featured: {
        ...prev.featured,
        items: prev.featured.items.filter((item) => item.id !== id),
      },
    }));
  }, []);

  const updateDining = useCallback((patch: Partial<DiningContent>) => {
    setData((prev) => ({
      ...prev,
      dining: {
        ...prev.dining,
        ...patch,
        photos: patch.photos
          ? {
              main: sanitizeImageUrl(patch.photos.main, prev.dining.photos.main),
              lounge: sanitizeImageUrl(patch.photos.lounge, prev.dining.photos.lounge),
              terrace: sanitizeImageUrl(
                patch.photos.terrace,
                prev.dining.photos.terrace
              ),
            }
          : prev.dining.photos,
      },
    }));
  }, []);

  const addClientele = useCallback((item: Omit<ClienteleItem, 'id'>) => {
    setData((prev) => ({
      ...prev,
      clientele: [
        ...prev.clientele,
        {
          ...item,
          id: `c-${Date.now()}`,
          logo: sanitizeImageUrl(item.logo, DEFAULT_LOGO),
        },
      ],
    }));
  }, []);

  const updateClientele = useCallback(
    (id: string, patch: Partial<ClienteleItem>) => {
      setData((prev) => ({
        ...prev,
        clientele: prev.clientele.map((c) =>
          c.id === id
            ? {
                ...c,
                ...patch,
                logo: patch.logo ? sanitizeImageUrl(patch.logo, c.logo) : c.logo,
              }
            : c
        ),
      }));
    },
    []
  );

  const deleteClientele = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      clientele: prev.clientele.filter((c) => c.id !== id),
    }));
  }, []);

  const addReview = useCallback((review: Omit<ReviewItem, 'id'>) => {
    setData((prev) => ({
      ...prev,
      reviews: [
        {
          ...review,
          id: Date.now(),
          avatar: sanitizeImageUrl(
            review.avatar,
            AVATAR_POOL[prev.reviews.length % AVATAR_POOL.length]
          ),
        },
        ...prev.reviews,
      ],
    }));
  }, []);

  const updateReview = useCallback((id: number, patch: Partial<ReviewItem>) => {
    setData((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) => (r.id === id ? {...r, ...patch} : r)),
    }));
  }, []);

  const deleteReview = useCallback((id: number) => {
    setData((prev) => ({
      ...prev,
      reviews: prev.reviews.filter((r) => r.id !== id),
    }));
  }, []);

  const addFaq = useCallback((faq: Omit<FaqItem, 'id'>) => {
    setData((prev) => ({
      ...prev,
      faqs: [...prev.faqs, {...faq, id: `f-${Date.now()}`}],
    }));
  }, []);

  const updateFaq = useCallback((id: string, patch: Partial<FaqItem>) => {
    setData((prev) => ({
      ...prev,
      faqs: prev.faqs.map((f) => (f.id === id ? {...f, ...patch} : f)),
    }));
  }, []);

  const deleteFaq = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((f) => f.id !== id),
    }));
  }, []);

  const addBooking = useCallback(
    (booking: Omit<BookingRecord, 'id' | 'createdAt'>): BookingRecord => {
      const record: BookingRecord = {
        ...booking,
        id: `DL-${Math.floor(2400 + Math.random() * 7500)}`,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setData((prev) => ({
        ...prev,
        bookings: [record, ...prev.bookings],
      }));
      return record;
    },
    []
  );

  const updateBookingStatus = useCallback((id: string, status: BookingStatus) => {
    setData((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) => (b.id === id ? {...b, status} : b)),
    }));
  }, []);

  const deleteBooking = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      bookings: prev.bookings.filter((b) => b.id !== id),
    }));
  }, []);

  const addInquiry = useCallback(
    (inquiry: Omit<InquiryRecord, 'id' | 'createdAt' | 'status'>): InquiryRecord => {
      const record: InquiryRecord = {
        ...inquiry,
        id: `INQ-${Math.floor(100 + Math.random() * 899)}`,
        status: 'New',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setData((prev) => ({
        ...prev,
        inquiries: [record, ...prev.inquiries],
      }));
      return record;
    },
    []
  );

  const updateInquiryStatus = useCallback((id: string, status: InquiryStatus) => {
    setData((prev) => ({
      ...prev,
      inquiries: prev.inquiries.map((q) => (q.id === id ? {...q, status} : q)),
    }));
  }, []);

  const deleteInquiry = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      inquiries: prev.inquiries.filter((q) => q.id !== id),
    }));
  }, []);

  const resetAllData = useCallback(async () => {
    const fresh = createDefaultSiteData();
    fresh.adminPassHash = await hashAdminPasscode(DEFAULT_PASSCODE_VALUE);
    setData(fresh);
  }, []);

  const value = useMemo<SiteContextValue>(
    () => ({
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
      updateReview,
      deleteReview,
      addFaq,
      updateFaq,
      deleteFaq,
      addBooking,
      updateBookingStatus,
      deleteBooking,
      addInquiry,
      updateInquiryStatus,
      deleteInquiry,
      resetAllData,
    }),
    [
      data,
      isAdmin,
      adminLoginOpen,
      adminPanelOpen,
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
      updateReview,
      deleteReview,
      addFaq,
      updateFaq,
      deleteFaq,
      addBooking,
      updateBookingStatus,
      deleteBooking,
      addInquiry,
      updateInquiryStatus,
      deleteInquiry,
      resetAllData,
    ]
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSiteStore(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSiteStore must be used inside SiteProvider');
  return ctx;
}
