export const currency = (n = 0) =>
  `৳${Number(n).toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;

export const formatDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
    : "—";

export const formatDateTime = (d) =>
  d
    ? new Date(d).toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

export const tomorrowISO = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0];
};

export const FOOD_CATEGORIES = ["Appetizer", "Main Course", "Side Dish", "Dessert", "Beverage"];

export const BOOKING_STEPS = ["Pending", "Confirmed", "Preparation", "In Progress", "Completed"];

export const statusBadge = (status) =>
  ({
    Pending: "badge-warning",
    Confirmed: "badge-info",
    Preparation: "badge-info",
    "In Progress": "badge-accent",
    Completed: "badge-success",
    Rejected: "badge-error",
    Cancelled: "badge-neutral",
    Paid: "badge-success",
    Failed: "badge-error",
    Refunded: "badge-neutral",
    "Awaiting Payment": "badge-warning",
  })[status] || "badge-ghost";

export const paymentLabel = (booking) =>
  booking.status === "Completed" && booking.paymentStatus !== "Paid"
    ? "Awaiting Payment"
    : booking.paymentStatus;

export const fallbackImage =
  "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=80";
