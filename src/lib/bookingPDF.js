// Render browser-shaped text so Bengali names and addresses survive PDF export.
export async function makeDocument(b) {
  const { jsPDF } = await import("jspdf");
  await document.fonts.ready;
  const doc = new jsPDF({ unit: "pt", format: "a4", compress: true });
  const canvas = document.createElement("canvas");
  canvas.width = 1240;
  canvas.height = 1754;
  const c = canvas.getContext("2d");
  const paid = b.paymentStatus === "Paid",
    refunded = b.paymentStatus === "Refunded";
  const title = refunded
    ? "Refund summary"
    : paid
      ? "Invoice"
      : "Booking summary";
  const money = (n) =>
    "BDT " +
    Number(n).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  const date = (v) =>
    new Date(v).toLocaleDateString("en-GB", {
      timeZone: "Asia/Dhaka",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  let y,
    page = 0;
  function start() {
    if (page++) doc.addPage();
    c.fillStyle = "white";
    c.fillRect(0, 0, 1240, 1754);
    c.fillStyle = "#1f3d2f";
    c.fillRect(0, 0, 1240, 165);
    c.fillStyle = "white";
    c.font = "bold 56px Georgia,serif";
    c.fillText("CaterPro", 80, 100);
    c.font = "bold 40px sans-serif";
    c.textAlign = "right";
    c.fillText(title, 1160, 100);
    c.textAlign = "left";
    y = 245;
  }
  function finish() {
    c.fillStyle = "#1f3d2f";
    c.font = "22px sans-serif";
    c.fillText(
      "CaterPro   /   Booking " + b._id + "   /   Page " + page,
      80,
      1690,
    );
    doc.addImage(
      canvas.toDataURL("image/jpeg", 0.95),
      "JPEG",
      0,
      0,
      595.28,
      841.89,
    );
  }
  function row(value, bold = false) {
    const font = bold ? "bold 34px sans-serif" : "28px sans-serif";
    c.font = font;
    function draw(line) {
      if (y > 1590) {
        finish();
        start();
      }
      c.font = font;
      c.fillStyle = bold ? "#ad411b" : "#1f3d2f";
      c.fillText(line, 80, y);
      y += 48;
    }
    let line = "";
    for (const word of String(value).split(/\s+/)) {
      if (c.measureText(line + " " + word).width > 1070 && line) {
        draw(line);
        line = "";
      }
      for (const ch of (line ? " " : "") + word) {
        if (c.measureText(line + ch).width > 1070) {
          draw(line);
          line = "";
        }
        line += ch;
      }
    }
    draw(line);
    y += 8;
  }
  start();
  row(b.packageSnapshot.name, true);
  row("Booking ID   " + b._id);
  row("Customer   " + b.customerName);
  row("Catering partner   " + b.managerName);
  row(b.eventType + "   /   " + date(b.eventDate) + "   /   " + b.location);
  row("Event status   " + b.status + "   /   Payment   " + b.paymentStatus);
  if (b.specialInstructions) row("Instructions   " + b.specialInstructions);
  y += 18;
  row("Booking total", true);
  row(
    money(b.pricePerPerson) +
      " × " +
      b.guestCount +
      " guests = " +
      money(b.totalAmount),
    true,
  );
  if (paid || refunded) {
    row("Transaction   " + b.transactionId);
    row("Paid on   " + date(b.paidAt) + "   /   Stripe");
    if (b.refundedAmount) {
      row("Refund   " + money(b.refundedAmount));
      row("Net paid   " + money(b.totalAmount - b.refundedAmount), true);
    }
  } else
    row(
      "Payment is due only after service completion. This summary is not proof of payment.",
    );
  y += 18;
  row("Included menu", true);
  for (const [i, item] of (b.packageSnapshot.menuItems || []).entries())
    row(i + 1 + ". " + item.name + "  /  " + item.category);
  finish();
  return {
    doc,
    filename: "CaterPro-" + title.replace(" ", "-") + "-" + b._id + ".pdf",
  };
}
