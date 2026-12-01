/**
 * Google Apps Script backend for the lead form (free, runs in the CLIENT's Google account).
 * It appends each enquiry to the active sheet and emails the owner.
 *
 * Setup:
 * 1. Create a Google Sheet → Extensions → Apps Script → paste this file → Save.
 * 2. Set OWNER_EMAIL below.
 * 3. Deploy → New deployment → type "Web app" → Execute as: Me → Who has access: Anyone → Deploy.
 * 4. Authorise, copy the Web App URL, and paste it into `sheetEndpoint` in script.js.
 */
const OWNER_EMAIL = "owner@example.com";
const HEADERS = ["Submitted at", "Name", "Phone", "Course", "Message", "Source"];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);

    const d = JSON.parse(e.postData.contents || "{}");
    const clean = (v) => String(v || "").slice(0, 500).replace(/^[=+\-@]/, "'"); // block formula injection
    const row = [new Date(), clean(d.name), clean(d.phone), clean(d.course), clean(d.message), clean(d.source)];
    sheet.appendRow(row);

    if (OWNER_EMAIL && OWNER_EMAIL !== "owner@example.com") {
      MailApp.sendEmail({
        to: OWNER_EMAIL,
        subject: `New enquiry: ${clean(d.name)} (${clean(d.course)})`,
        body: `Name: ${clean(d.name)}\nPhone: ${clean(d.phone)}\nCourse: ${clean(d.course)}\nMessage: ${clean(d.message)}\n\nOpen the sheet: ${SpreadsheetApp.getActiveSpreadsheet().getUrl()}`,
      });
    }
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
