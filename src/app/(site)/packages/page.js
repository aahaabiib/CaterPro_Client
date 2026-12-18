import { Suspense } from "react";
import PackageBrowser from "@/components/PackageBrowser";
import { Spinner } from "@/components/ui";

export const metadata = { title: "Catering Packages" };

export default function PackagesPage() {
  return (
    <>
      <section className="border-b border-base-300 bg-base-100">
        <div className="container-x py-12">
          <p className="eyebrow mb-2">Catering Services</p>
          <h1 className="section-title max-w-2xl">Find the perfect package for your event</h1>
          <p className="mt-3 max-w-2xl text-base-content/70">
            Every package has a fixed price per person and a complete menu — so you know exactly what is being served.
          </p>
        </div>
      </section>
      <div className="container-x py-10">
        <Suspense fallback={<Spinner />}>
          <PackageBrowser />
        </Suspense>
      </div>
    </>
  );
}
