import Link from "next/link";
import { CalendarCheck, HeartHandshake, ShieldCheck, Sparkles } from "lucide-react";

export const metadata = { title: "About Us" };

const values = [
  { icon: HeartHandshake, title: "Fair for everyone", text: "Fixed per-person prices protect customers and give caterers predictable income." },
  { icon: ShieldCheck, title: "Trust first", text: "Partners are authorised by our admin team and payments are verified on the server." },
  { icon: CalendarCheck, title: "Pay after service", text: "You pay the full amount once, only after your event has been delivered." },
  { icon: Sparkles, title: "Assisted by AI", text: "CaterPro Assistant recommends real packages that match your budget and guest count." },
];

export default function AboutPage() {
  return (
    <>
      <section className="bg-secondary text-secondary-content">
        <div className="container-x grid items-center gap-10 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="eyebrow mb-3 !text-accent">About CaterPro</p>
            <h1 className="font-display text-4xl font-semibold leading-tight sm:text-5xl">Making event catering simple, fair and stress-free.</h1>
            <p className="mt-5 max-w-xl text-secondary-content/80">
              Planning a wedding, office lunch or birthday used to mean endless calls, comparing quotes and worrying about advance payments. CaterPro puts everything in one place.
            </p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1100&q=80" alt="A chef finishing a plated dish in a professional kitchen" className="aspect-[4/3] w-full rounded-2xl object-cover" />
        </div>
      </section>

      <section className="container-x grid gap-10 py-20 lg:grid-cols-2">
        <div>
          <p className="eyebrow mb-2">Our story</p>
          <h2 className="section-title">One platform for customers and caterers</h2>
        </div>
        <div className="space-y-4 text-base-content/75">
          <p>CaterPro connects customers with professional catering businesses. Customers explore transparent packages, see the full menu, and submit one booking request instead of contacting many vendors.</p>
          <p>Catering businesses get a dedicated dashboard to publish packages, review requests, run events step by step and track every payment — without juggling chats and spreadsheets.</p>
        </div>
      </section>

      <section className="bg-base-100 py-20">
        <div className="container-x">
          <h2 className="section-title mb-10 text-center">What we stand for</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ icon: Icon, title, text }) => (
              <div key={title} className="card-surface hover-lift h-full p-6">
                <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon size={22} /></span>
                <h3 className="text-lg font-semibold text-secondary">{title}</h3>
                <p className="mt-1.5 text-sm text-base-content/70">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-16 text-center">
        <h2 className="section-title">Ready to plan your next event?</h2>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/packages" className="btn btn-primary">Explore Catering Services</Link>
          <Link href="/contact" className="btn btn-outline btn-secondary">Contact us</Link>
        </div>
      </section>
    </>
  );
}
