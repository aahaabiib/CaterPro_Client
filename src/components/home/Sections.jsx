"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  BadgeCheck, CalendarCheck, ClipboardList, CreditCard, LayoutDashboard, PartyPopper, Quote, Search, ShieldCheck, Star, Tags, UtensilsCrossed,
} from "lucide-react";
import { useApi } from "@/lib/useApi";
import { Spinner } from "@/components/ui";

const fade = (i = 0) => ({
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.45, delay: i * 0.08 },
});

/* ---------------- How it works ---------------- */
const steps = [
  { icon: Search, title: "Explore packages", text: "Browse fixed-price menus from verified catering partners." },
  { icon: ClipboardList, title: "Submit your event", text: "Share your date, venue and guest count in one simple form." },
  { icon: CalendarCheck, title: "Get confirmed", text: "The caterer accepts your request. No payment needed yet." },
  { icon: PartyPopper, title: "Enjoy, then pay", text: "Pay securely online only after the event is served." },
];

export function HowItWorks() {
  return (
    <section className="bg-secondary py-20 text-secondary-content">
      <div className="container-x">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="eyebrow mb-2 !text-accent">Simple by design</p>
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">How CaterPro Works</h2>
        </div>
        <ol className="relative grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <motion.li key={title} {...fade(i)} className="relative rounded-2xl border border-secondary-content/15 bg-secondary-content/5 p-6">
              <span className="absolute right-5 top-4 font-display text-5xl font-semibold text-secondary-content/10">{i + 1}</span>
              <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-accent-content"><Icon size={24} /></span>
              <h3 className="mb-1.5 text-xl font-semibold">{title}</h3>
              <p className="text-sm leading-relaxed text-secondary-content/75">{text}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------------- Popular categories (dynamic) ---------------- */
export function PopularCategories() {
  const { data, loading } = useApi("/categories", undefined, { auth: false });
  const items = data?.items || [];
  return (
    <section className="container-x py-20">
      <div className="mb-10 text-center">
        <p className="eyebrow mb-2">For every occasion</p>
        <h2 className="section-title">Popular Catering Categories</h2>
      </div>
      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <p className="text-center text-sm text-base-content/60">Categories will appear here soon.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-5">
          {items.slice(0, 5).map((c, i) => (
            <motion.div key={c._id} {...fade(i)}>
              <Link
                href={`/packages?category=${encodeURIComponent(c.name)}`}
                className="hover-lift group relative block aspect-[3/4] overflow-hidden rounded-2xl bg-secondary"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.image} alt="" loading="lazy" className="h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-secondary via-secondary/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-secondary-content">
                  <h3 className="text-lg font-semibold leading-tight">{c.name}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-secondary-content/75">{c.description}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}

/* ---------------- Why choose ---------------- */
const reasons = [
  { icon: BadgeCheck, title: "Verified Catering Partners", text: "Every caterer is authorised by our admin team before they can publish." },
  { icon: UtensilsCrossed, title: "Flexible Catering Packages", text: "Weddings to office lunches — choose the menu that fits your event." },
  { icon: Tags, title: "Transparent Pricing", text: "One fixed price per person. Total = price × guests. No surprises." },
  { icon: LayoutDashboard, title: "Easy Booking Management", text: "Track every request and event stage from your own dashboard." },
  { icon: ShieldCheck, title: "Secure Online Payments", text: "Pay once, after service, through Stripe-powered card checkout." },
];

export function WhyChoose() {
  return (
    <section className="bg-base-100 py-20">
      <div className="container-x grid gap-12 lg:grid-cols-[0.9fr_1.4fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow mb-2">The CaterPro difference</p>
          <h2 className="section-title">Why Choose CaterPro?</h2>
          <p className="mt-4 max-w-md text-base-content/70">
            We removed the phone calls, price haggling and payment worries so you can focus on the celebration.
          </p>
          <Link href="/about" className="btn btn-outline btn-secondary mt-6">Learn more about us</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {reasons.map(({ icon: Icon, title, text }, i) => (
            <motion.div key={title} {...fade(i)} className="card-surface hover-lift p-6">
              <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon size={22} /></span>
              <h3 className="text-lg font-semibold text-secondary">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-base-content/70">{text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Testimonials (dynamic) ---------------- */
export function Testimonials() {
  const { data, loading } = useApi("/reviews", { limit: 3 }, { auth: false });
  const items = data?.items || [];
  if (loading || items.length === 0) return null; // shown only when real reviews exist
  return (
    <section className="container-x py-20">
      <div className="mb-10 text-center">
        <p className="eyebrow mb-2">Kind words</p>
        <h2 className="section-title">What Our Customers Say</h2>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {items.map((r, i) => (
          <motion.figure key={r._id} {...fade(i)} className="card-surface flex h-full flex-col p-6">
            <Quote className="mb-3 text-accent" size={28} />
            <blockquote className="flex-1 text-sm leading-relaxed text-base-content/80">“{r.comment}”</blockquote>
            <div className="mt-5 flex items-center justify-between border-t border-base-300 pt-4">
              <figcaption>
                <p className="font-semibold text-secondary">{r.customerName}</p>
                <p className="text-xs text-base-content/60">{r.packageName}</p>
              </figcaption>
              <div className="flex gap-0.5 text-accent" aria-label={`${r.rating} out of 5 stars`}>
                {Array.from({ length: r.rating }).map((_, s) => <Star key={s} size={14} fill="currentColor" />)}
              </div>
            </div>
          </motion.figure>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Partner CTA ---------------- */
export function PartnerCTA() {
  return (
    <section className="container-x pb-4 pt-8">
      <motion.div {...fade()} className="relative overflow-hidden rounded-3xl bg-primary px-6 py-14 text-center text-primary-content sm:px-12">
        <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-accent/30 blur-2xl" aria-hidden="true" />
        <div className="relative mx-auto max-w-2xl">
          <CreditCard className="mx-auto mb-4 text-accent" size={34} />
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">Run a catering business? Grow with CaterPro.</h2>
          <p className="mt-4 text-primary-content/85">
            Publish packages, receive organised booking requests and get paid securely after every event.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/register" className="btn btn-accent btn-lg h-13 px-7">Become a Catering Partner</Link>
            <Link href="/contact" className="btn btn-outline btn-lg h-13 border-primary-content/60 px-7 text-primary-content hover:border-primary-content hover:bg-primary-content hover:text-primary">Talk to us</Link>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
