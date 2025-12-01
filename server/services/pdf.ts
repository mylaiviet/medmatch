import { jsPDF } from "jspdf";

export function generateAgreementPDF(agreementText: string): Buffer {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "letter",
  });

  // Set font
  doc.setFont("helvetica");

  // Title
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("COLLABORATIVE PRACTICE AGREEMENT", 105, 20, { align: "center" });

  // Reset to normal font
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  // Split text into lines and add to PDF
  const lines = doc.splitTextToSize(agreementText, 170);

  let y = 35;
  const lineHeight = 5;
  const pageHeight = 279; // Letter size height in mm
  const margin = 20;

  for (const line of lines) {
    // Check if we need a new page
    if (y + lineHeight > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }

    // Bold section headers (lines ending with colon or all caps)
    if (line.match(/^[A-Z\s]+:?$/) || line.match(/^\d+\.\d+/)) {
      doc.setFont("helvetica", "bold");
    } else {
      doc.setFont("helvetica", "normal");
    }

    doc.text(line, margin, y);
    y += lineHeight;
  }

  // Return as buffer
  return Buffer.from(doc.output("arraybuffer"));
}
