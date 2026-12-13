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

function wrapText(text, maxChars = 76) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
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

function statusColors(status) {
  const normalized = String(status || 'Pending').toLowerCase();
  if (normalized === 'confirmed') {
    return { bg: '0.13 0.77 0.37', text: '0.07 0.45 0.20' };
  }
  if (normalized === 'completed') {
    return { bg: '0.22 0.74 0.97', text: '0.05 0.39 0.56' };
  }
  if (normalized === 'cancelled') {
    return { bg: '0.90 0.04 0.08', text: '0.68 0.03 0.06' };
  }
  return { bg: '0.96 0.62 0.04', text: '0.62 0.38 0.02' };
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

export function buildTicketPdfBytes(booking) {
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
    text: 'OFFICIAL TOUR E-TICKET & RESERVATION PASS',
    font: 'F2',
    size: 9,
    color: '0.898 0.035 0.078',
  });

  drawText(cmds, {
    x: marginX + contentW - 165,
    y: 718,
    text: 'BOOKING REFERENCE',
    font: 'F1',
    size: 8,
    color: '0.72 0.72 0.76',
  });
  drawText(cmds, {
    x: marginX + contentW - 165,
    y: 696,
    text: booking.bookingReference || booking.id,
    font: 'F2',
    size: 16,
    color: '1 1 1',
  });

  // Tour title & status pill
  const statusPalette = statusColors(booking.status);
  drawText(cmds, {
    x: marginX + 24,
    y: 632,
    text: booking.packageName || 'TravelEase Curated Tour',
    font: 'F2',
    size: 17,
    color: '0.07 0.07 0.09',
  });
  drawText(cmds, {
    x: marginX + 24,
    y: 612,
    text: `${booking.destination || ''}${booking.packageLocation ? ` - ${booking.packageLocation}` : ''}${booking.packageDuration ? ` (${booking.packageDuration})` : ''}`,
    font: 'F1',
    size: 10.5,
    color: '0.35 0.36 0.42',
  });

  drawRect(cmds, {
    x: marginX + contentW - 122,
    y: 616,
    w: 98,
    h: 24,
    fill: '0.96 0.97 0.98',
    stroke: statusPalette.bg,
    lineWidth: 1.2,
  });
  drawText(cmds, {
    x: marginX + contentW - 108,
    y: 624,
    text: String(booking.status || 'Pending').toUpperCase(),
    font: 'F2',
    size: 9.5,
    color: statusPalette.text,
  });

  // Divider line
  drawRect(cmds, {
    x: marginX + 24,
    y: 595,
    w: contentW - 48,
    h: 1,
    fill: '0.90 0.91 0.93',
  });

  // Details 2-column grid
  const col1X = marginX + 24;
  const col2X = marginX + 276;
  const detailRows = [
    [
      { label: 'BOOKING ID', value: booking.bookingReference || booking.id },
      { label: 'INTERNAL RECORD ID', value: booking.id || 'N/A' },
    ],
    [
      { label: 'PASSENGER NAME', value: booking.customerName || 'N/A' },
      { label: 'EMAIL ADDRESS', value: booking.customerEmail || 'N/A' },
    ],
    [
      { label: 'PHONE NUMBER', value: booking.customerPhone || 'N/A' },
      { label: 'TRAVELLERS', value: `${booking.travellers || 1} ${(booking.travellers || 1) === 1 ? 'Person' : 'People'}` },
    ],
    [
      { label: 'TRAVEL DATE', value: formatDisplayDate(booking.travelDate) },
      { label: 'BOOKED ON', value: formatDisplayDate(booking.createdAt) },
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
      size: 10.5,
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
      size: 10.5,
      color: '0.09 0.09 0.12',
    });

    cursorY -= 54;
  }

  // Special requests box
  const reqLines = wrapText(
    booking.specialRequests || 'No special requests noted for this reservation.',
    78
  ).slice(0, 3);
  drawRect(cmds, {
    x: col1X,
    y: cursorY - 26,
    w: contentW - 48,
    h: 58,
    fill: '0.975 0.977 0.985',
    stroke: '0.90 0.91 0.93',
    lineWidth: 0.75,
  });
  drawText(cmds, {
    x: col1X + 10,
    y: cursorY + 18,
    text: 'SPECIAL REQUESTS & NOTES',
    font: 'F2',
    size: 7.5,
    color: '0.45 0.46 0.52',
  });
  reqLines.forEach((line, idx) => {
    drawText(cmds, {
      x: col1X + 10,
      y: cursorY + 2 - idx * 13,
      text: line,
      font: 'F1',
      size: 9.5,
      color: '0.20 0.21 0.26',
    });
  });

  cursorY -= 52;

  // Package inclusions if present
  const inclusions = Array.isArray(booking.packageInclusions) ? booking.packageInclusions.slice(0, 4) : [];
  if (inclusions.length > 0) {
    drawText(cmds, {
      x: col1X,
      y: cursorY,
      text: 'INCLUDED IN THIS PACKAGE',
      font: 'F2',
      size: 8.5,
      color: '0.898 0.035 0.078',
    });
    cursorY -= 16;
    inclusions.forEach((item) => {
      drawText(cmds, {
        x: col1X + 8,
        y: cursorY,
        text: `- ${item}`,
        font: 'F1',
        size: 9.5,
        color: '0.22 0.23 0.28',
      });
      cursorY -= 14;
    });
  }

  // Dashed tear-off divider
  cmds.push('q');
  cmds.push('0.78 0.79 0.82 RG');
  cmds.push('1 w');
  cmds.push('[5 4] 0 d');
  cmds.push(`${marginX + 16} 184 m ${marginX + contentW - 16} 184 l S`);
  cmds.push('Q');

  // Total amount box
  drawRect(cmds, {
    x: col1X,
    y: 112,
    w: contentW - 48,
    h: 54,
    fill: '0.996 0.949 0.953',
    stroke: '0.898 0.035 0.078',
    lineWidth: 1,
  });
  drawText(cmds, {
    x: col1X + 16,
    y: 143,
    text: 'TOTAL BOOKING AMOUNT',
    font: 'F2',
    size: 8.5,
    color: '0.45 0.14 0.17',
  });
  drawText(cmds, {
    x: col1X + 16,
    y: 125,
    text: `Inclusive of package itinerary for ${booking.travellers || 1} ${(booking.travellers || 1) === 1 ? 'traveller' : 'travellers'}`,
    font: 'F1',
    size: 9,
    color: '0.35 0.36 0.42',
  });
  drawText(cmds, {
    x: marginX + contentW - 148,
    y: 131,
    text: `$${Number(booking.totalPrice || 0).toLocaleString('en-US')}`,
    font: 'F2',
    size: 22,
    color: '0.898 0.035 0.078',
  });

  // Footer verification note
  drawText(cmds, {
    x: col1X,
    y: 82,
    text: 'Please present this TravelEase e-ticket with a valid government-issued photo ID at check-in.',
    font: 'F1',
    size: 8.5,
    color: '0.42 0.43 0.48',
  });
  drawText(cmds, {
    x: col1X,
    y: 68,
    text: `Support: hello@travelease.example  |  +91 98765 43210  |  Issued ${formatDisplayDate(new Date().toISOString())}`,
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

export function downloadTicketPdf(booking) {
  const bytes = buildTicketPdfBytes(booking);
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const safeRef = String(booking.bookingReference || booking.id || 'ticket').replace(/[^a-zA-Z0-9_-]/g, '');
  anchor.href = url;
  anchor.download = `TravelEase-Ticket-${safeRef}.pdf`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
