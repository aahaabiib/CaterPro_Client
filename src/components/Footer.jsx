"use client";

import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { toast } from "sonner";
import Logo from "./Logo";

const XLogo = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);
const Facebook = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.95.3-1.6 1.7-1.6h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.4v3.3h2.8V22z" />
  </svg>
);
const Instagram = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" {...props}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
  </svg>
);
const LinkedIn = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4V21H3zM10 9.75h3.8v1.6h.05c.55-1 1.9-2 3.9-2 4.1 0 4.85 2.6 4.85 6V21h-4v-5c0-1.2 0-2.7-1.7-2.7s-1.9 1.3-1.9 2.6V21h-4z" />
  </svg>
);

const social = [
  { label: "X (formerly Twitter)", href: "https://x.com", Icon: XLogo },
  { label: "Facebook", href: "https://facebook.com", Icon: Facebook },
  { label: "Instagram", href: "https://instagram.com", Icon: Instagram },
  { label: "LinkedIn", href: "https://linkedin.com", Icon: LinkedIn },
];

export default function Footer() {
  const onSubscribe = (e) => {
    e.preventDefault();
    toast.success("Thanks for subscribing! Fresh catering ideas are on their way.");
    e.target.reset();
  };

  return (
    <footer className="mt-24 bg-secondary text-secondary-content">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo light />
          <p className="text-sm leading-relaxed text-secondary-content/80">
            CaterPro brings trusted catering partners, fixed-price packages and stress-free booking together — pay only after your event is served.
          </p>
          <div className="flex gap-2">
            {social.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-secondary-content/25 transition hover:border-accent hover:text-accent"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-lg font-semibold text-accent">Quick Links</h3>
          <ul className="space-y-2.5 text-sm">
            {[["Home", "/"], ["Catering Services", "/packages"], ["About Us", "/about"], ["Contact", "/contact"]].map(([l, h]) => (
              <li key={h}><Link href={h} className="text-secondary-content/80 hover:text-accent">{l}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-lg font-semibold text-accent">Get in Touch</h3>
          <ul className="space-y-3 text-sm text-secondary-content/80">
            <li className="flex items-start gap-2.5"><MapPin size={16} className="mt-0.5 shrink-0 text-accent" /> House 12, Road 5, Rajpara, Rajshahi-6000, Bangladesh</li>
            <li className="flex items-center gap-2.5"><Phone size={16} className="shrink-0 text-accent" /> +880 1303-514238</li>
            <li className="flex items-center gap-2.5"><Mail size={16} className="shrink-0 text-accent" /> aahaabiib@gmail.com</li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-lg font-semibold text-accent">Newsletter</h3>
          <p className="mb-3 text-sm text-secondary-content/80">Menu ideas and partner offers, once a month.</p>
          <form onSubmit={onSubscribe} className="flex gap-2">
            <label htmlFor="newsletter-email" className="sr-only">Email address</label>
            <input
              id="newsletter-email"
              type="email"
              required
              placeholder="you@email.com"
              className="input input-sm h-10 w-full border-secondary-content/20 bg-secondary-content/10 text-secondary-content placeholder:text-secondary-content/50"
            />
            <button className="btn btn-accent btn-sm h-10">Join</button>
          </form>
        </div>
      </div>
      <div className="border-t border-secondary-content/15">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-xs text-secondary-content/70 sm:flex-row">
          <p>© {new Date().getFullYear()} CaterPro. All rights reserved.</p>
          <p>Crafted for memorable events across Bangladesh.</p>
        </div>
      </div>
    </footer>
  );
}
