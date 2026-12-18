import Link from "next/link";
import Logo from "@/components/Logo";

export default function AuthLayout({ children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <div className="relative hidden overflow-hidden bg-secondary lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1400&q=80"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-secondary via-secondary/60 to-secondary/20" />
        <div className="relative flex h-full flex-col justify-between p-12 text-secondary-content">
          <Logo light />
          <div className="max-w-md">
            <h2 className="font-display text-4xl font-semibold leading-tight">Every great event starts with great food.</h2>
            <p className="mt-4 text-secondary-content/80">
              Book verified caterers at fixed prices and pay only after your event is served.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col bg-base-200 px-5 py-8 sm:px-10">
        <div className="mb-6 lg:hidden"><Logo /></div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">{children}</div>
        <p className="mt-8 text-center text-xs text-base-content/60">
          <Link href="/" className="hover:text-primary">← Back to CaterPro</Link>
        </p>
      </div>
    </div>
  );
}
