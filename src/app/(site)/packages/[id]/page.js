import PackageDetails from "@/components/PackageDetails";

export const metadata = { title: "Package Details" };

export default async function PackageDetailsPage({ params }) {
  const { id } = await params;
  return <PackageDetails id={id} />;
}
