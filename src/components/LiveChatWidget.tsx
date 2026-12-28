import React, {useEffect, useRef, useState} from 'react';
import {MessageCircle, Phone, Send, X} from 'lucide-react';

const LOGO_URL = '/assets/aistudio/dels-logo-gold_70a255c6.png';

interface ChatMessage {
  id: number;
  sender: 'desk' | 'guest';
  text: string;
  time: string;
  links?: {label: string; href: string; external?: boolean}[];
}

const QUICK_TOPICS = [
  'Room Rates',
  'Address & Map',
  'Call Numbers',
  'Grill & Dining',
  'Events & Seminars',
  'Check-in Policy',
];

function nowTime(): string {
  return new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function buildReply(input: string): {
  text: string;
  links?: {label: string; href: string; external?: boolean}[];
} {
  const q = input.toLowerCase();

  if (q.includes('address') || q.includes('where') || q.includes('location') || q.includes('map') || q.includes('direction')) {
    return {
      text: "You can find Del's Hotel at National Highway, Barangay Karaos, San Francisco, Agusan del Sur, Philippines. Scroll to our Map & Contact section or open directions below.",
      links: [
        {
          label: 'Open Google Maps Directions',
          href: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
            "Del's Hotel, National Highway, Barangay Karaos, San Francisco, Agusan del Sur, Philippines"
          )}`,
          external: true,
        },
      ],
    };
  }

  if (q.includes('phone') || q.includes('number') || q.includes('call') || q.includes('contact')) {
    return {
      text: "Our front desk team is ready to assist you 24 hours a day. You may reach Del's Hotel directly at 0948 867 3546 or 0998 989 7155.",
      links: [
        {label: 'Call 0948 867 3546', href: 'tel:09488673546'},
        {label: 'Call 0998 989 7155', href: 'tel:09989897155'},
      ],
    };
  }

  if (q.includes('rate') || q.includes('price') || q.includes('room') || q.includes('suite') || q.includes('book') || q.includes('stay')) {
    return {
      text: "Our Deluxe Rooms and Loft Suites range from ₱2,500 to ₱4,200 per night depending on room category and dates. You can click any room card above to view photos, amenities, and confirm a booking—or call us for live corporate and group discounts.",
      links: [{label: 'Call for Room Availability', href: 'tel:09488673546'}],
    };
  }

  if (q.includes('food') || q.includes('grill') || q.includes('restaurant') || q.includes('eat') || q.includes('dining') || q.includes('breakfast') || q.includes('menu')) {
    return {
      text: "Del's Hotel Grill & Restaurant serves daily breakfast from 6:30 AM – 10:30 AM, lunch from 12:00 PM – 3:00 PM, and wood-fired dinner from 5:30 PM – 11:00 PM. You can reserve a table directly in the Dining section.",
    };
  }

  if (q.includes('event') || q.includes('seminar') || q.includes('conference') || q.includes('wedding') || q.includes('hall') || q.includes('meeting') || q.includes('group') || q.includes('government') || q.includes('pool')) {
    return {
      text: "We proudly host seminars, provincial forums, government trainings, banquets, and private Pool Pavilion parties (starting at ₱8,000)—with full catering from Del's Grill & Restaurant and AV setup. Call our desk for a customized quotation.",
      links: [
        {label: 'Call Events Desk (0948 867 3546)', href: 'tel:09488673546'},
        {label: 'Alternate Line (0998 989 7155)', href: 'tel:09989897155'},
      ],
    };
  }

  if (q.includes('check') || q.includes('policy') || q.includes('cancel') || q.includes('parking') || q.includes('wifi')) {
    return {
      text: "Check-in starts at 2:00 PM and check-out is until 12:00 PM noon. Complimentary Wi-Fi, secured guest parking, and 24-hour front desk assistance are included. Flexible bookings can be adjusted up to 48 hours before arrival.",
    };
  }

  return {
    text: "Thank you for messaging Del's Hotel Front Desk! Our team has noted your inquiry. For immediate booking confirmation or urgent assistance, feel free to call 0948 867 3546 or 0998 989 7155 anytime.",
    links: [
      {label: 'Call 0948 867 3546', href: 'tel:09488673546'},
      {label: 'Call 0998 989 7155', href: 'tel:09989897155'},
    ],
  };
}

export function LiveChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      sender: 'desk',
      text: "Welcome to Del's Hotel! How can our front desk help you with room bookings, Grill & Restaurant tables, or seminar reservations today?",
      time: nowTime(),
    },
  ]);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({behavior: 'smooth'});
    }
  }, [messages, typing, open]);

  const sendMessage = (rawText: string) => {
    const text = rawText.trim();
    if (!text) return;

    const guestMsg: ChatMessage = {
      id: Date.now(),
      sender: 'guest',
      text,
      time: nowTime(),
    };
    setMessages((prev) => [...prev, guestMsg]);
    setInput('');
    setTyping(true);

    const reply = buildReply(text);
    window.setTimeout(() => {
      setTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'desk',
          text: reply.text,
          links: reply.links,
          time: nowTime(),
        },
      ]);
    }, 450);
  };

  return (
    <div className="fixed right-5 bottom-5 z-[170] flex flex-col items-end">
      {/* Chat panel */}
      {open && (
        <div
          role="dialog"
          aria-label="Del's Hotel live chat support"
          className="popover-drop mb-3 flex h-[480px] w-[min(360px,calc(100vw-40px))] flex-col overflow-hidden rounded-[22px] bg-white shadow-[0_24px_70px_rgba(35,20,18,0.28)]"
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-[#1d1a1c] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 p-1">
                <img
                  src={LOGO_URL}
                  alt="Del's Hotel"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <div className="text-[14px] font-semibold leading-tight">
                  Del&apos;s Hotel Front Desk
                </div>
                <div className="text-[11.5px] text-white/70">
                  Live Guest Support · 24/7 Desk
                </div>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close live chat"
              onClick={() => setOpen(false)}
              className="flex h-8 w-8 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/15 hover:text-white"
            >
              <X size={17} />
            </button>
          </div>

          {/* Messages area */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-[#fdf7f3] px-4 py-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.sender === 'guest' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed ${
                    m.sender === 'guest'
                      ? 'rounded-br-sm bg-[#1d1a1c] text-white'
                      : 'rounded-bl-sm bg-white text-[#1d1a1c] shadow-[0_4px_14px_rgba(90,50,40,0.08)]'
                  }`}
                >
                  <p>{m.text}</p>
                  {m.links && m.links.length > 0 && (
                    <div className="mt-2 flex flex-col gap-1.5">
                      {m.links.map((lk) => (
                        <a
                          key={lk.href}
                          href={lk.href}
                          target={lk.external ? '_blank' : undefined}
                          rel={lk.external ? 'noopener noreferrer' : undefined}
                          className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#b87b16] underline hover:text-[#8f5d0d]"
                        >
                          {lk.href.startsWith('tel:') && <Phone size={11} />}
                          <span>{lk.label}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
                <span className="mt-1 px-1 text-[10.5px] text-[#8a7f83] tabular-nums">
                  {m.time}
                </span>
              </div>
            ))}

            {typing && (
              <div className="flex items-start">
                <div className="rounded-2xl rounded-bl-sm bg-white px-4 py-2.5 text-[12.5px] text-[#8a7f83] shadow-[0_4px_14px_rgba(90,50,40,0.08)]">
                  Front desk is typing…
                </div>
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>

          {/* Quick topics */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-[#1d1a1c]/8 bg-white px-3 py-2">
            {QUICK_TOPICS.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => sendMessage(topic)}
                className="shrink-0 rounded-full border border-[#1d1a1c]/15 bg-[#fdf0e7]/65 px-2.5 py-1 text-[11.5px] font-medium text-[#1d1a1c] transition-colors hover:bg-[#1d1a1c] hover:text-white whitespace-nowrap"
              >
                {topic}
              </button>
            ))}
          </div>

          {/* Input composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-[#1d1a1c]/8 bg-white px-3 py-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about rooms, dining, or events..."
              className="flex-1 rounded-full bg-[#f5f2f0] px-4 py-2 text-[13px] text-[#1d1a1c] outline-none placeholder:text-[#8a7f83]"
            />
            <button
              type="submit"
              aria-label="Send chat message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f39419] text-white transition-transform hover:scale-105"
            >
              <Send size={15} strokeWidth={1.8} />
            </button>
          </form>

          {/* Direct call strip */}
          <div className="flex items-center justify-between border-t border-[#1d1a1c]/8 bg-[#fbe7da]/70 px-4 py-2 text-[11.5px] text-[#5c5156]">
            <span>Prefer a call?</span>
            <div className="flex items-center gap-3 font-semibold text-[#1d1a1c] tabular-nums">
              <a href="tel:09488673546" className="hover:underline">
                0948 867 3546
              </a>
              <span aria-hidden="true" className="opacity-35">
                ·
              </span>
              <a href="tel:09989897155" className="hover:underline">
                0998 989 7155
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Floating toggle button */}
      <button
        type="button"
        aria-label={open ? 'Close live chat support' : 'Open live chat support'}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2.5 rounded-full bg-[#1d1a1c] px-5 py-3.5 text-[14px] font-semibold text-white shadow-[0_14px_34px_rgba(30,18,16,0.34)] transition-transform duration-200 hover:scale-105"
        style={{border: '1.5px solid rgba(216,162,59,0.75)'}}
      >
        {open ? (
          <X size={18} strokeWidth={2} />
        ) : (
          <MessageCircle size={18} strokeWidth={1.9} className="text-[#f3c35f]" />
        )}
        <span className="whitespace-nowrap">{open ? 'Close Chat' : 'Live Chat'}</span>
      </button>
    </div>
  );
}
