/**
 * Google Apps Script web app that appends solar lead submissions to the bound sheet.
 *
 * Setup: see the "Google Sheet setup" section of the project README.
 *
 * The client sends the body as text/plain (not application/json) on purpose —
 * that keeps it a CORS "simple request" so the browser skips the preflight
 * OPTIONS that Apps Script web apps cannot answer.
 */

var SHEET_NAME = 'Leads';

var COLUMNS = [
  'submittedAt',
  'needsReview',
  'name',
  'email',
  'phone',
  'zip',
  'homeowner',
  'bill',
  'shade',
  'roofAge',
  'timeline',
  'consent',
  // Ad attribution — without these you cannot tell which creative produced a lead.
  'fbclid',
  'utmSource',
  'utmMedium',
  'utmCampaign',
  'utmContent',
  'utmTerm',
  'referrer',
  'landingPage',
  // Shared with the Meta Pixel Lead event so the Conversions API can dedupe.
  'eventId',
];

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(COLUMNS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return json_({ ok: false, error: 'Empty request body' });
    }

    var lead = JSON.parse(e.postData.contents);

    // A lead is only usable with a way to reach the person.
    if (!lead.email && !lead.phone) {
      return json_({ ok: false, error: 'Missing email and phone' });
    }

    var row = COLUMNS.map(function (key) {
      var value = lead[key];
      return value === undefined || value === null ? '' : value;
    });

    // Stamp server-side time if the client did not send one.
    if (!row[0]) row[0] = new Date().toISOString();

    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      getSheet_().appendRow(row);
    } finally {
      lock.releaseLock();
    }

    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doGet() {
  return json_({ ok: true, service: 'solar-lead-intake' });
}
