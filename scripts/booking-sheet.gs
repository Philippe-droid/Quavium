/**
 * Quavium "Book a call" form -> Google Sheet.
 *
 * Setup (about 5 minutes):
 *  1. Create a Google Sheet, e.g. "Quavium enquiries".
 *  2. In the sheet: Extensions > Apps Script. Delete what's there, paste this whole file, save.
 *  3. Optional: put your email in NOTIFY_EMAIL below to get an email for every new enquiry.
 *  4. Deploy > New deployment > type "Web app".
 *       Execute as: Me.  Who has access: Anyone.  Click Deploy and approve the permissions.
 *  5. Copy the Web app URL (ends in /exec) and put it in BOOKING.ENDPOINT in website/script.js.
 *
 * If you edit this script later, use Deploy > Manage deployments > Edit > New version,
 * so the URL stays the same.
 */

const NOTIFY_EMAIL = ""; // e.g. "you@example.com"; leave empty for no emails
const COLUMNS = ["Submitted", "Name", "Email", "Company", "Phone", "Looking for", "Message", "Page"];
const KEYS = [null, "name", "email", "company", "phone", "interest", "message", "page"];

function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || "{}") || {};
    if (data._gotcha) return ok_(); // spam bot filled the hidden field

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(COLUMNS);
      sheet.setFrozenRows(1);
      sheet.getRange(1, 1, 1, COLUMNS.length).setFontWeight("bold");
    }

    const clip = (v, n) => String(v == null ? "" : v).slice(0, n);
    // Prefix with ' so text starting with = + - @ is never treated as a formula.
    const safe = (v) => (/^[=+\-@]/.test(v) ? "'" + v : v);
    const row = KEYS.map((k) => (k ? safe(clip(data[k], k === "message" ? 5000 : 300)) : new Date()));
    sheet.appendRow(row);

    if (NOTIFY_EMAIL) {
      const body = COLUMNS.slice(1).map((c, i) => c + ": " + (row[i + 1] || "-")).join("\n");
      MailApp.sendEmail({
        to: NOTIFY_EMAIL,
        replyTo: clip(data.email, 300),
        subject: "Book a call: " + clip(data.name, 100) + " (" + clip(data.company, 100) + ")",
        body: body,
      });
    }
    return ok_();
  } catch (err) {
    console.error(err);
    return ContentService.createTextOutput(JSON.stringify({ ok: false })).setMimeType(ContentService.MimeType.JSON);
  }
}

function ok_() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}
