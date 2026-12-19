import { Suspense } from "react";
import SuccessClient from "./SuccessClient";

export const metadata = { title: "Payment" };

export default function PaymentSuccessPage() {
  return (
    <Suspense>
      <SuccessClient />
    </Suspense>
  );
}
