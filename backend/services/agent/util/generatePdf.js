
import PDFDocument from "pdfkit";

const COLORS = {
  primary: "#2563EB",
  dark: "#111827",
  text: "#374151",
  muted: "#6B7280",
  light: "#F3F6FC",
  border: "#E5E7EB",
};

const normalizePdfText = (value) =>
  String(value ?? "")
    .replace(/[\u00ad\u200b-\u200f\u202a-\u202e\u2060\ufeff]/g, "")
    .replace(/[\u2010-\u2015\u2212]/g, "-")
    .replace(/\u00a0/g, " ")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\u2026/g, "...")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, " ");

export const generatePdf = async (data) => {
  return new Promise((resolve, reject) => {
    try {
      const title = normalizePdfText(
        data?.title || "Untitled Document"
      );

      const subtitle = normalizePdfText(data?.subtitle);

      const sections = Array.isArray(data?.sections)
        ? data.sections
        : [];

      const doc = new PDFDocument({
        size: "A4",
        margins: {
          top: 62,
          bottom: 45,
          left: 40,
          right: 40,
        },
        bufferPages: true,
        autoFirstPage: true,
        info: {
          Author: "SinceWhen.AI",
          Title: title,
          Creator: "SinceWhen.AI",
          Subject: subtitle || "AI Generated Document",
        },
      });

      const chunks = [];

      doc.on("data", (chunk) => chunks.push(chunk));

      doc.on("error", reject);

      doc.on("end", () => {
        resolve(Buffer.concat(chunks));
      });

      const pageWidth = doc.page.width;
      const pageHeight = doc.page.height;

      const left = doc.page.margins.left;
      const right = pageWidth - doc.page.margins.right;

      const contentWidth = right - left;

      const bottomLimit =
        pageHeight - doc.page.margins.bottom - 30;

      // --------------------------------
      // HEADER
      // --------------------------------

      const drawHeader = () => {
        const contentX = doc.x;
        const contentY = doc.y;

        doc.save();

        doc
          .rect(0, 0, pageWidth, 3)
          .fill(COLORS.primary);

        doc
          .font("Helvetica-Bold")
          .fontSize(12)
          .fillColor(COLORS.dark)
          .text("SinceWhen", left, 23, {
            continued: true,
            lineBreak: false,
          })
          .fillColor(COLORS.primary)
          .text(".AI", {
            lineBreak: false,
          });

        doc
          .font("Helvetica")
          .fontSize(7.5)
          .fillColor(COLORS.muted)
          .text("AI GENERATED DOCUMENT", right - 145, 27, {
            width: 145,
            align: "right",
            lineBreak: false,
            characterSpacing: 0.7,
          });

        doc
          .moveTo(left, 45)
          .lineTo(right, 45)
          .lineWidth(0.6)
          .strokeColor(COLORS.border)
          .stroke();

        doc.restore();
        doc.x = contentX;
        doc.y = contentY;
      };

      // --------------------------------
      // FOOTER
      // --------------------------------

      const drawFooter = (pageNumber, totalPages) => {
        doc.save();

        const footerY =
          pageHeight - doc.page.margins.bottom - 20;

        doc
          .moveTo(left, footerY - 10)
          .lineTo(right, footerY - 10)
          .lineWidth(0.6)
          .strokeColor(COLORS.border)
          .stroke();

        doc
          .font("Helvetica")
          .fontSize(7.5)
          .fillColor(COLORS.muted)
          .text("Generated with SinceWhen.AI", left, footerY, {
            lineBreak: false,
          });

        doc
          .font("Helvetica-Bold")
          .fontSize(7.5)
          .fillColor(COLORS.dark)
          .text(
            `PAGE ${pageNumber} OF ${totalPages}`,
            right - 100,
            footerY,
            {
              width: 100,
              align: "right",
              lineBreak: false,
            }
          );

        doc.restore();
      };

      // Draw header on every newly created page.
      doc.on("pageAdded", drawHeader);

      // --------------------------------
      // SPACE MANAGEMENT
      // --------------------------------

      const ensureSpace = (requiredHeight) => {
        if (
          doc.y + requiredHeight > bottomLimit &&
          doc.y > doc.page.margins.top
        ) {
          doc.addPage();
        }
      };

      // --------------------------------
      // TITLE SECTION
      // --------------------------------

      const titleWidth = contentWidth - 40;

      doc.font("Helvetica-Bold").fontSize(25);
      const titleHeight = doc.heightOfString(title, {
        width: titleWidth,
        lineGap: 2,
      });

      doc.font("Helvetica").fontSize(10.5);
      const subtitleHeight = subtitle
        ? doc.heightOfString(subtitle, {
            width: titleWidth,
            lineGap: 2,
          })
        : 0;

      const panelHeight =
        26 + titleHeight + (subtitle ? subtitleHeight + 6 : 0) + 10;

      ensureSpace(panelHeight + 20);

      const panelY = doc.y;

      doc
        .roundedRect(left, panelY, contentWidth, panelHeight, 8)
        .fill(COLORS.light);

      doc
        .roundedRect(left, panelY, 4, panelHeight, 2)
        .fill(COLORS.primary);

      doc
        .font("Helvetica-Bold")
        .fontSize(25)
        .fillColor(COLORS.dark)
        .text(title, left + 18, panelY + 12, {
          width: titleWidth,
          lineGap: 2,
        });

      if (subtitle) {
        doc
          .font("Helvetica")
          .fontSize(10.5)
          .fillColor(COLORS.muted)
          .text(subtitle, left + 18, doc.y + 4, {
            width: titleWidth,
            lineGap: 2,
          });
      }

      doc.y = panelY + panelHeight + 20;

      // --------------------------------
      // SECTIONS
      // --------------------------------

      sections.forEach((section, index) => {
        const heading = normalizePdfText(section?.heading);

        const points = Array.isArray(section?.points)
          ? section.points
              .map(normalizePdfText)
              .filter((point) => point.trim())
          : [];

        if (!heading && points.length === 0) return;

        if (heading) {
          doc.font("Helvetica-Bold").fontSize(13.5);
        }
        const headingHeight = heading
          ? doc.heightOfString(heading, {
              width: contentWidth - 37,
              lineGap: 2,
            })
          : 0;

        // Keep heading and section number together.
        ensureSpace(headingHeight + 35);

        const headingY = doc.y;

        // Section number
        doc
          .roundedRect(left, headingY, 23, 23, 5)
          .fill(COLORS.light);

        doc
          .font("Helvetica-Bold")
          .fontSize(9)
          .fillColor(COLORS.primary)
          .text(
            String(index + 1).padStart(2, "0"),
            left,
            headingY + 7,
            {
              width: 23,
              align: "center",
              lineBreak: false,
            }
          );

        // Heading
        if (heading) {
          doc
            .font("Helvetica-Bold")
            .fontSize(13.5)
            .fillColor(COLORS.dark)
            .text(heading, left + 34, headingY + 3, {
              width: contentWidth - 34,
              lineGap: 2,
            });
        }

        doc.y = Math.max(doc.y, headingY + 23) + 6;

        // Accent line
        doc
          .moveTo(left, doc.y)
          .lineTo(left + 30, doc.y)
          .lineWidth(1.8)
          .strokeColor(COLORS.primary)
          .stroke();

        doc.moveDown(0.25);

        // --------------------------------
        // BULLET POINTS
        // --------------------------------

        points.forEach((point) => {
          const textX = left + 16;
          const textWidth = contentWidth - 16;

          doc.font("Helvetica").fontSize(10.5);
          const pointHeight = doc.heightOfString(point, {
            width: textWidth,
            lineGap: 2,
          });

          // Reserve space before rendering.
          ensureSpace(pointHeight + 8);

          const pointY = doc.y;

          // Bullet
          doc
            .circle(left + 4, pointY + 6, 2)
            .fill(COLORS.primary);

          // Text
          doc
            .font("Helvetica")
            .fontSize(10.5)
            .fillColor(COLORS.text)
            .text(point, textX, pointY, {
              width: textWidth,
              lineGap: 2,
            });

          doc.moveDown(0.15);
        });

        doc.moveDown(0.25);
      });

      // --------------------------------
      // DOCUMENT END NOTE
      // --------------------------------

      const endNoteHeight = 35;

      if (doc.y + endNoteHeight <= bottomLimit) {
        doc.moveDown(0.3);

        doc
          .moveTo(left, doc.y)
          .lineTo(right, doc.y)
          .lineWidth(0.6)
          .strokeColor(COLORS.border)
          .stroke();

        doc.moveDown(0.7);

        doc
          .font("Helvetica")
          .fontSize(8)
          .fillColor(COLORS.muted)
          .text("Crafted with AI. Designed for clarity.", {
            width: contentWidth,
            align: "center",
          });
      }

      // --------------------------------
      // PAGE NUMBERS
      // --------------------------------

      const pageRange = doc.bufferedPageRange();

      const totalPages = pageRange.count;

      for (
        let i = pageRange.start;
        i < pageRange.start + pageRange.count;
        i++
      ) {
        doc.switchToPage(i);

        drawFooter(
          i - pageRange.start + 1,
          totalPages
        );
      }

      // --------------------------------
      // FINALIZE PDF
      // --------------------------------

      doc.end();

    } catch (error) {
      reject(error);
    }
  });
};
