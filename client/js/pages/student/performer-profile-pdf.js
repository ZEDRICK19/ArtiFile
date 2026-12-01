const TEMPLATE_URL = '/assets/forms/9.%20Performer%27s%20Profile%20Form.pdf';
const PAGE_HEIGHT = 936.1;
const LEFT = 38.5;

const PERFORMANCE_ROWS = {
  Music: 132.4,
  Dance: 147.4,
  Theater: 162.4,
  'Visual Arts': 177.4,
  'Literary Arts': 193.7
};

const ACHIEVEMENT_COLUMNS = [
  { x: LEFT, width: 86.8 },
  { x: LEFT + 86.8, width: 185.4 },
  { x: LEFT + 86.8 + 185.4, width: 165.6 },
  { x: LEFT + 86.8 + 185.4 + 165.6, width: 106.7 }
];

const AFFILIATION_COLUMNS = [
  { x: LEFT, width: 140.8 },
  { x: LEFT + 140.8, width: 297 },
  { x: LEFT + 140.8 + 297, width: 106.7 }
];

function display(value) {
  return String(value == null ? '' : value).replace(/\s+/g, ' ').trim() || 'N/A';
}

function formatDate(value) {
  if (!value) return display(value);
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return display(value);
  return date.toLocaleDateString("en-PH", {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

function fitFontSize(font, text, maxWidth, initialSize = 8.5) {
  let size = initialSize;
  while (size > 5 && font.widthOfTextAtSize(text, size) > maxWidth) {
    size -= 0.25;
  }
  return size;
}

function drawCell(page, font, value, x, top, width, size = 8.5) {
  const text = display(value);
  const fontSize = fitFontSize(font, text, width - 5, size);
  page.drawText(text, {
    x: x + 2.5,
    y: PAGE_HEIGHT - top - (15 + fontSize * 0.72) / 2,
    size: fontSize,
    font,
    color: window.PDFLib.rgb(0, 0, 0)
  });
}

function drawCheck(page, x, top) {
  const y = PAGE_HEIGHT - top - 8;
  page.drawLine({
    start: { x, y },
    end: { x: x + 2.2, y: y - 2.2 },
    thickness: 1.1,
    color: window.PDFLib.rgb(0, 0, 0)
  });
  page.drawLine({
    start: { x: x + 2.2, y: y - 2.2 },
    end: { x: x + 6.5, y: y + 3 },
    thickness: 1.1,
    color: window.PDFLib.rgb(0, 0, 0)
  });
}

function drawTableRow(page, font, cells, columns, top) {
  cells.forEach((value, index) => {
    drawCell(page, font, value, columns[index].x, top, columns[index].width, 7.5);
  });
}

function drawAchievements(page, font, rows, firstRowTop) {
  rows.forEach((row, index) => {
    drawTableRow(
      page,
      font,
      [formatDate(row.date), row.event, row.level, row.rank],
      ACHIEVEMENT_COLUMNS,
      firstRowTop + index * 15
    );
  });
}

function drawAffiliations(page, font, rows, firstRowTop) {
  rows.forEach((row, index) => {
    drawTableRow(
      page,
      font,
      [row.position, row.organization, row.years],
      AFFILIATION_COLUMNS,
      firstRowTop + index * 15
    );
  });
}

async function embedPhoto(document, photo) {
  if (!photo) return null;

  const match = /^data:image\/(png|jpeg);base64,([\s\S]+)$/i.exec(photo);
  if (!match) {
    throw new Error('The selected picture could not be read. Please choose a JPG or PNG image.');
  }

  const bytes = Uint8Array.from(atob(match[2]), (character) => character.charCodeAt(0));
  return match[1].toLowerCase() === "png"
    ? document.embedPng(bytes)
    : document.embedJpg(bytes);
}

function drawPersonalAndEducation(page, font, data) {
  const fields = [
    [data.name, 125.3, 240.4, 310.5],
    [data.address, 125.3, 255.4, 310.5],
    [data.presentAddress, 125.3, 270.5, 310.5],
    [formatDate(data.dob), 125.3, 285, 180],
    [data.age, 336.8, 285, 99],
    [data.placeOfBirth, 125.3, 300, 310.5],
    [data.email, 125.3, 315, 126],
    [data.contact, 336.8, 315, 99],
    [data.father, 125.3, 330, 310.5],
    [data.mother, 125.3, 344.5, 310.5],
    [data.guardian, 215.3, 359.5, 220.5],
    [data.guardianContact, 215.3, 374.5, 220.5],
    [data.campus, 93.8, 404.5, 185.4],
    [data.srCode, 336.8, 404.5, 246.2],
    [data.college, 93.8, 419.5, 185.4],
    [data.program, 328.7, 419.5, 254.3],
    [data.units, 125.3, 435.9, 85]
  ];

  fields.forEach(([value, x, top, width]) => drawCell(page, font, value, x, top, width));

  for (const [type, top] of Object.entries(PERFORMANCE_ROWS)) {
    const entry = data.performanceTypes && data.performanceTypes[type];
    if (!entry || !entry.checked) continue;
    drawCheck(page, 42.5, top + 3);
    drawCell(page, font, entry.group, 161.3, top, 421.7, 8);
  }

  const semesterChecks = {
    'First Semester': 220,
    'Second Semester': 414
  };
  if (semesterChecks[data.semester]) {
    drawCheck(page, semesterChecks[data.semester], 439);
  }
}

async function drawPhoto(page, document, photo) {
  const image = await embedPhoto(document, photo);
  if (!image) return;

  const size = 134;
  page.drawImage(image, {
    x: 442,
    y: PAGE_HEIGHT - 245 - size,
    width: size,
    height: size
  });
}

function drawCertification(page, font, data) {
  drawCell(page, font, data.signature, 180, 777, 270, 9);
  drawCell(page, font, formatDate(data.date), 497, 777, 75, 8);
}

function filteredRows(rows, fields) {
  return (Array.isArray(rows) ? rows : []).filter((row) =>
    fields.some((field) => String(row[field] || "").trim())
  );
}

export async function buildPerformerProfilePdf(data) {
  const pdfLibrary = window.PDFLib;
  if (!pdfLibrary || !pdfLibrary.PDFDocument) {
    throw new Error('The PDF generator is unavailable. Please refresh the page and try again.');
  }

  const response = await fetch(TEMPLATE_URL);
  if (!response.ok) {
    throw new Error("Unable to load the Performer's Profile form template.");
  }

  const document = await pdfLibrary.PDFDocument.load(await response.arrayBuffer());
  const pages = document.getPages();
  if (pages.length < 2) {
    throw new Error("The Performer's Profile form template is incomplete.");
  }

  const achievements = filteredRows(data.achievements, ['date', 'event', 'level', 'rank']);
  const affiliations = filteredRows(data.affiliations, ['position', 'organization', 'years']);
  const achievementRows = achievements.length
    ? achievements
    : [{ date: 'N/A', event: 'N/A', level: 'N/A', rank: 'N/A' }];
  const affiliationRows = affiliations.length
    ? affiliations
    : [{ position: 'N/A', organization: 'N/A', years: 'N/A' }];
  if (achievements.length > 8) {
    throw new Error('The first page has room for up to 8 achievement entries. Remove extra rows before generating the PDF.');
  }
  if (affiliations.length > 5) {
    throw new Error('The first page has room for up to 5 affiliation entries. Remove extra rows before generating the PDF.');
  }

  while (document.getPageCount() > 1) {
    document.removePage(document.getPageCount() - 1);
  }

  const font = await document.embedFont(pdfLibrary.StandardFonts.Helvetica);
  const firstPage = document.getPage(0);
  drawPersonalAndEducation(firstPage, font, data);
  drawCertification(firstPage, font, data);
  drawAchievements(firstPage, font, achievementRows, 491.2);
  drawAffiliations(firstPage, font, affiliationRows, 641.1);
  await drawPhoto(firstPage, document, data.photo);

  return new Blob([await document.save()], { type: "application/pdf" });
}
