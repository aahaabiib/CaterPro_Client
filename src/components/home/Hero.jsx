"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, BadgeCheck, ShieldCheck, Wallet } from "lucide-react";

const img = (id, w = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-base-200">
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-accent/20 blur-3xl" aria-hidden="true" />
      <div className="container-x grid items-center gap-12 py-14 lg:grid-cols-[1.05fr_1fr] lg:py-24">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
          <p className="eyebrow mb-4">Catering · Weddings · Corporate · Celebrations</p>
          <h1 className="font-display text-4xl font-semibold leading-[1.08] text-secondary sm:text-5xl lg:text-6xl">
            Great food for every event, <span className="text-primary italic">booked in minutes.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-base-content/75">
            Compare fixed-price packages from verified catering partners, see exactly what is on the menu, and pay only after your event has been served.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/packages" className="btn btn-primary btn-lg h-13 px-7">
              Explore Catering Services <ArrowRight size={18} />
            </Link>
            <Link href="/register" className="btn btn-outline btn-secondary btn-lg h-13 px-7">
              Become a Catering Partner
            </Link>
          </div>
          <ul className="mt-9 grid gap-3 text-sm font-medium text-base-content/80 sm:grid-cols-3">
            {[
              [BadgeCheck, "Verified partners"],
              [Wallet, "Pay after service"],
              [ShieldCheck, "Secure payments"],
            ].map(([Icon, text]) => (
              <li key={text} className="flex items-center gap-2">
                <Icon size={18} className="text-primary" /> {text}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="relative mx-auto grid w-full max-w-xl grid-cols-5 grid-rows-6 gap-3"
          style={{ aspectRatio: "1 / 1.02" }}
        >
          {/* eslint-disable @next/next/no-img-element */}
          <img src={img("photo-1555244162-803834f70033", 900)} alt="A table full of freshly prepared catering dishes" className="col-span-3 row-span-4 h-full w-full rounded-2xl object-cover shadow-lg" />
          <img src={img("photo-1519741497674-611481863552", 600)} alt="An elegantly set wedding reception" className="col-span-2 row-span-3 h-full w-full rounded-2xl object-cover shadow-lg" />
          <img src={img("photo-1556761175-5973dc0f32e7", 600)} alt="Corporate lunch served at a meeting" className="col-span-2 row-span-3 h-full w-full rounded-2xl object-cover shadow-lg" />
          <img src={img("photo-1414235077428-338989a2e8c0", 800)} alt="A chef plating a gourmet dish" className="col-span-3 row-span-2 h-full w-full rounded-2xl object-cover shadow-lg" />
          {/* eslint-enable @next/next/no-img-element */}

          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            className="absolute -left-3 bottom-8 hidden items-center gap-3 rounded-xl border border-base-300 bg-base-100 px-4 py-3 shadow-xl sm:flex"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-success/15 text-success"><BadgeCheck size={20} /></span>
            <div>
              <p className="text-sm font-semibold text-secondary">No advance payment</p>
              <p className="text-xs text-base-content/60">Pay once your event is done</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
