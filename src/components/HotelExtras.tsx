import React from 'react';
import {
  Briefcase,
  Car,
  CheckCircle2,
  Clock,
  Coffee,
  CreditCard,
  ShieldCheck,
  Sparkles,
  UtensilsCrossed,
  Users,
  Wifi,
  Presentation,
  Shirt,
} from 'lucide-react';
import {ImmersiveReveal} from './AmbientBackdrop';
import {useSiteStore} from '../store/SiteStore';

interface ClienteleItem {
  name: string;
  acronym: string;
  logo: string;
}

const CLIENTELES: ClienteleItem[] = [
  {
    acronym: 'ATI',
    name: 'Agricultural Training Institute',
    logo: '/assets/aistudio/ati_85a1fa9d.jpg',
  },
  {
    acronym: 'CDA',
    name: 'Cooperative Development Authority',
    logo: '/assets/aistudio/cda_7a962d6e.png',
  },
  {
    acronym: 'DA',
    name: 'Department of Agriculture',
    logo: '/assets/aistudio/da_b566ec2f.jpg',
  },
  {
    acronym: 'DENR',
    name: 'Dept. of Environment & Natural Resources',
    logo: '/assets/aistudio/denr_31f1a12b.jpg',
  },
  {
    acronym: 'DepEd',
    name: 'Department of Education',
    logo: '/assets/aistudio/deped_990789d1.jpg',
  },
  {
    acronym: 'DOH',
    name: 'Department of Health',
    logo: '/assets/aistudio/doh_aea94670.png',
  },
  {
    acronym: 'DPWH',
    name: 'Dept. of Public Works & Highways',
    logo: '/assets/aistudio/dpwh_a41c50ea.png',
  },
  {
    acronym: 'DTI',
    name: 'Department of Trade and Industry',
    logo: '/assets/aistudio/dti_bf382248.webp',
  },
  {
    acronym: 'Palawan',
    name: 'Palawan Pawnshop · Express',
    logo: '/assets/aistudio/palawan-pawnshop_2ecdb4fa.jpg',
  },
  {
    acronym: 'PNP',
    name: 'Philippine National Police',
    logo: '/assets/aistudio/Philippine_National_Police_seal.svg_8dadbd91.webp',
  },
  {
    acronym: 'PNU',
    name: 'Philippine Normal University',
    logo: '/assets/aistudio/pnu_e782b4f9.webp',
  },
  {
    acronym: 'PSA',
    name: 'Philippine Statistics Authority',
    logo: '/assets/aistudio/psa_c0bc53a8.webp',
  },
];

const HOTEL_AMENITIES = [
  {
    icon: Clock,
    title: '24-Hour Front Desk',
    desc: 'Round-the-clock reception, express check-in, and guest assistance.',
  },
  {
    icon: Wifi,
    title: 'High-Speed Wi-Fi',
    desc: 'Complimentary fiber connectivity in every room, lobby, and hall.',
  },
  {
    icon: UtensilsCrossed,
    title: 'Grill & Restaurant',
    desc: 'All-day breakfast, hearty local dishes, and wood-fired evening grill.',
  },
  {
    icon: Presentation,
    title: 'Function & Seminar Halls',
    desc: 'Audio-visual ready venues for trainings, conferences, and celebrations.',
  },
  {
    icon: Car,
    title: 'Secured Guest Parking',
    desc: 'Spacious monitored parking with easy National Highway access.',
  },
  {
    icon: Sparkles,
    title: 'Daily Housekeeping',
    desc: 'Spotless linens, room refresh, and attentive turn-down service.',
  },
  {
    icon: Shirt,
    title: 'Laundry & Pressing',
    desc: 'Same-day garment care for business travelers and extended stays.',
  },
  {
    icon: Coffee,
    title: 'Room Service',
    desc: 'Fresh coffee, snacks, and full Grill menu delivered straight to you.',
  },
];

const STAY_PACKAGES = [
  {
    kicker: 'Business & Agency Rate',
    title: 'Seminar & Stay Package',
    desc: 'Group accommodations paired with function hall rental, AM/PM snacks, plated or buffet lunch, and projector setup.',
    meta: 'Ideal for 15–80 participants',
  },
  {
    kicker: 'Leisure Escape',
    title: 'Dinner & Overnight Bundle',
    desc: 'Check into a deluxe suite, unwind with a sunset wood-fired dinner for two at Del’s Grill & Restaurant, and enjoy morning breakfast.',
    meta: 'Includes late checkout when available',
  },
  {
    kicker: 'Extended Visit',
    title: 'Long-Stay Comfort Plan',
    desc: 'Preferred nightly savings for stays of 5 nights or longer, complete with complimentary laundry allowance and dedicated parking.',
    meta: 'Flexible billing & official receipts',
  },
];

const GUEST_POLICIES = [
  {
    icon: Clock,
    label: 'Check-In / Check-Out',
    value: 'From 2:00 PM · Until 12:00 PM',
  },
  {
    icon: ShieldCheck,
    label: 'Flexible Modification',
    value: 'Free changes 48 hrs before arrival',
  },
  {
    icon: CreditCard,
    label: 'Payments & Billing',
    value: 'Cash, cards & corporate billing',
  },
  {
    icon: Briefcase,
    label: 'Official Documentation',
    value: 'BIR receipts & PhilGEPS support',
  },
];

interface HotelExtrasProps {
  onRequestQuote: (topic: string) => void;
}

export function HotelExtras({onRequestQuote}: HotelExtrasProps) {
  const {data} = useSiteStore();
  const vis = data.settings.sectionVisibility;
  const sidePad = {
    paddingLeft: 'clamp(20px, 9.5vw, 170px)',
    paddingRight: 'clamp(20px, 9.5vw, 170px)',
  };

  return (
    <>
      {/* ───────── ESSENTIAL HOTEL POLICIES & INFO STRIP ───────── */}
      {vis.policies && (
      <section
        aria-label="Essential hotel information"
        className="relative z-[10] border-t border-white/40 py-12"
        style={sidePad}
      >
        <ImmersiveReveal>
          <div className="glass-panel grid grid-cols-1 gap-6 rounded-[24px] p-6 sm:grid-cols-2 lg:grid-cols-4 lg:p-8">
            {GUEST_POLICIES.map((pol) => {
              const Icon = pol.icon;
              return (
                <div key={pol.label} className="flex items-start gap-3">
                  <Icon
                    size={18}
                    strokeWidth={1.6}
                    className="mt-0.5 shrink-0 text-[#b87b16]"
                  />
                  <div>
                    <div className="text-[13.5px] font-semibold text-[#1d1a1c]">
                      {pol.label}
                    </div>
                    <div className="mt-0.5 text-[13px] text-[#4b4046] tabular-nums">
                      {pol.value}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </ImmersiveReveal>
      </section>
      )}

      {/* ───────── COMPLETE HOTEL SERVICES & AMENITIES ───────── */}
      {vis.amenities && (
      <section
        id="amenities"
        className="relative z-[10] border-t border-white/35 py-24"
        style={sidePad}
      >
        <ImmersiveReveal className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              className="font-gilda font-normal text-[#1d1a1c]"
              style={{fontSize: 'clamp(26px, 2.5vw, 38px)', textWrap: 'balance'}}
            >
              Hotel Facilities &amp; Services
            </h2>
            <p className="mt-2 max-w-xl text-[14.5px] leading-[1.65] text-[#4b4046]">
              Designed for restful stopovers, family weekends, and seamless government or
              corporate gatherings along the National Highway.
            </p>
          </div>
        </ImmersiveReveal>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HOTEL_AMENITIES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <ImmersiveReveal key={item.title} delayMs={(idx % 4) * 70}>
                <div className="glass-card h-full rounded-[20px] p-6 hover:-translate-y-1.5">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/70 shadow-sm">
                    <Icon size={21} strokeWidth={1.6} className="text-[#b87b16]" />
                  </div>
                  <h3 className="mt-4 text-[16px] font-semibold text-[#1d1a1c]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#4b4046]">
                    {item.desc}
                  </p>
                </div>
              </ImmersiveReveal>
            );
          })}
        </div>
      </section>
      )}

      {/* ───────── SPECIAL PACKAGES & EVENTS ───────── */}
      {vis.events && (
      <section
        id="events"
        className="relative z-[10] border-t border-white/35 py-24"
        style={sidePad}
      >
        <ImmersiveReveal className="mb-12 grid grid-cols-1 items-end gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <h2
              className="font-gilda font-normal text-[#1d1a1c]"
              style={{fontSize: 'clamp(26px, 2.5vw, 38px)', textWrap: 'balance'}}
            >
              Events, Seminars &amp; Stay Packages
            </h2>
            <p className="mt-2 max-w-xl text-[14.5px] leading-[1.65] text-[#4b4046]">
              From multi-day agency trainings and academic conferences to intimate family
              banquets, Del&apos;s Hotel coordinates rooms, venues, and full catering under
              one roof.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <div className="flex items-center gap-2 text-[13px] text-[#4b4046]">
              <Users size={15} className="text-[#b87b16]" />
              <span>Up to 80 seated guests</span>
            </div>
            <span aria-hidden="true" className="text-[#1d1a1c]/25">
              ·
            </span>
            <div className="flex items-center gap-2 text-[13px] text-[#4b4046]">
              <CheckCircle2 size={15} className="text-[#b87b16]" />
              <span>Full AV &amp; catering included</span>
            </div>
          </div>
        </ImmersiveReveal>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {STAY_PACKAGES.map((pkg, idx) => (
            <ImmersiveReveal key={pkg.title} delayMs={idx * 90}>
              <article className="glass-card flex h-full flex-col justify-between rounded-[22px] p-7 hover:-translate-y-1.5">
                <div>
                  <div className="text-[12px] font-semibold tracking-wide text-[#a86d0d]">
                    {pkg.kicker}
                  </div>
                  <h3 className="font-gilda mt-2 text-[24px] font-normal text-[#1d1a1c]">
                    {pkg.title}
                  </h3>
                  <p className="mt-3 text-[14px] leading-[1.68] text-[#4b4046]">
                    {pkg.desc}
                  </p>
                </div>
                <div className="mt-6 flex flex-col gap-4 border-t border-[#1d1a1c]/10 pt-4">
                  <span className="text-[12.5px] text-[#6d6067]">{pkg.meta}</span>
                  <button
                    type="button"
                    onClick={() => onRequestQuote(pkg.title)}
                    className="w-fit rounded-full border-[1.4px] border-[#1d1a1c] px-5 py-2 text-[13px] font-semibold text-[#1d1a1c] transition-colors hover:bg-[#1d1a1c] hover:text-white"
                  >
                    Request Quote
                  </button>
                </div>
              </article>
            </ImmersiveReveal>
          ))}
        </div>
      </section>
      )}

      {/* ───────── OUR VALUED CLIENTELE & PARTNERS ───────── */}
      {vis.clientele && (
      <section
        id="clienteles"
        className="relative z-[10] border-t border-white/35 py-24"
        style={sidePad}
      >
        <ImmersiveReveal className="mx-auto mb-12 max-w-2xl text-center">
          <h2
            className="font-gilda font-normal text-[#1d1a1c]"
            style={{fontSize: 'clamp(26px, 2.5vw, 38px)', textWrap: 'balance'}}
          >
            Our Valued Clientele &amp; Partners
          </h2>
          <p className="mt-3 text-[14.5px] leading-[1.65] text-[#4b4046]">
            Trusted by national government agencies, academic institutions, and leading
            enterprises for accommodations, seminars, trainings, and banquets in San
            Francisco, Agusan del Sur.
          </p>
        </ImmersiveReveal>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:gap-5">
          {data.clientele.map((client, idx) => (
            <ImmersiveReveal key={client.id} delayMs={(idx % 4) * 55}>
              <div className="glass-card group flex h-full flex-col items-center justify-center rounded-[20px] p-5 text-center hover:-translate-y-1.5">
                <div className="flex h-[96px] w-full items-center justify-center rounded-[14px] bg-white/95 p-3 shadow-sm">
                  <img
                    src={client.logo}
                    alt={`${client.name} (${client.acronym})`}
                    className="max-h-[76px] max-w-[132px] object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="mt-3.5 text-[13.5px] font-semibold text-[#1d1a1c]">
                  {client.acronym}
                </div>
                <div className="mt-0.5 text-[11.5px] leading-snug text-[#4b4046]">
                  {client.name}
                </div>
              </div>
            </ImmersiveReveal>
          ))}
        </div>
      </section>
      )}
    </>
  );
}
