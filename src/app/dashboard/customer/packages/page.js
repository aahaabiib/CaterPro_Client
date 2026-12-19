import { Suspense } from "react";
import PackageBrowser from "@/components/PackageBrowser";
import { PageHeader, Spinner } from "@/components/ui";

export default function CustomerPackages() {
  return (
    <>
      <PageHeader title="Explore Catering Packages" subtitle="Open a package to see its full menu and submit a booking request." />
      <Suspense fallback={<Spinner />}>
        <PackageBrowser detailBase="/packages" />
      </Suspense>
    </>
  );
}
