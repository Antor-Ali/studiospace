"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";

export interface InvoiceBooking {
  _id: string;
  studioTitle: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  totalHours: number;
  totalPrice: number;
  securityDeposit: number;
  status: string;
}

interface InvoiceButtonProps {
  booking: InvoiceBooking;
  renterName: string;
  renterEmail: string;
  hostName?: string;
}

const formatMoney = (value: number) =>
  `BDT ${Number(value || 0).toLocaleString("en-BD", {
    minimumFractionDigits: 2,
  })}`;

/**
 * Generates a downloadable PDF booking invoice (optional feature)
 * using jsPDF entirely on the client — no server round trip.
 */
export default function InvoiceButton({
  booking,
  renterName,
  renterEmail,
  hostName,
}: InvoiceButtonProps) {
  const [generating, setGenerating] = useState(false);

  const handleDownload = async () => {
    try {
      setGenerating(true);

      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ unit: "pt", format: "a4" });

      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 48;
      let y = 64;

      // Header band
      doc.setFillColor(255, 107, 53);
      doc.rect(0, 0, pageWidth, 96, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(24);
      doc.text("StudioSpace", margin, y);

      doc.setFontSize(11);
      doc.setFont("helvetica", "normal");
      doc.text("Booking Invoice", margin, y + 20);

      doc.setFontSize(9);
      doc.text(
        `Issued: ${new Date().toLocaleDateString("en-GB")}`,
        pageWidth - margin,
        y,
        { align: "right" }
      );

      // Invoice reference
      y = 136;
      doc.setTextColor(30, 30, 30);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text(`Invoice #SS-${booking._id.slice(-8).toUpperCase()}`, margin, y);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(90, 90, 90);
      doc.text(`Status: ${booking.status}`, margin, y + 16);

      // Billed to / host
      y += 48;
      doc.setTextColor(30, 30, 30);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text("BILLED TO", margin, y);
      if (hostName) doc.text("HOST", pageWidth / 2 + 12, y);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(70, 70, 70);
      doc.text(renterName, margin, y + 16);
      doc.text(renterEmail, margin, y + 30);
      if (hostName) doc.text(hostName, pageWidth / 2 + 12, y + 16);

      // Booking details table
      y += 64;
      doc.setDrawColor(220, 220, 220);
      doc.line(margin, y - 12, pageWidth - margin, y - 12);

      const rows: Array<[string, string]> = [
        ["Studio", booking.studioTitle],
        ["Date", booking.bookingDate],
        ["Time", `${booking.startTime} - ${booking.endTime}`],
        ["Duration", `${booking.totalHours} hour(s)`],
      ];

      doc.setFontSize(10);
      rows.forEach(([label, value]) => {
        doc.setTextColor(120, 120, 120);
        doc.setFont("helvetica", "normal");
        doc.text(label, margin, y);
        doc.setTextColor(30, 30, 30);
        doc.setFont("helvetica", "bold");
        doc.text(value, margin + 130, y);
        y += 20;
      });

      // Totals
      y += 8;
      doc.line(margin, y - 12, pageWidth - margin, y - 12);

      const totals: Array<[string, string, boolean]> = [
        ["Rental total", formatMoney(booking.totalPrice), false],
        ["Security deposit (refundable)", formatMoney(booking.securityDeposit), false],
        [
          "Amount due",
          formatMoney(
            booking.totalPrice + Number(booking.securityDeposit || 0)
          ),
          true,
        ],
      ];

      totals.forEach(([label, value, strong]) => {
        doc.setFont("helvetica", strong ? "bold" : "normal");
        doc.setFontSize(strong ? 12 : 10);
        doc.setTextColor(strong ? 255 : 70, strong ? 107 : 70, strong ? 53 : 70);
        doc.text(label, pageWidth - margin - 200, y);
        doc.text(value, pageWidth - margin, y, { align: "right" });
        y += strong ? 24 : 18;
      });

      // Footer
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(
        "StudioSpace - Peer-to-Powered Creative Workspace Marketplace",
        margin,
        780
      );
      doc.text(
        "Thank you for booking with StudioSpace.",
        pageWidth - margin,
        780,
        { align: "right" }
      );

      doc.save(`studiospace-invoice-${booking._id.slice(-8)}.pdf`);
      toast.success("Invoice downloaded.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not generate the invoice."
      );
    } finally {
      setGenerating(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={generating}
      className="flex items-center gap-2 rounded-lg border border-indigo-600 px-4 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50 disabled:opacity-60"
    >
      {generating ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Download className="h-4 w-4" />
      )}
      Invoice PDF
    </button>
  );
}
