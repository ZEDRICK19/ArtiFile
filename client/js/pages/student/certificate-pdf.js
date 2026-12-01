const TEMPLATE_URL = '/assets/forms/Certificate%20of%20Membership.pdf';

const COPIES = [
  {
    campus: 822.17,
    address: 811.27,
    telephone: 800.97,
    emailWebsite: 790.57,
    date: 680.77,
    certificateText: 645.67,
    nameAndYear: 645.67,
    programAndGroup: 621.57,
    membership: 583.05
  },
  {
    campus: 354.92,
    address: 344.12,
    telephone: 333.72,
    emailWebsite: 323.42,
    date: 213.52,
    certificateText: 178.52,
    nameAndYear: 178.52,
    programAndGroup: 154.4,
    membership: 115.9
  }
];

function display(value) {
  return String(value == null ? '' : value).replace(/\s+/g, ' ').trim() || 'N/A';
}

function formatDate(value) {
  if (!value) return 'N/A';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

function fitFontSize(font, text, maxWidth, initialSize) {
  let size = initialSize;
  while (size > 5 && font.widthOfTextAtSize(text, size) > maxWidth) {
    size -= 0.25;
  }
  return size;
}

function coverText(page, x, baseline, width, height = 13) {
  const { rgb } = window.PDFLib;
  page.drawRectangle({
    x,
    y: baseline - 3,
    width,
    height,
    color: rgb(1, 1, 1),
    borderWidth: 0
  });
}

function drawText(page, font, value, x, baseline, maxWidth, size = 10) {
  const text = display(value);
  const fontSize = fitFontSize(font, text, maxWidth, size);
  page.drawText(text, {
    x,
    y: baseline,
    size: fontSize,
    font,
    color: window.PDFLib.rgb(0, 0, 0)
  });
}

function drawCentered(page, font, value, center, baseline, maxWidth, size = 10) {
  const text = display(value);
  const fontSize = fitFontSize(font, text, maxWidth, size);
  const textWidth = font.widthOfTextAtSize(text, fontSize);
  drawText(page, font, text, center - textWidth / 2, baseline, maxWidth, fontSize);
}

function drawCopy(page, font, data, positions) {
  const { profile, application } = data;
  const campus = display(profile && profile.campus);
  const fullName = display(profile && profile.fullName);
  const yearLevel = display(profile && profile.yearLevel);
  const program = display(profile && profile.program);
  const culturalGroup = display(profile && profile.culturalGroup);

  [
    [238, positions.campus, 136],
    [240, positions.address, 132],
    [240, positions.telephone, 132],
    [214, positions.emailWebsite, 184]
  ].forEach(([x, baseline, width]) => coverText(page, x, baseline, width, 15));

  drawCentered(page, font, `Name of Campus: ${campus}`, 306, positions.campus, 184, 8.5);
  drawCentered(page, font, 'Campus Address: N/A', 306, positions.address, 184, 8.5);
  drawCentered(page, font, 'Telephone Numbers: N/A', 306, positions.telephone, 184, 8.5);
  drawCentered(page, font, 'E-mail Address | Website Address: N/A | N/A', 306, positions.emailWebsite, 184, 8.5);

  drawCentered(page, font, formatDate(application && application.decidedAt), 496, positions.date, 106, 10);

  coverText(page, 91, positions.certificateText, 121, 13);
  drawText(page, font, 'This is to certify that', 94.53, positions.certificateText, 118, 10);
  drawCentered(page, font, fullName, 345, positions.nameAndYear, 253, 11);
  drawCentered(page, font, yearLevel, 517, positions.nameAndYear, 70, 9.5);

  drawCentered(page, font, program, 136, positions.programAndGroup, 158, 9.5);
  drawCentered(page, font, culturalGroup, 449, positions.programAndGroup, 192, 9.5);

  coverText(page, 91, positions.membership, 482, 15);
  drawText(
    page,
    font,
    `He/She has been an active member from ${formatDate(application && application.decidedAt)} to Present.`,
    94.53,
    positions.membership,
    474,
    10
  );
}

export async function buildMembershipCertificatePdf(data) {
  const pdfLibrary = window.PDFLib;
  if (!pdfLibrary || !pdfLibrary.PDFDocument) {
    throw new Error('The PDF generator is unavailable. Please refresh the page and try again.');
  }

  const response = await fetch(TEMPLATE_URL);
  if (!response.ok) {
    throw new Error('Unable to load the Certificate of Membership template.');
  }

  const document = await pdfLibrary.PDFDocument.load(await response.arrayBuffer());
  const pages = document.getPages();
  if (pages.length !== 1) {
    throw new Error('The Certificate of Membership template must contain one page with two copies.');
  }

  const font = await document.embedFont(pdfLibrary.StandardFonts.TimesRoman);
  COPIES.forEach((positions) => drawCopy(pages[0], font, data, positions));

  return new Blob([await document.save()], { type: 'application/pdf' });
}
