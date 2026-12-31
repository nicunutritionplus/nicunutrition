// Saves form submissions from two websites as rows in the "NNR Subscribers" Google Sheet:
//   neonatalnutritionresearch.com  Stay in Touch  -> "Subscribers" tab
//   nicunutrition.com              Sign Up        -> "NICU Sign-ups" tab
//   nicunutrition.com              Contact Us     -> "NICU Messages" tab
//
// This script belongs to that sheet: open the sheet, then Extensions > Apps Script.
//
// TO UPDATE: delete everything there, paste this whole file, and Save. Then
// Deploy > Manage deployments > pencil icon > Version: New version > Deploy.
// This keeps the same web address, which both websites use.

var SUBSCRIBERS = { name: 'Subscribers', headers: ['Timestamp', 'Email'] };
var NICU_SIGNUPS = { name: 'NICU Sign-ups', headers: ['Submitted', 'Email'] };
var NICU_MESSAGES = { name: 'NICU Messages', headers: ['Submitted', 'Name', 'Email', 'Phone', 'Message'] };
var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function doPost(e) {
  var p = (e && e.parameter) || {};
  // Hidden fields that only spam bots fill in: ignore quietly.
  if (p.website || p.company) return json({ ok: true });

  var email = clean(p.email, 254);
  if (!EMAIL_RE.test(email)) return json({ ok: false, error: 'invalid' });

  if (p.form === 'contact') {
    save(NICU_MESSAGES, [new Date(), clean(p.name, 200), email, clean(p.phone, 50), clean(p.message, 5000)]);
  } else if (p.form === 'signup') {
    save(NICU_SIGNUPS, [new Date(), email], email);
  } else {
    save(SUBSCRIBERS, [new Date(), email], email);
  }
  return json({ ok: true });
}

// Opening the web app address in a browser shows this, which confirms the update is live.
function doGet() {
  return json({ ok: true, service: 'NNR and NICU Nutrition forms' });
}

// Pass uniqueEmail to skip addresses that are already in column B.
function save(tab, row, uniqueEmail) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(tab.name) || ss.insertSheet(tab.name);
    if (sheet.getLastRow() === 0) sheet.appendRow(tab.headers);
    if (uniqueEmail && sheet.getLastRow() > 1) {
      var known = sheet.getRange(2, 2, sheet.getLastRow() - 1, 1).getValues();
      for (var i = 0; i < known.length; i++) {
        if (String(known[i][0]).trim().toLowerCase() === uniqueEmail.toLowerCase()) return;
      }
    }
    sheet.appendRow(row);
  } finally {
    lock.releaseLock();
  }
}

// Trims and shortens a value, and stops text starting with = + - @ from becoming a formula.
function clean(value, maxLength) {
  var s = String(value == null ? '' : value).trim().slice(0, maxLength);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
