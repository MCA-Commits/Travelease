function sanitizePdfText(value) {
  return String(value ?? '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatDisplayDate(value) {
  if (!value) return 'N/A';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function drawText(commands, { x, y, text, font = 'F1', size = 10, color = '0.10 0.10 0.14' }) {
  commands.push('BT');
  commands.push(`/${font} ${size} Tf`);
  commands.push(`${color} rg`);
  commands.push(`1 0 0 1 ${x} ${y} Tm`);
  commands.push(`(${sanitizePdfText(text)}) Tj`);
  commands.push('ET');
}

function drawRect(commands, { x, y, w, h, fill, stroke, lineWidth = 1 }) {
  commands.push('q');
  if (lineWidth) commands.push(`${lineWidth} w`);
  if (fill) commands.push(`${fill} rg`);
  if (stroke) commands.push(`${stroke} RG`);
  commands.push(`${x} ${y} ${w} ${h} re`);
  if (fill && stroke) commands.push('B');
  else if (fill) commands.push('f');
  else commands.push('S');
  commands.push('Q');
}

export function buildInvoicePdfBytes(invoice) {
  const cmds = [];
  const marginX = 44;
  const contentW = 524;

  // Outer card border
  drawRect(cmds, {
    x: marginX,
    y: 52,
    w: contentW,
    h: 696,
    fill: '1 1 1',
    stroke: '0.84 0.85 0.88',
    lineWidth: 1,
  });

  // Obsidian header banner
  drawRect(cmds, {
    x: marginX,
    y: 668,
    w: contentW,
    h: 80,
    fill: '0.043 0.043 0.047',
  });

  // Crimson accent rule
  drawRect(cmds, {
    x: marginX,
    y: 665,
    w: contentW,
    h: 3,
    fill: '0.898 0.035 0.078',
  });

  drawText(cmds, {
    x: marginX + 24,
    y: 716,
    text: 'TRAVELEASE',
    font: 'F2',
    size: 20,
    color: '1 1 1',
  });
  drawText(cmds, {
    x: marginX + 24,
    y: 694,
    text: 'OFFICIAL PAYMENT RECEIPT & TAX INVOICE',
    font: 'F2',
    size: 9,
    color: '0.898 0.035 0.078',
  });

  drawText(cmds, {
    x: marginX + contentW - 185,
    y: 718,
    text: 'INVOICE NUMBER',
    font: 'F1',
    size: 8,
    color: '0.72 0.72 0.76',
  });
  drawText(cmds, {
    x: marginX + contentW - 185,
    y: 696,
    text: invoice.invoiceNumber || invoice.id,
    font: 'F2',
    size: 14,
    color: '1 1 1',
  });

  // Package & Paid Status
  drawText(cmds, {
    x: marginX + 24,
    y: 632,
    text: invoice.packageName || 'TravelEase Tour Package',
    font: 'F2',
    size: 16,
    color: '0.07 0.07 0.09',
  });
  drawText(cmds, {
    x: marginX + 24,
    y: 612,
    text: `Destination: ${invoice.destination || 'N/A'}  |  Booking Ref: ${invoice.bookingReference || invoice.bookingId}`,
    font: 'F1',
    size: 10,
    color: '0.35 0.36 0.42',
  });

  drawRect(cmds, {
    x: marginX + contentW - 118,
    y: 616,
    w: 94,
    h: 24,
    fill: '0.92 0.99 0.94',
    stroke: '0.13 0.77 0.37',
    lineWidth: 1.2,
  });
  drawText(cmds, {
    x: marginX + contentW - 92,
    y: 624,
    text: String(invoice.paymentStatus || 'PAID').toUpperCase(),
    font: 'F2',
    size: 9.5,
    color: '0.07 0.45 0.20',
  });

  drawRect(cmds, {
    x: marginX + 24,
    y: 595,
    w: contentW - 48,
    h: 1,
    fill: '0.90 0.91 0.93',
  });

  const col1X = marginX + 24;
  const col2X = marginX + 276;
  const detailRows = [
    [
      { label: 'INVOICE NUMBER', value: invoice.invoiceNumber || 'N/A' },
      { label: 'BOOKING ID', value: invoice.bookingReference || invoice.bookingId || 'N/A' },
    ],
    [
      { label: 'BILLED TO (CUSTOMER)', value: invoice.customerName || 'N/A' },
      { label: 'CUSTOMER EMAIL', value: invoice.customerEmail || 'N/A' },
    ],
    [
      { label: 'PHONE NUMBER', value: invoice.customerPhone || 'N/A' },
      {
        label: 'TRAVELLERS',
        value: `${invoice.travellers || 1} ${(invoice.travellers || 1) === 1 ? 'Person' : 'People'}`,
      },
    ],
    [
      { label: 'DESTINATION', value: invoice.destination || 'N/A' },
      { label: 'TRAVEL DATE', value: formatDisplayDate(invoice.travelDate) },
    ],
    [
      { label: 'PAYMENT DATE', value: formatDisplayDate(invoice.paymentDate || invoice.issuedAt) },
      { label: 'PAYMENT METHOD', value: invoice.paymentMethod || 'Sandbox Payment' },
    ],
  ];

  let cursorY = 564;
  for (const [left, right] of detailRows) {
    drawRect(cmds, {
      x: col1X,
      y: cursorY - 12,
      w: 232,
      h: 42,
      fill: '0.975 0.977 0.985',
      stroke: '0.90 0.91 0.93',
      lineWidth: 0.75,
    });
    drawText(cmds, {
      x: col1X + 10,
      y: cursorY + 16,
      text: left.label,
      font: 'F2',
      size: 7.5,
      color: '0.45 0.46 0.52',
    });
    drawText(cmds, {
      x: col1X + 10,
      y: cursorY - 1,
      text: left.value,
      font: 'F2',
      size: 10,
      color: '0.09 0.09 0.12',
    });

    drawRect(cmds, {
      x: col2X,
      y: cursorY - 12,
      w: 224,
      h: 42,
      fill: '0.975 0.977 0.985',
      stroke: '0.90 0.91 0.93',
      lineWidth: 0.75,
    });
    drawText(cmds, {
      x: col2X + 10,
      y: cursorY + 16,
      text: right.label,
      font: 'F2',
      size: 7.5,
      color: '0.45 0.46 0.52',
    });
    drawText(cmds, {
      x: col2X + 10,
      y: cursorY - 1,
      text: right.value,
      font: 'F2',
      size: 10,
      color: '0.09 0.09 0.12',
    });

    cursorY -= 54;
  }

  // Transaction reference strip
  drawRect(cmds, {
    x: col1X,
    y: cursorY - 12,
    w: contentW - 48,
    h: 42,
    fill: '0.975 0.977 0.985',
    stroke: '0.90 0.91 0.93',
    lineWidth: 0.75,
  });
  drawText(cmds, {
    x: col1X + 10,
    y: cursorY + 16,
    text: 'VERIFIED TRANSACTION REFERENCE',
    font: 'F2',
    size: 7.5,
    color: '0.45 0.46 0.52',
  });
  drawText(cmds, {
    x: col1X + 10,
    y: cursorY - 1,
    text: `${invoice.transactionId || 'N/A'}  |  Issued ${formatDisplayDate(invoice.issuedAt)}`,
    font: 'F2',
    size: 10,
    color: '0.09 0.09 0.12',
  });

  // Dashed divider
  cmds.push('q');
  cmds.push('0.78 0.79 0.82 RG');
  cmds.push('1 w');
  cmds.push('[5 4] 0 d');
  cmds.push(`${marginX + 16} 214 m ${marginX + contentW - 16} 214 l S`);
  cmds.push('Q');

  // Total Paid Box
  drawRect(cmds, {
    x: col1X,
    y: 132,
    w: contentW - 48,
    h: 62,
    fill: '0.996 0.949 0.953',
    stroke: '0.898 0.035 0.078',
    lineWidth: 1,
  });
  drawText(cmds, {
    x: col1X + 16,
    y: 168,
    text: 'TOTAL AMOUNT PAID',
    font: 'F2',
    size: 8.5,
    color: '0.45 0.14 0.17',
  });
  drawText(cmds, {
    x: col1X + 16,
    y: 148,
    text: `Payment Status: ${invoice.paymentStatus || 'Paid'}  |  ${invoice.travellers || 1} ${(invoice.travellers || 1) === 1 ? 'traveller' : 'travellers'}`,
    font: 'F1',
    size: 9.5,
    color: '0.35 0.36 0.42',
  });
  drawText(cmds, {
    x: marginX + contentW - 154,
    y: 154,
    text: `$${Number(invoice.amount || 0).toLocaleString('en-US')}`,
    font: 'F2',
    size: 22,
    color: '0.898 0.035 0.078',
  });

  // Footer
  drawText(cmds, {
    x: col1X,
    y: 92,
    text: 'This is a computer-generated invoice from TravelEase. No physical signature is required.',
    font: 'F1',
    size: 8.5,
    color: '0.42 0.43 0.48',
  });
  drawText(cmds, {
    x: col1X,
    y: 76,
    text: `TravelEase Billing Support: billing@travelease.example  |  Booking ${invoice.bookingReference || invoice.bookingId}`,
    font: 'F1',
    size: 8,
    color: '0.52 0.53 0.58',
  });

  const streamContent = `${cmds.join('\n')}\n`;
  const encoder = new TextEncoder();
  const streamByteLength = encoder.encode(streamContent).length;

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamByteLength} >>\nstream\n${streamContent}endstream\nendobj\n`,
  ];

  const header = '%PDF-1.4\n';
  let body = '';
  const offsets = [0];
  let currentOffset = encoder.encode(header).length;

  for (const obj of objects) {
    offsets.push(currentOffset);
    body += obj;
    currentOffset += encoder.encode(obj).length;
  }

  const xrefOffset = currentOffset;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i += 1) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }

  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return encoder.encode(header + body + xref + trailer);
}

export function downloadInvoicePdf(invoice) {
  const bytes = buildInvoicePdfBytes(invoice);
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const safeNum = String(invoice.invoiceNumber || invoice.id || 'invoice').replace(/[^a-zA-Z0-9_-]/g, '');
  anchor.href = url;
  anchor.download = `TravelEase-Invoice-${safeNum}.pdf`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
