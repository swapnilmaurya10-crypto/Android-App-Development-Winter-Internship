const fs = require("fs");
const path = require("path");

const OUTPUT_DIR = path.resolve(__dirname);
const BUILD_DIR = path.join(OUTPUT_DIR, "_docx_build");

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// Restrained, authentic Word document palette (classic academic/engineering report)
const C = {
  navy: "1B365D",       // Primary muted slate-navy (headings, thin rules, subtle accents)
  link: "1F4E79",       // Classic Word hyperlink blue
  text: "222222",       // Readable body charcoal
  textSoft: "444444",   // Secondary body text
  muted: "666666",      // Captions, headers, footers
  rule: "B8C2CC",       // Clean hairline horizontal dividers
  ruleLight: "DCE2E8",  // Subtle table row dividers
  thBg: "F0F3F6",       // Quiet light-gray table header fill
  rowAlt: "FAFBFC",     // Very subtle alternating tint (barely perceptible)
  noteBg: "F6F8FA",     // Quiet light gray note/summary strip
  white: "FFFFFF",
};

const PT = (pts) => Math.round(pts * 2); // half-points

// Relationships registry for hyperlinks
const hyperlinks = [];
function registerHyperlink(url) {
  const id = `rIdLink${hyperlinks.length + 1}`;
  hyperlinks.push({ id, url });
  return id;
}

// Strict OOXML-ordered helpers
function rPr({
  font = "Calibri",
  size = 9.5,
  color = C.text,
  bold = false,
  italic = false,
  underline = false,
} = {}) {
  return `<w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:cs="${font}" w:eastAsia="${font}"/>${bold ? "<w:b/><w:bCs/>" : ""}${italic ? "<w:i/><w:iCs/>" : ""}<w:color w:val="${color}"/><w:sz w:val="${PT(size)}"/><w:szCs w:val="${PT(size)}"/>${underline ? '<w:u w:val="single"/>' : ""}</w:rPr>`;
}

function run(text, opts = {}) {
  const preserve = /^\s|\s$|\s{2,}/.test(text) ? ' xml:space="preserve"' : "";
  return `<w:r>${rPr(opts)}<w:t${preserve}>${escapeXml(text)}</w:t></w:r>`;
}

function linkRun(text, url, opts = {}) {
  const rId = registerHyperlink(url);
  return `<w:hyperlink r:id="${rId}" w:history="1"><w:r>${rPr({ color: C.link, underline: true, size: 9, ...opts })}<w:t>${escapeXml(text)}</w:t></w:r></w:hyperlink>`;
}

function fieldRun(fieldName, opts = {}) {
  return (
    `<w:r>${rPr(opts)}<w:fldChar w:fldCharType="begin"/></w:r>` +
    `<w:r>${rPr(opts)}<w:instrText xml:space="preserve"> ${fieldName} </w:instrText></w:r>` +
    `<w:r>${rPr(opts)}<w:fldChar w:fldCharType="separate"/></w:r>` +
    `<w:r>${rPr(opts)}<w:t>1</w:t></w:r>` +
    `<w:r>${rPr(opts)}<w:fldChar w:fldCharType="end"/></w:r>`
  );
}

function p(
  children,
  {
    align = "left",
    before = 0,
    after = 65,
    line = 252, // ~1.05–1.15x readable spacing
    lineRule = "auto",
    left = 0,
    right = 0,
    hanging = 0,
    keepNext = false,
    keepLines = false,
    borderBottom = null,
    borderTop = null,
    borderLeft = null,
    shading = null,
  } = {}
) {
  const content = Array.isArray(children) ? children.join("") : children;
  const bParts = [];
  if (borderTop) bParts.push(`<w:top w:val="single" w:sz="${borderTop.sz || 4}" w:space="${borderTop.space || 3}" w:color="${borderTop.color || C.rule}"/>`);
  if (borderLeft) bParts.push(`<w:left w:val="single" w:sz="${borderLeft.sz || 12}" w:space="${borderLeft.space || 8}" w:color="${borderLeft.color || C.navy}"/>`);
  if (borderBottom) bParts.push(`<w:bottom w:val="single" w:sz="${borderBottom.sz || 6}" w:space="${borderBottom.space || 3}" w:color="${borderBottom.color || C.navy}"/>`);
  const pBdr = bParts.length ? `<w:pBdr>${bParts.join("")}</w:pBdr>` : "";
  const shd = shading ? `<w:shd w:val="clear" w:color="auto" w:fill="${shading}"/>` : "";
  const ind = left || right || hanging
    ? `<w:ind${left ? ` w:left="${left}"` : ""}${right ? ` w:right="${right}"` : ""}${hanging ? ` w:hanging="${hanging}"` : ""}/>`
    : "";
  return `<w:p><w:pPr>${keepNext ? "<w:keepNext/>" : ""}${keepLines ? "<w:keepLines/>" : ""}${pBdr}${shd}<w:spacing w:before="${before}" w:after="${after}" w:line="${line}" w:lineRule="${lineRule}"/>${ind}<w:jc w:val="${align}"/></w:pPr>${content}</w:p>`;
}

function pageBreak() {
  return `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr><w:r><w:br w:type="page"/></w:r></w:p>`;
}

function spacer(pts = 4) {
  return `<w:p><w:pPr><w:spacing w:before="0" w:after="${Math.round(pts * 20)}" w:line="20" w:lineRule="exact"/></w:pPr></w:p>`;
}

// Clean Word heading style (Cambria serif + muted navy + hairline rule)
function h1(title, { before = 170, after = 80 } = {}) {
  return p([run(title, { font: "Cambria", bold: true, color: C.navy, size: 12.5 })], {
    before,
    after,
    line: 250,
    keepNext: true,
    borderBottom: { sz: 6, space: 3, color: C.navy },
  });
}

function h2(title, { before = 120, after = 45 } = {}) {
  return p([run(title, { font: "Cambria", bold: true, color: C.text, size: 10.5 })], {
    before,
    after,
    line: 240,
    keepNext: true,
  });
}

function bullet(text, { size = 9.2, after = 32, left = 320, hanging = 180, line = 246 } = {}) {
  return p(
    [
      run("–", { color: C.muted, size }),
      run("  ", { size }),
      ...(Array.isArray(text) ? text : [run(text, { color: C.text, size })]),
    ],
    {
      left,
      hanging,
      before: 0,
      after,
      line,
    }
  );
}

// Table Helpers (booktabs / horizontal-rule only style — clean & human!)
function bSide(side, spec) {
  if (!spec || spec === "none") return `<w:${side} w:val="none" w:sz="0" w:space="0" w:color="auto"/>`;
  return `<w:${side} w:val="single" w:sz="${spec.sz || 4}" w:space="0" w:color="${spec.color || C.ruleLight}"/>`;
}

function tcBorders({ top, bottom, left, right } = {}) {
  return `<w:tcBorders>${bSide("top", top)}${bSide("left", left)}${bSide("bottom", bottom)}${bSide("right", right)}</w:tcBorders>`;
}

function cell(
  children,
  {
    width,
    fill = null,
    pad = { top: 75, bottom: 75, left: 100, right: 100 },
    vAlign = "top",
    borders = {},
    gridSpan = 1,
  } = {}
) {
  const content = Array.isArray(children) ? children.join("") : children;
  return `<w:tc><w:tcPr><w:tcW w:w="${width}" w:type="dxa"/>${gridSpan > 1 ? `<w:gridSpan w:val="${gridSpan}"/>` : ""}${tcBorders(borders)}${fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${fill}"/>` : ""}<w:tcMar><w:top w:w="${pad.top}" w:type="dxa"/><w:bottom w:w="${pad.bottom}" w:type="dxa"/><w:left w:w="${pad.left}" w:type="dxa"/><w:right w:w="${pad.right}" w:type="dxa"/></w:tcMar><w:vAlign w:val="${vAlign}"/></w:tcPr>${content}</w:tc>`;
}

function table(rows, colWidths, { cantSplit = true, tblHeaderFirst = false } = {}) {
  const totalW = colWidths.reduce((a, b) => a + b, 0);
  const grid = colWidths.map((w) => `<w:gridCol w:w="${w}"/>`).join("");
  const tblBorders = `<w:tblBorders><w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:insideH w:val="none" w:sz="0" w:space="0" w:color="auto"/><w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/></w:tblBorders>`;
  const rowsXml = rows
    .map((cells, idx) => {
      const trPr = [];
      if (cantSplit) trPr.push("<w:cantSplit/>");
      if (tblHeaderFirst && idx === 0) trPr.push("<w:tblHeader/>");
      return `<w:tr>${trPr.length ? `<w:trPr>${trPr.join("")}</w:trPr>` : ""}${cells.join("")}</w:tr>`;
    })
    .join("");
  return `<w:tbl><w:tblPr><w:tblW w:w="${totalW}" w:type="dxa"/>${tblBorders}<w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="0" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${grid}</w:tblGrid>${rowsXml}</w:tbl>`;
}

// Page: US Letter (8.5 x 11 in = 12240 x 15840 twips)
// Margins: Left/Right 0.75 in (1080 twips), Top/Bottom 0.65 in (936 twips)
// Usable width: 12240 - 2160 = 10080 twips (7.0 in)
const W = 10080;

// Clean editorial app review block (plain white, thin rules, two-column text)
function appReviewBlock({ index, title, developer, url, statsLine, introNote, likes, dislikes }) {
  const colW = W / 2;
  const rows = [];

  // Heading row spanning both columns with crisp bottom navy rule
  rows.push([
    cell(
      [
        p(
          [
            run(`${index}. ${title}`, { font: "Cambria", bold: true, color: C.navy, size: 10.5 }),
            run(`  —  ${developer}`, { color: C.muted, size: 9 }),
          ],
          { after: 18, line: 225 }
        ),
        p(
          [
            run("Play Store: ", { bold: true, color: C.textSoft, size: 8.4 }),
            linkRun(url.replace("https://", ""), url, { size: 8.4 }),
            run(`   |   ${statsLine}`, { color: C.muted, size: 8.4 }),
          ],
          { after: 14, line: 210 }
        ),
        p([run(introNote, { color: C.textSoft, size: 8.7, italic: true })], { after: 0, line: 225 }),
      ],
      {
        width: W,
        gridSpan: 2,
        pad: { top: 80, bottom: 55, left: 40, right: 40 },
        borders: { top: { color: C.navy, sz: 8 }, bottom: { color: C.rule, sz: 4 } },
      }
    ),
  ]);

  // Two clean columns: Likes | Dislikes (no pink/green boxes!)
  rows.push([
    cell(
      [
        p([run("What users like", { bold: true, color: C.navy, size: 8.8 })], { after: 32, line: 210 }),
        ...likes.map((item) =>
          p(
            [
              run("•  ", { color: C.navy, bold: true, size: 8.6 }),
              run(item, { color: C.text, size: 8.6 }),
            ],
            { left: 170, hanging: 130, after: 34, line: 232 }
          )
        ),
      ],
      {
        width: colW,
        pad: { top: 65, bottom: 75, left: 40, right: 160 },
        borders: { bottom: { color: C.ruleLight, sz: 6 }, right: { color: C.ruleLight, sz: 4 } },
      }
    ),
    cell(
      [
        p([run("What users dislike", { bold: true, color: C.textSoft, size: 8.8 })], { after: 32, line: 210 }),
        ...dislikes.map((item) =>
          p(
            [
              run("•  ", { color: C.muted, bold: true, size: 8.6 }),
              run(item, { color: C.text, size: 8.6 }),
            ],
            { left: 170, hanging: 130, after: 34, line: 232 }
          )
        ),
      ],
      {
        width: colW,
        pad: { top: 65, bottom: 75, left: 160, right: 40 },
        borders: { bottom: { color: C.ruleLight, sz: 6 } },
      }
    ),
  ]);

  return table(rows, [colW, colW], { cantSplit: true });
}

function buildDocumentXml() {
  const parts = [];

  // ==================== PAGE 1 ====================
  // Clean academic/engineering report title header (plain white background!)
  parts.push(
    p([run("ANDROID APP DEVELOPMENT WINTER INTERNSHIP  •  WEEK 1 REPORT", { bold: true, color: C.muted, size: 8.5 })], {
      before: 0,
      after: 40,
      line: 200,
    })
  );
  parts.push(
    p([run("App Planning & Play Store Research Report", { font: "Cambria", bold: true, color: C.navy, size: 20 })], {
      before: 0,
      after: 35,
      line: 380,
    })
  );
  parts.push(
    p([run("Proposed Application: TaskFlow (Daily To-Do List and Reminder App for Android)", { font: "Cambria", italic: true, color: C.textSoft, size: 11 })], {
      before: 0,
      after: 110,
      line: 245,
      borderBottom: { sz: 12, space: 6, color: C.navy },
    })
  );

  // Quiet metadata grid (two columns, plain horizontal dividers)
  const mW = [1350, 3690, 1350, 3690];
  parts.push(
    table(
      [
        [
          cell([p([run("Name:", { bold: true, color: C.textSoft, size: 8.7 })], { after: 0 })], { width: mW[0], pad: { top: 45, bottom: 30, left: 0, right: 60 }, borders: { bottom: { color: C.ruleLight, sz: 4 } } }),
          cell([p([run("Swapnil Maurya", { color: C.text, bold: true, size: 8.7 })], { after: 0 })], { width: mW[1], pad: { top: 45, bottom: 30, left: 0, right: 60 }, borders: { bottom: { color: C.ruleLight, sz: 4 } } }),
          cell([p([run("Date:", { bold: true, color: C.textSoft, size: 8.7 })], { after: 0 })], { width: mW[2], pad: { top: 45, bottom: 30, left: 80, right: 60 }, borders: { bottom: { color: C.ruleLight, sz: 4 } } }),
          cell([p([run("December 29, 2026", { color: C.text, size: 8.7 })], { after: 0 })], { width: mW[3], pad: { top: 45, bottom: 30, left: 0, right: 0 }, borders: { bottom: { color: C.ruleLight, sz: 4 } } }),
        ],
        [
          cell([p([run("Task:", { bold: true, color: C.textSoft, size: 8.7 })], { after: 0 })], { width: mW[0], pad: { top: 34, bottom: 32, left: 0, right: 60 }, borders: { bottom: { color: C.ruleLight, sz: 4 } } }),
          cell([p([run("Week 1 — Plan Your App (Task 1 of 4)", { color: C.text, size: 8.7 })], { after: 0 })], { width: mW[1], pad: { top: 34, bottom: 32, left: 0, right: 60 }, borders: { bottom: { color: C.ruleLight, sz: 4 } } }),
          cell([p([run("Category:", { bold: true, color: C.textSoft, size: 8.7 })], { after: 0 })], { width: mW[2], pad: { top: 34, bottom: 32, left: 80, right: 60 }, borders: { bottom: { color: C.ruleLight, sz: 4 } } }),
          cell([p([run("Productivity (To-Do)", { color: C.text, size: 8.7 })], { after: 0 })], { width: mW[3], pad: { top: 34, bottom: 32, left: 0, right: 0 }, borders: { bottom: { color: C.ruleLight, sz: 4 } } }),
        ],
        [
          cell([p([run("GitHub:", { bold: true, color: C.textSoft, size: 8.7 })], { after: 0 })], { width: mW[0], pad: { top: 34, bottom: 42, left: 0, right: 60 }, borders: { bottom: { color: C.rule, sz: 6 } } }),
          cell(
            [
              p(
                [
                  linkRun(
                    "https://github.com/swapnilmaurya10-crypto/Android-App-Development-Winter-Internship",
                    "https://github.com/swapnilmaurya10-crypto/Android-App-Development-Winter-Internship",
                    { size: 8.4 }
                  ),
                ],
                { after: 0 }
              ),
            ],
            { width: mW[1] + mW[2] + mW[3], gridSpan: 3, pad: { top: 34, bottom: 42, left: 0, right: 0 }, borders: { bottom: { color: C.rule, sz: 6 } } }
          ),
        ],
      ],
      mW
    )
  );

  // Section 1: Introduction
  parts.push(h1("1. Introduction", { before: 140, after: 60 }));
  parts.push(
    p(
      [
        run(
          "For Week 1 of the internship, I researched the To-Do List and Task Management category on the Google Play Store to understand what everyday Android users expect from a task app and where existing apps fall short. I selected this category because it is practical to build within four weeks in Android Studio while still requiring real mobile concepts such as local storage, list management, and scheduled notifications.",
          { size: 9.4 }
        ),
      ],
      { after: 60, line: 256 }
    )
  );
  parts.push(
    p(
      [
        run(
          "This report covers three parts: (1) a review of three popular Play Store apps with their links, ratings, and recurring likes and dislikes; (2) my proposed app idea, TaskFlow, including the problem it solves and its target users; and (3) six planned features with three clearly selected as must-haves for Version 1.0.",
          { size: 9.4 }
        ),
      ],
      { after: 75, line: 256 }
    )
  );

  // Section 2: Play Store App Study
  parts.push(h1("2. Play Store App Study (To-Do & Task Management)", { before: 130, after: 65 }));
  parts.push(
    p(
      [
        run(
          "Table 1 gives a side-by-side overview of the three apps reviewed from the Google Play Store, followed by notes on what users consistently praise and complain about in their reviews.",
          { size: 9.2 }
        ),
      ],
      { after: 65, line: 246 }
    )
  );

  // Table 1: Clean horizontal-rule comparison table
  const cW = [2820, 1750, 1280, 1730, 2500];
  const cHeader = ["Application", "Rating (Reviews)", "Installs", "Pricing", "Main Focus"].map((h, i) =>
    cell([p([run(h, { bold: true, color: C.navy, size: 8.5 })], { after: 0, line: 205 })], {
      width: cW[i],
      fill: C.thBg,
      pad: { top: 65, bottom: 65, left: 85, right: 65 },
      borders: { top: { color: C.navy, sz: 8 }, bottom: { color: C.navy, sz: 6 } },
    })
  );
  const cData = [
    ["Todoist: To Do List & Calendar", "https://play.google.com/store/apps/details?id=com.todoist", "4.6 / 5 (~310K+)", "50M+", "Freemium (Pro)", "Fast entry and clean design"],
    ["TickTick: To Do List & Calendar", "https://play.google.com/store/apps/details?id=com.ticktick.task", "4.6–4.7 / 5 (~150K+)", "10M+", "Freemium (Premium)", "All-in-one tasks and habits"],
    ["Microsoft To Do: Lists & Tasks", "https://play.google.com/store/apps/details?id=com.microsoft.todos", "4.6 / 5 (~478K+)", "10M+", "Free, no ads", "Daily planner & Outlook sync"],
  ];
  const cRows = [cHeader];
  cData.forEach((row, idx) => {
    const isLast = idx === cData.length - 1;
    const bg = idx % 2 === 1 ? C.rowAlt : null;
    const bottomB = isLast ? { color: C.navy, sz: 6 } : { color: C.ruleLight, sz: 4 };
    cRows.push([
      cell(
        [
          p([run(row[0], { bold: true, color: C.text, size: 8.5 })], { after: 10, line: 200 }),
          p([linkRun("Google Play listing", row[1], { size: 7.9 })], { after: 0, line: 190 }),
        ],
        { width: cW[0], fill: bg, pad: { top: 55, bottom: 55, left: 85, right: 60 }, borders: { bottom: bottomB } }
      ),
      cell([p([run(row[2], { size: 8.4 })], { after: 0, line: 205 })], { width: cW[1], fill: bg, vAlign: "center", pad: { top: 55, bottom: 55, left: 75, right: 55 }, borders: { bottom: bottomB } }),
      cell([p([run(row[3], { size: 8.4 })], { after: 0, line: 205 })], { width: cW[2], fill: bg, vAlign: "center", pad: { top: 55, bottom: 55, left: 75, right: 55 }, borders: { bottom: bottomB } }),
      cell([p([run(row[4], { size: 8.4 })], { after: 0, line: 205 })], { width: cW[3], fill: bg, vAlign: "center", pad: { top: 55, bottom: 55, left: 75, right: 55 }, borders: { bottom: bottomB } }),
      cell([p([run(row[5], { size: 8.4 })], { after: 0, line: 205 })], { width: cW[4], fill: bg, vAlign: "center", pad: { top: 55, bottom: 55, left: 75, right: 65 }, borders: { bottom: bottomB } }),
    ]);
  });
  parts.push(table(cRows, cW, { tblHeaderFirst: true }));
  parts.push(p([run("Table 1. Overview of the three reviewed Android task management apps (Play Store data checked December 2026).", { italic: true, color: C.muted, size: 7.9 })], { before: 30, after: 100, line: 200 }));

  // App 1 Review Block
  parts.push(
    appReviewBlock({
      index: "2.1",
      title: "Todoist: To Do List & Calendar",
      developer: "Doist Inc.",
      url: "https://play.google.com/store/apps/details?id=com.todoist",
      statsLine: "4.6 / 5  |  50M+ installs  |  Freemium",
      introNote: "Known for fast task entry and a simple interface across phone, desktop, and web.",
      likes: [
        "Typing plain sentences like \"Submit lab every Friday 4 PM\" automatically detects the date, time, and repeat rule without opening extra menus.",
        "The interface stays clean and loads quickly even when the mobile connection is weak.",
        "Tasks sync reliably across Android, desktop, Wear OS, and Google Calendar, and the home screen widgets are easy to read.",
      ],
      dislikes: [
        "The free tier is limited to 5 active projects, which many reviewers feel is too restrictive for everyday use.",
        "Basic expectations such as task reminders, custom filters, and full calendar layouts require a paid Pro subscription.",
        "Free users mention frequent upgrade prompts and rising annual subscription pricing compared to similar apps.",
      ],
    })
  );
  parts.push(spacer(10));

  // App 2 Review Block
  parts.push(
    appReviewBlock({
      index: "2.2",
      title: "TickTick: To Do List & Calendar",
      developer: "Appest Inc.",
      url: "https://play.google.com/store/apps/details?id=com.ticktick.task",
      statsLine: "4.6–4.7 / 5  |  10M+ installs  |  Freemium",
      introNote: "Bundles task lists with extra productivity tools inside one Android application.",
      likes: [
        "Combines to-do lists, a calendar, a habit tracker, a Pomodoro timer, and an Eisenhower matrix in one place so users need fewer apps.",
        "Automatic date and time recognition while typing makes adding tasks fast on a phone keyboard.",
        "Home screen widgets are flexible and let users check off tasks directly without opening the full app.",
      ],
      dislikes: [
        "Full calendar views, calendar syncing, and higher list or reminder limits are locked behind the Premium plan.",
        "Because the app includes so many modules, some users say the mobile screen feels crowded and takes time to learn.",
        "A few Android reviewers report that aggressive battery optimization can stop background processes and delay reminders.",
      ],
    })
  );

  // ==================== PAGE 2 ====================
  parts.push(pageBreak());

  // App 3 Review Block
  parts.push(
    appReviewBlock({
      index: "2.3",
      title: "Microsoft To Do: Lists & Tasks",
      developer: "Microsoft Corporation",
      url: "https://play.google.com/store/apps/details?id=com.microsoft.todos",
      statsLine: "4.6 / 5  |  10M+ installs  |  Free (no ads)",
      introNote: "A straightforward, ad-free task app best suited for personal lists and Microsoft 365 users.",
      likes: [
        "All core features—unlimited lists, reminders, and syncing—are free with no ads or subscription prompts.",
        "The \"My Day\" list clears each morning and suggests unfinished tasks, helping users focus on a manageable daily plan.",
        "Supports dark mode, simple color themes, and expandable Android notifications for marking tasks complete right from the notification shade.",
      ],
      dislikes: [
        "Requires signing in with a Microsoft account even if someone only wants a simple local checklist on their phone.",
        "Organization options are limited: there are no tags, priority levels, kanban boards, or nested subtasks beyond single-level steps.",
        "Home screen widgets feel more basic and less customizable than those in Todoist or TickTick.",
      ],
    })
  );

  // Section 2.4 Summary of Findings
  parts.push(h2("2.4 Summary of Common Gaps", { before: 130, after: 45 }));
  parts.push(
    p(
      [
        run(
          "Comparing reviews across all three apps showed a clear trade-off. Todoist and TickTick provide strong organization and widgets, but lock essentials like reminders or calendar views behind subscriptions—and TickTick can feel heavy on smaller phone screens. Microsoft To Do avoids paywalls and keeps daily planning calm, but forces an account sign-in and skips simple sorting aids like priority levels.",
          { size: 9.2 }
        ),
      ],
      { after: 55, line: 250 }
    )
  );
  parts.push(
    p(
      [
        run("Takeaway for this project: ", { bold: true, color: C.navy, size: 9.2 }),
        run(
          "There is room for a small, offline-first Android app that gives users the three things they complain about losing most—free local reminders, a calm daily focus list, and basic priority labels—without requiring an account or adding distracting clutter.",
          { size: 9.2 }
        ),
      ],
      {
        before: 25,
        after: 110,
        line: 248,
        left: 140,
        borderLeft: { color: C.navy, sz: 14, space: 10 },
        shading: C.noteBg,
      }
    )
  );

  // Section 3: Chosen App Idea
  parts.push(h1("3. Proposed App Idea: TaskFlow", { before: 130, after: 70 }));
  parts.push(
    p(
      [
        run("TaskFlow", { bold: true, color: C.navy, size: 9.6 }),
        run(
          " is a lightweight daily to-do list and reminder app built natively for Android. Everything is stored locally on the device using Room (SQLite), so it opens quickly, works completely offline, displays no ads, and does not ask users to create an account.",
          { size: 9.4 }
        ),
      ],
      { after: 65, line: 254 }
    )
  );

  parts.push(h2("3.1 Problem It Solves", { before: 95, after: 40 }));
  parts.push(
    p(
      [
        run(
          "Many students and everyday phone users still track assignments, chores, and errands in plain notes apps or messages to themselves because most dedicated task apps feel either too limited or too complicated. Plain notes do not send timely reminders, while popular task apps often hide reminders behind paid plans, show upgrade banners, or require signing into a cloud account just to add a short list. As a result, people forget deadlines or stop using the app after a few days. TaskFlow solves this by focusing strictly on fast task entry, clear priorities, simple categories, and dependable offline reminders.",
          { size: 9.3 }
        ),
      ],
      { after: 75, line: 254 }
    )
  );

  parts.push(h2("3.2 Target Users", { before: 95, after: 45 }));
  const uW = [2600, 3980, 3500];
  const uHeader = ["User Group", "Typical Things They Track", "What Matters Most to Them"].map((h, i) =>
    cell([p([run(h, { bold: true, color: C.navy, size: 8.6 })], { after: 0, line: 205 })], {
      width: uW[i],
      fill: C.thBg,
      pad: { top: 60, bottom: 60, left: 85, right: 65 },
      borders: { top: { color: C.navy, sz: 8 }, bottom: { color: C.navy, sz: 6 } },
    })
  );
  const uData = [
    ["College and school students", "Assignments, lab submissions, exam revision checklists, and project deadlines.", "Works offline in hostels or classrooms, free reminders, clear priority order."],
    ["Interns and young professionals", "Daily internship deliverables, meeting follow-ups, and personal errands.", "Quick entry in a few seconds and a focused \"Today\" view without clutter."],
    ["Everyday Android users", "Grocery items, bill due dates, medicine reminders, and household chores.", "No account sign-up required; simple layout that sends alerts on time."],
  ];
  const uRows = [uHeader];
  uData.forEach((r, idx) => {
    const isLast = idx === uData.length - 1;
    const bg = idx % 2 === 1 ? C.rowAlt : null;
    const bb = isLast ? { color: C.navy, sz: 6 } : { color: C.ruleLight, sz: 4 };
    uRows.push(
      r.map((txt, i) =>
        cell([p([run(txt, { bold: i === 0, color: C.text, size: 8.6 })], { after: 0, line: 230 })], {
          width: uW[i],
          fill: bg,
          pad: { top: 60, bottom: 60, left: 85, right: 70 },
          borders: { bottom: bb },
        })
      )
    );
  });
  parts.push(table(uRows, uW, { tblHeaderFirst: true }));
  parts.push(p([run("Table 2. Primary user segments expected to use TaskFlow.", { italic: true, color: C.muted, size: 7.9 })], { before: 30, after: 100, line: 200 }));

  parts.push(h2("3.3 Basic Design Goals", { before: 95, after: 40 }));
  parts.push(bullet([run("No account or internet needed: ", { bold: true, size: 9.2 }), run("The app opens directly to the \"Today\" list on first launch with zero sign-in screens.", { size: 9.2 })]));
  parts.push(bullet([run("Free, dependable reminders: ", { bold: true, size: 9.2 }), run("Notifications are scheduled locally on the device using Android's AlarmManager, so alerts work offline and carry no subscription fee.", { size: 9.2 })]));
  parts.push(bullet([run("Simple, readable layout: ", { bold: true, size: 9.2 }), run("Stick to clean lists, clear priority labels, and minimal tabs rather than packing in calendars, timers, or extra dashboards.", { size: 9.2 })], { after: 0 }));

  // ==================== PAGE 3 ====================
  parts.push(pageBreak());

  // Section 4: 6 Planned Features & v1.0 Scope
  parts.push(h1("4. Planned Features and Version 1.0 Scope", { before: 0, after: 65 }));
  parts.push(
    p(
      [
        run(
          "Below are the six features planned for TaskFlow. Because the internship runs for four weeks, only the ",
          { size: 9.3 }
        ),
        run("first three features are marked as Must-Have for Version 1.0", { bold: true, size: 9.3 }),
        run(
          " so that the core app can be built, tested, and submitted cleanly. The remaining three are planned as later updates for Version 2.0.",
          { size: 9.3 }
        ),
      ],
      { after: 75, line: 252 }
    )
  );

  // Table 3: 6 Features
  const fW = [520, 2240, 3920, 1340, 2060];
  const fHeader = ["ID", "Feature", "Description", "Version", "Reasoning"].map((h, i) =>
    cell([p([run(h, { bold: true, color: C.navy, size: 8.4 })], { align: i === 0 || i === 3 ? "center" : "left", after: 0, line: 205 })], {
      width: fW[i],
      fill: C.thBg,
      pad: { top: 62, bottom: 62, left: 68, right: 60 },
      borders: { top: { color: C.navy, sz: 8 }, bottom: { color: C.navy, sz: 6 } },
    })
  );
  const features = [
    ["F1", "Task Management (CRUD & Priority)", "Add, edit, mark complete, and delete tasks with title, short notes, due date, and priority (High, Medium, Low).", "Must-Have (v1.0)", "Core requirement; every task app starts with creating and updating tasks."],
    ["F2", "Local Due-Date Reminders", "Offline Android notifications scheduled with AlarmManager, including Mark Done and Snooze actions.", "Must-Have (v1.0)", "Directly addresses missed deadlines and removes the paywall users dislike."],
    ["F3", "Categories & \"Today\" View", "Group tasks under Study, Work, Personal, and Errands, plus a \"Today\" screen showing due-today and overdue tasks.", "Must-Have (v1.0)", "Prevents one long list from feeling messy and keeps daily planning focused."],
    ["F4", "Recurring Tasks", "Repeat tasks automatically every day, on weekdays, or weekly for routines, classes, or bills.", "Later (v2.0)", "Useful addition once one-time tasks and reminders are thoroughly tested."],
    ["F5", "Search, Sort & Filter", "Search tasks by keyword and sort by due date, priority level, or completion status.", "Later (v2.0)", "Most helpful after users accumulate dozens of tasks; not critical for launch."],
    ["F6", "Home Widget & Dark Mode", "Compact Android home screen widget with quick check-off, plus a manual Light/Dark theme toggle.", "Later (v2.0)", "UI polish features that are safer to add after the core MVP is stable."],
  ];
  const fRows = [fHeader];
  features.forEach((f, idx) => {
    const isMust = idx < 3;
    const isGroupBreak = idx === 2;
    const isLast = idx === features.length - 1;
    const bg = isMust ? (idx % 2 === 1 ? C.rowAlt : null) : (idx % 2 === 1 ? C.rowAlt : null);
    const bb = isLast
      ? { color: C.navy, sz: 6 }
      : isGroupBreak
        ? { color: C.navy, sz: 6 }
        : { color: C.ruleLight, sz: 4 };
    fRows.push([
      cell([p([run(f[0], { bold: isMust, color: isMust ? C.navy : C.muted, size: 8.4 })], { align: "center", after: 0, line: 215 })], { width: fW[0], fill: bg, vAlign: "top", pad: { top: 62, bottom: 62, left: 40, right: 40 }, borders: { bottom: bb } }),
      cell([p([run(f[1], { bold: true, color: C.text, size: 8.4 })], { after: 0, line: 220 })], { width: fW[1], fill: bg, vAlign: "top", pad: { top: 62, bottom: 62, left: 68, right: 60 }, borders: { bottom: bb } }),
      cell([p([run(f[2], { color: C.text, size: 8.3 })], { after: 0, line: 225 })], { width: fW[2], fill: bg, vAlign: "top", pad: { top: 62, bottom: 62, left: 68, right: 60 }, borders: { bottom: bb } }),
      cell([p([run(f[3], { bold: isMust, color: isMust ? C.navy : C.muted, size: 8.1 })], { align: "center", after: 0, line: 215 })], { width: fW[3], fill: isMust ? C.noteBg : bg, vAlign: "top", pad: { top: 62, bottom: 62, left: 45, right: 45 }, borders: { bottom: bb } }),
      cell([p([run(f[4], { color: C.textSoft, size: 8.2 })], { after: 0, line: 222 })], { width: fW[4], fill: bg, vAlign: "top", pad: { top: 62, bottom: 62, left: 68, right: 60 }, borders: { bottom: bb } }),
    ]);
  });
  parts.push(table(fRows, fW, { tblHeaderFirst: true }));
  parts.push(p([run("Table 3. Planned TaskFlow features separated into Version 1.0 (must-have) and Version 2.0 (future updates).", { italic: true, color: C.muted, size: 7.9 })], { before: 30, after: 100, line: 200 }));

  // Section 5: Screen Overview & Technical Plan
  parts.push(h1("5. Planned Screens and Technical Stack", { before: 120, after: 60 }));

  const sW = [2100, 3280, 4700];
  const sHeader = ["Screen", "Purpose", "Main Elements"].map((h, i) =>
    cell([p([run(h, { bold: true, color: C.navy, size: 8.4 })], { after: 0, line: 200 })], {
      width: sW[i],
      fill: C.thBg,
      pad: { top: 55, bottom: 55, left: 80, right: 60 },
      borders: { top: { color: C.navy, sz: 8 }, bottom: { color: C.navy, sz: 6 } },
    })
  );
  const screens = [
    ["Today (Home)", "Show tasks needing attention today.", "Overdue section, due-today checklist, priority tag, and + Add button."],
    ["Add / Edit Task", "Create a new task or update an existing one.", "Title, optional notes, category selector, priority option, date/time picker."],
    ["Categories", "Browse tasks grouped by topic.", "Study, Work, Personal, and Errands lists with pending task counts."],
    ["Completed", "Keep track of finished tasks.", "List of checked-off items with restore or permanent delete actions."],
  ];
  const sRows = [sHeader];
  screens.forEach((sc, idx) => {
    const bb = idx === screens.length - 1 ? { color: C.navy, sz: 6 } : { color: C.ruleLight, sz: 4 };
    const bg = idx % 2 === 1 ? C.rowAlt : null;
    sRows.push([
      cell([p([run(sc[0], { bold: true, color: C.text, size: 8.4 })], { after: 0, line: 215 })], { width: sW[0], fill: bg, pad: { top: 50, bottom: 50, left: 80, right: 60 }, borders: { bottom: bb } }),
      cell([p([run(sc[1], { color: C.text, size: 8.3 })], { after: 0, line: 215 })], { width: sW[1], fill: bg, pad: { top: 50, bottom: 50, left: 80, right: 60 }, borders: { bottom: bb } }),
      cell([p([run(sc[2], { color: C.textSoft, size: 8.3 })], { after: 0, line: 215 })], { width: sW[2], fill: bg, pad: { top: 50, bottom: 50, left: 80, right: 65 }, borders: { bottom: bb } }),
    ]);
  });
  parts.push(table(sRows, sW, { tblHeaderFirst: true }));
  parts.push(p([run("Table 4. Initial four-screen layout planned for TaskFlow v1.0.", { italic: true, color: C.muted, size: 7.9 })], { before: 28, after: 75, line: 195 }));

  // Compact technical stack lines (clean prose bullets instead of boxy table)
  parts.push(
    p(
      [
        run("Technical Stack (planned for Weeks 2–4):  ", { bold: true, color: C.navy, size: 8.9 }),
        run("Kotlin in Android Studio  |  Material Design 3 (XML with ViewBinding)  |  Room (SQLite) for offline local storage  |  MVVM (ViewModel & Flow)  |  AlarmManager and NotificationManager for scheduled reminders.", { size: 8.9, color: C.text }),
      ],
      { after: 90, line: 240 }
    )
  );

  // Section 6: 4-Week Schedule
  parts.push(h1("6. Four-Week Development Schedule", { before: 115, after: 60 }));
  const rW = [1900, 2400, 4480, 1300];
  const rHeader = ["Week", "Milestone", "Planned Work", "Status"].map((h, i) =>
    cell([p([run(h, { bold: true, color: C.navy, size: 8.4 })], { align: i === 3 ? "center" : "left", after: 0, line: 200 })], {
      width: rW[i],
      fill: C.thBg,
      pad: { top: 55, bottom: 55, left: 80, right: 60 },
      borders: { top: { color: C.navy, sz: 8 }, bottom: { color: C.navy, sz: 6 } },
    })
  );
  const roadmap = [
    ["Week 1 (25–31 Dec)", "Research & Planning", "Play Store study of 3 apps, TaskFlow proposal, 6 features, and 3 MVP selections.", "Completed"],
    ["Week 2 (01–07 Jan)", "Project Setup & CRUD", "Android Studio project, Room database schema, main UI layouts, and F1 task CRUD.", "Upcoming"],
    ["Week 3 (08–14 Jan)", "Reminders & Views", "Implement F2 local notifications (Done/Snooze) and F3 Categories / Today view.", "Planned"],
    ["Week 4 (15–22 Jan)", "Testing & Submission", "Test offline use and notification timing; clean up code, build APK, update GitHub.", "Planned"],
  ];
  const rRows = [rHeader];
  roadmap.forEach((rm, idx) => {
    const bb = idx === roadmap.length - 1 ? { color: C.navy, sz: 6 } : { color: C.ruleLight, sz: 4 };
    const bg = idx % 2 === 1 ? C.rowAlt : null;
    rRows.push([
      cell([p([run(rm[0], { bold: idx === 0, color: C.text, size: 8.3 })], { after: 0, line: 215 })], { width: rW[0], fill: bg, pad: { top: 52, bottom: 52, left: 80, right: 55 }, borders: { bottom: bb } }),
      cell([p([run(rm[1], { bold: true, color: C.text, size: 8.3 })], { after: 0, line: 215 })], { width: rW[1], fill: bg, pad: { top: 52, bottom: 52, left: 80, right: 55 }, borders: { bottom: bb } }),
      cell([p([run(rm[2], { color: C.textSoft, size: 8.2 })], { after: 0, line: 215 })], { width: rW[2], fill: bg, pad: { top: 52, bottom: 52, left: 80, right: 55 }, borders: { bottom: bb } }),
      cell([p([run(rm[3], { bold: idx === 0, color: idx === 0 ? C.navy : C.muted, size: 8.1 })], { align: "center", after: 0, line: 215 })], { width: rW[3], fill: bg, pad: { top: 52, bottom: 52, left: 50, right: 50 }, borders: { bottom: bb } }),
    ]);
  });
  parts.push(table(rRows, rW, { tblHeaderFirst: true }));

  // References
  parts.push(h1("References", { before: 140, after: 55 }));
  const refs = [
    ["1.  Doist Inc. ", "Todoist: To Do List & Calendar", "https://play.google.com/store/apps/details?id=com.todoist"],
    ["2.  Appest Inc. ", "TickTick: To Do List & Calendar", "https://play.google.com/store/apps/details?id=com.ticktick.task"],
    ["3.  Microsoft Corporation. ", "Microsoft To Do: Lists & Tasks", "https://play.google.com/store/apps/details?id=com.microsoft.todos"],
  ];
  refs.forEach(([author, appName, url]) => {
    parts.push(
      p(
        [
          run(author, { size: 8.3, color: C.text }),
          run(`${appName}. Google Play Store. `, { italic: true, size: 8.3, color: C.textSoft }),
          linkRun(url, url, { size: 8.1 }),
        ],
        { left: 260, hanging: 260, after: 28, line: 215 }
      )
    );
  });
  parts.push(
    p(
      [
        run("4.  Swapnil Maurya. ", { size: 8.3, color: C.text }),
        run("TaskFlow — Android App Development Winter Internship (GitHub Repository). ", { italic: true, size: 8.3, color: C.textSoft }),
        linkRun(
          "https://github.com/swapnilmaurya10-crypto/Android-App-Development-Winter-Internship",
          "https://github.com/swapnilmaurya10-crypto/Android-App-Development-Winter-Internship",
          { size: 8.1 }
        ),
      ],
      { left: 260, hanging: 260, after: 20, line: 215 }
    )
  );

  // Section Properties: US Letter, generous classic margins, titlePg so Page 1 has no running header
  const sectPr = `<w:sectPr>
    <w:headerReference w:type="default" r:id="rIdHeader1"/>
    <w:footerReference w:type="default" r:id="rIdFooter1"/>
    <w:footerReference w:type="first" r:id="rIdFooter2"/>
    <w:pgSz w:w="12240" w:h="15840"/>
    <w:pgMar w:top="864" w:right="1080" w:bottom="820" w:left="1080" w:header="400" w:footer="380" w:gutter="0"/>
    <w:cols w:space="720"/>
    <w:titlePg/>
    <w:docGrid w:linePitch="360"/>
  </w:sectPr>`;

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
  xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    ${parts.join("\n")}
    ${sectPr}
  </w:body>
</w:document>`;
}

function buildHeaderXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  ${p(
    [
      run("Week 1: App Planning & Play Store Research", { color: C.muted, size: 8, italic: true }),
      run("   |   TaskFlow (Android Internship)", { color: C.muted, size: 8 }),
    ],
    {
      align: "right",
      after: 0,
      line: 195,
      borderBottom: { color: C.ruleLight, sz: 4, space: 3 },
    }
  )}
</w:hdr>`;
}

function buildFooterXml() {
  const leftW = 7200;
  const rightW = W - leftW;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  ${table(
    [
      [
        cell([p([run("Swapnil Maurya  •  Android App Development Winter Internship (YuvaIntern)", { color: C.muted, size: 8 })], { after: 0, line: 190 })], {
          width: leftW,
          pad: { top: 45, bottom: 0, left: 0, right: 0 },
          borders: { top: { color: C.ruleLight, sz: 4 } },
        }),
        cell(
          [
            p(
              [
                run("Page ", { color: C.muted, size: 8 }),
                fieldRun("PAGE", { color: C.textSoft, size: 8 }),
                run(" of ", { color: C.muted, size: 8 }),
                fieldRun("NUMPAGES", { color: C.textSoft, size: 8 }),
              ],
              { align: "right", after: 0, line: 190 }
            ),
          ],
          {
            width: rightW,
            pad: { top: 45, bottom: 0, left: 0, right: 0 },
            borders: { top: { color: C.ruleLight, sz: 4 } },
          }
        ),
      ],
    ],
    [leftW, rightW]
  )}
  <w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr></w:p>
</w:ftr>`;
}

function buildStylesXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri" w:eastAsia="Calibri"/>
        <w:sz w:val="19"/>
        <w:szCs w:val="19"/>
        <w:lang w:val="en-US"/>
      </w:rPr>
    </w:rPrDefault>
    <w:pPrDefault>
      <w:pPr>
        <w:spacing w:after="65" w:line="252" w:lineRule="auto"/>
      </w:pPr>
    </w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:qFormat/>
  </w:style>
</w:styles>`;
}

function buildContentTypesXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>
  <Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>
  <Override PartName="/word/footer2.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>`;
}

function buildRootRelsXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>`;
}

function buildDocumentRelsXml() {
  const linkRels = hyperlinks
    .map(
      (h) =>
        `  <Relationship Id="${h.id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${escapeXml(h.url)}" TargetMode="External"/>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rIdHeader1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>
  <Relationship Id="rIdFooter1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>
  <Relationship Id="rIdFooter2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer2.xml"/>
${linkRels}
</Relationships>`;
}

function buildCorePropsXml() {
  const now = "2026-12-29T17:19:00Z";
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties"
  xmlns:dc="http://purl.org/dc/elements/1.1/"
  xmlns:dcterms="http://purl.org/dc/terms/"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>App Planning and Play Store Research Report — TaskFlow</dc:title>
  <dc:subject>Week 1 Deliverable — Android App Development Winter Internship</dc:subject>
  <dc:creator>Swapnil Maurya</dc:creator>
  <dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified>
</cp:coreProperties>`;
}

function buildAppPropsXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">
  <Application>Microsoft Office Word</Application>
  <Pages>3</Pages>
</Properties>`;
}

// Generate all OOXML files
if (fs.existsSync(BUILD_DIR)) {
  fs.rmSync(BUILD_DIR, { recursive: true, force: true });
}
ensureDir(path.join(BUILD_DIR, "_rels"));
ensureDir(path.join(BUILD_DIR, "docProps"));
ensureDir(path.join(BUILD_DIR, "word", "_rels"));

const documentXml = buildDocumentXml();

fs.writeFileSync(path.join(BUILD_DIR, "[Content_Types].xml"), buildContentTypesXml(), "utf8");
fs.writeFileSync(path.join(BUILD_DIR, "_rels", ".rels"), buildRootRelsXml(), "utf8");
fs.writeFileSync(path.join(BUILD_DIR, "docProps", "core.xml"), buildCorePropsXml(), "utf8");
fs.writeFileSync(path.join(BUILD_DIR, "docProps", "app.xml"), buildAppPropsXml(), "utf8");
fs.writeFileSync(path.join(BUILD_DIR, "word", "document.xml"), documentXml, "utf8");
fs.writeFileSync(path.join(BUILD_DIR, "word", "styles.xml"), buildStylesXml(), "utf8");
fs.writeFileSync(path.join(BUILD_DIR, "word", "header1.xml"), buildHeaderXml(), "utf8");
fs.writeFileSync(path.join(BUILD_DIR, "word", "footer1.xml"), buildFooterXml(), "utf8");
fs.writeFileSync(path.join(BUILD_DIR, "word", "footer2.xml"), buildFooterXml(), "utf8");
fs.writeFileSync(path.join(BUILD_DIR, "word", "_rels", "document.xml.rels"), buildDocumentRelsXml(), "utf8");

console.log(`Built clean editorial OOXML structure with ${hyperlinks.length} hyperlinks.`);
