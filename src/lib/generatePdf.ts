// deps you already use:
import jsPDF from 'jspdf';
import QRCode from 'qrcode';
import JsBarcode from 'jsbarcode';
/** 👉 Replace this with a real base64 string of NotoNastaliqUrdu-Regular.ttf (or your preferred Urdu font) */
const URDU_TTF_BASE64 = 'data:font/ttf;base64,AA...'; // <-- put actual base64 here
const URDU_FONT_NAME = 'NotoNastaliqUrdu';
const URDU_FONT_FILE = 'NotoNastaliqUrdu-Regular.ttf';

const URDU_NOTE =
  'نوٹ: یہ ٹرانزیکشن تاریخِ اجرا سے سات دنوں تک کے لیے قابلِ استعمال ہے۔ ای اسٹامپ کی تصدیق بذریعہ ویب سائٹ یا کیو آر کوڈ کی جا سکتی ہے۔';

/** Format helpers to match the sample look */
export const formatDateTime = (iso?: string) => {
  try {
    const d = iso ? new Date(iso) : new Date()
    // Example: 29-Aug-2025 2:55:10 PM
    const day = String(d.getDate()).padStart(2, '0')
    const mon = d.toLocaleString('en-GB', { month: 'short' })
    const yr  = d.getFullYear()
    const time = d.toLocaleTimeString('en-GB', { hour12: true })
    return `${day}-${mon}-${yr} ${time}`
  } catch { return '' }
}
/** 13-digit -> xxxxx-xxxxxxx-x  (returns null if not 13 digits) */
export function formatCnic13(input: string | number): string | null {
    const d = String(input).replace(/\D/g, "");
    if (d.length !== 13) return null;
    return d.replace(/^(\d{5})(\d{7})(\d)$/, "$1-$2-$3");
  }
  

export async function generateStampPDF(report: any) {
  const pdf = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' })
  pdf.setFont('helvetica', 'normal')
  pdf.setTextColor(0, 0, 0)

  // ======= Layout constants (mm) tuned to sample =======
  const PAGE = { w: 210, h: 297 }
  const L = 20            // left col x for labels
  const V = 78            // value column x
  const ROW = 6           // row height
  let y = 70              // details start y

  // ======= Header =======
  pdf.setFontSize(9)
  pdf.text(
    new Intl.DateTimeFormat('en-US', { dateStyle: 'short', timeStyle: 'short' })
      .format(report?.generatedAt ? new Date(report.generatedAt) : new Date()),
    15, 12
  )

  pdf.setFontSize(9)
  pdf.text('Government of Punjab-eStamping Vendor Portal', PAGE.w / 2, 12, { align: 'center' })

  // E-STAMP (blue + underline)
  pdf.setTextColor(0, 0, 0)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(18)
  const cx = PAGE.w / 2
  const titleY = 28
  const title = 'E-STAMP'
  pdf.text(title, cx, titleY, { align: 'center' })
  // underline
  const tw = pdf.getTextWidth(title)
  pdf.setDrawColor(0, 0, 0)
  pdf.setLineWidth(0.4)
  pdf.line(cx - tw / 2, titleY + 1.2, cx + tw / 2, titleY + 1.2)

  // Reset color to black
  pdf.setTextColor(0, 0, 0)

  // ======= Barcode (left) & QR (right) =======
  // Barcode
  {
    const bcCanvas = document.createElement('canvas')
    JsBarcode(bcCanvas, String(report?.reportId ?? 'PB-LHR-563E6CA0AEAC7734'), {
      format: 'CODE128',
      width: 1,         // narrow bars → crisp when scaled
      height: 20,
      margin: 0,
      displayValue: false,
      background: '#ffffff',
      lineColor: '#000000',
    })
    const bc = bcCanvas.toDataURL('image/png')
    // position similar to sample
    pdf.addImage(bc, 'PNG', 20, 40, 60, 10) // x, y, w, h
  }

  // QR + caption
  {
    const baseUrl = window.location.origin
    const qrUrl = `${baseUrl}/reports/${encodeURIComponent(report?._id ?? '')}`
    const qrPng = await QRCode.toDataURL(qrUrl, { errorCorrectionLevel: 'M', margin: 0, scale: 6 })
    pdf.addImage(qrPng, 'PNG', 145, 40, 28, 28)
    pdf.setFontSize(8.5)
    y += 4
    pdf.text('Scan for online verification', 162, 72, { align: 'center' })
  }

  // ======= Details =======
  const labelGrey = [110, 110, 110] as const // subtle grey like sample
  const valBlack  = [0, 0, 0] as const

  const addRow = (label: string, value: string, opts?: { boldValue?: boolean }) => {
    pdf.setTextColor(...labelGrey)
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(11)
    pdf.text(`${label} :`, L, y)

    pdf.setTextColor(...valBlack)
    pdf.setFont('helvetica', opts?.boldValue ? 'bold' : 'normal')
    // wrap long values to ~110mm width
    const lines = pdf.splitTextToSize(value ?? '', 110)
    lines.forEach((ln: string, i: number) => pdf.text(ln, V, y + i * (ROW - 1.2)))
    y += Math.max(ROW, (ROW - 1.2) * (lines.length || 1))
  }

  addRow('ID', String(report?.reportId ?? 'PB-LHR-563E6CA0AEAC7734'), { boldValue: true })
  addRow('Type', String(report?.stampPurpose ?? 'Low Denomination'), { boldValue: true })
  addRow('Amount', `Rs ${report?.denomination ?? '300'}/-`, { boldValue: true })
  y += 6

  // Description in darker grey (like sample)
  pdf.setTextColor(...labelGrey); pdf.setFont('helvetica', 'normal'); pdf.setFontSize(11)
  pdf.text('Description :', L, y)
  pdf.setTextColor(70, 70, 70)
  const descLines = pdf.splitTextToSize(
    String(report?.reason ?? 'AGREEMENT OR MEMORANDUM OF AN AGREEMENT - 5(ccc)'),
    110
  )
  descLines.forEach((ln: string, i: number) => pdf.text(ln, V, y + i * (ROW - 1.2)))
  y += Math.max(ROW, (ROW - 1.2) * (descLines.length || 1))

  const titleCase = (v: unknown) =>
    String(v ?? '')
      .toLowerCase()
      .replace(/\p{L}[\p{L}\p{M}'-]*/gu, w => w[0]!.toUpperCase() + w.slice(1));
  
  addRow(
    'Applicant',
    `${titleCase(report?.applicantName ?? 'Abu Bakar Siddique')} [${formatCnic13(report?.applicantCNIC) ?? '35202-8475063-1'}]`
  );
  
  addRow('S/O', titleCase(report?.relationName ?? 'Abdul Khaliq Qudoosi'))
  addRow('Agent', titleCase(report?.agentName ?? 'Self'))
  addRow('Address', String(report?.applicantAddress ?? 'Lahore'))

  addRow('Issue Date', formatDateTime(report?.date))
  addRow('Delisted On/Validity', formatDateTime(report?.expiresAt))
  addRow('Amount in Words', String(report?.amountInWords ?? 'Three Hundred Rupees Only'))
  addRow('Reason', String(report?.reason ?? 'Agreement'))
  addRow('Vendor Information', String(report?.vendorInfo ?? 'Atif Manzoor | PB-LHR-438 | Wapda Town lhr'))

  // ======= Footer box with Urdu text (rendered via canvas to keep script shaping) =======
  const boxY = Math.max(y + 10, 180)
  pdf.setDrawColor(0, 0, 0); pdf.setLineWidth(0.4)
  pdf.rect(20, boxY, 170, 24)

  const urduImg = await renderUrduToImage(URDU_NOTE, 160, 20);
pdf.addImage(urduImg, 'PNG', 25, boxY + 4, 160, 16);


  // ======= Save =======
  const fileId = (report?.reportId || report?._id || 'stamp').toString().slice(0, 24)
  pdf.save(`e-stamp-${fileId}.pdf`)
}

/**
 * Render RTL Urdu text to an offscreen canvas using the browser’s text engine,
 * then return a PNG dataURL. This avoids jsPDF’s complex-script limitations.
 * width/height are given in mm for convenience.
 */
async function renderUrduToImage(text: string, wMm: number, hMm: number): Promise<string> {
    const mmToPx = (mm: number) => Math.round((mm / 25.4) * 96);
    const W = mmToPx(wMm), H = mmToPx(hMm);
  
    const cnv = document.createElement('canvas');
    cnv.width = W; cnv.height = H;
    const ctx = cnv.getContext('2d')!;
  
    // Pick an Urdu-capable font you’ve loaded via <link> or @font-face
    ctx.font = '12px "Noto Nastaliq Urdu","Noto Naskh Arabic","Jameel Noori Nastaleeq",serif';
    ctx.fillStyle = '#000';
    ctx.textBaseline = 'middle';
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
  
    const maxWidth = W - 24;        // padding
    const words = text.split(/\s+/);
    const lines: string[] = [];
    let line = '';
  
    // Build line in natural RTL order; no per-word reversing
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;   // append to the RIGHT logically
      if (ctx.measureText(candidate).width <= maxWidth) {
        line = candidate;
      } else {
        if (line) lines.push(line);
        line = word;
      }
    }
    if (line) lines.push(line);
  
    const lh = 22;                                  // line height px
    const totalH = lh * lines.length;
    let y = H / 2 - totalH / 2 + lh / 2;
    const x = W - 12;                               // right padding
    for (const ln of lines) {
      ctx.fillText(ln, x, y);
      y += lh;
    }
    return cnv.toDataURL('image/png');
  }
  
