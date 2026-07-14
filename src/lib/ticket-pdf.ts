import { jsPDF } from "jspdf";

export type TicketPdfData = {
  displayCode: string;
  categoryName: string;
  categoryCode: string;
  createdAt?: string | Date;
};

export function buildTicketPdf(ticket: TicketPdfData) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: [80, 120],
  });

  const when = ticket.createdAt
    ? new Date(ticket.createdAt).toLocaleString()
    : new Date().toLocaleString();

  doc.setFillColor(15, 118, 110);
  doc.rect(0, 0, 80, 18, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("CareQueue", 40, 11, { align: "center" });

  doc.setTextColor(30, 30, 30);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Your queue ticket", 40, 28, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(28);
  doc.text(ticket.displayCode, 40, 48, { align: "center" });

  doc.setFontSize(12);
  doc.text(ticket.categoryName, 40, 60, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(90, 90, 90);
  doc.text(`Category: ${ticket.categoryCode}`, 40, 70, { align: "center" });
  doc.text(when, 40, 78, { align: "center" });
  doc.text("Please wait for your number", 40, 92, { align: "center" });
  doc.text("on the live board.", 40, 98, { align: "center" });

  return doc;
}

/** Creates PDF, opens print dialog, resolves when print dialog closes (or fallback). */
export function printTicketPdf(ticket: TicketPdfData): Promise<void> {
  return new Promise((resolve) => {
    const doc = buildTicketPdf(ticket);
    doc.autoPrint();
    const blob = doc.output("blob");
    const url = URL.createObjectURL(blob);

    const frame = document.createElement("iframe");
    frame.style.position = "fixed";
    frame.style.right = "0";
    frame.style.bottom = "0";
    frame.style.width = "0";
    frame.style.height = "0";
    frame.style.border = "0";
    frame.src = url;
    document.body.appendChild(frame);

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(fallback);
      try {
        document.body.removeChild(frame);
      } catch {
        /* ignore */
      }
      URL.revokeObjectURL(url);
      resolve();
    };

    // Some browsers never fire afterprint for iframe — fallback returns home.
    const fallback = window.setTimeout(finish, 12000);

    frame.onload = () => {
      const win = frame.contentWindow;
      if (!win) {
        finish();
        return;
      }
      win.focus();
      win.addEventListener("afterprint", finish);
      try {
        win.print();
      } catch {
        finish();
      }
    };
  });
}
