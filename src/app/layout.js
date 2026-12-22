import {WishlistProvider} from "@/components/Wishlist";
import "./globals.css";
import { Toaster } from "sonner";

export const metadata = {
  title: {
    default: "CaterPro — Book trusted catering for every event",
    template: "%s | CaterPro",
  },
  description:
    "CaterPro connects you with verified catering partners. Compare fixed-price packages, book in minutes and pay only after your event is served.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="caterpro">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased">
        <WishlistProvider>{children}</WishlistProvider>
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
