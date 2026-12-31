// nicunutrition.com forms: saves newsletter sign-ups on the "Sign-ups" tab and contact messages
// on the "Messages" tab, and emails the sheet owner about each new contact message.
//
// SETUP (once): in the Google Sheet open Extensions > Apps Script, delete everything there,
// paste this whole file, and Save. Choose testSetup next to Run, click Run, and allow access:
// a test row should appear in the sheet. Then Deploy > New deployment > gear icon > Web app,
// Execute as: Me, Who has access: Anyone > Deploy > Authorize access. If Google says it
// "hasn't verified this app", click Advanced > Go to (project name) > Allow.
// Copy the Web app URL (ends in /exec) into FORM_ENDPOINT at the top of assets/js/main.js.
//
// LATER CHANGES: Save, then Deploy > Manage deployments > pencil icon > Version: New version > Deploy
// (this keeps the same URL).

// The long code in the sheet's web address, between /d/ and /edit.
var SHEET_ID = '1tFeMrnjepgfRybV0AXg-htY4FKWgBoi4e2OHyfOO3QE';
var SIGNUPS = { name: 'Sign-ups', headers: ['Submitted', 'Email'] };
var MESSAGES = { name: 'Messages', headers: ['Submitted', 'Name', 'Email', 'Phone', 'Message'] };
var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function doPost(e) {
  var p = (e && e.parameter) || {};
  // Hidden field that only spam bots fill in: ignore quietly.
  if (p.website) return json({ ok: true });

  var email = clean(p.email, 254);
  if (!EMAIL_RE.test(email)) return json({ ok: false, error: 'invalid' });

  if (p.form === 'signup') {
    save(SIGNUPS, [new Date(), email], email);
    return json({ ok: true });
  }
  if (p.form === 'contact') {
    var name = clean(p.name, 200), phone = clean(p.phone, 50), message = clean(p.message, 5000);
    save(MESSAGES, [new Date(), name, email, phone, message]);
    notify(name, email, phone, message);
    return json({ ok: true });
  }
  return json({ ok: false, error: 'unknown form' });
}

// Opening the web app URL in a browser shows this, which confirms the deployment works.
function doGet() {
  return json({ ok: true, service: 'NICU Nutrition forms' });
}

// Run this from the editor to grant permissions and confirm that saving and email alerts work.
function testSetup() {
  save(MESSAGES, [new Date(), 'Test', 'test@example.com', '', 'Setup test. You can delete this row.']);
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'NICU Nutrition forms: test', 'Email alerts are working.');
}

// Pass uniqueEmail to skip addresses that are already in column B.
function save(tab, row, uniqueEmail) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.openById(SHEET_ID);
    var sheet = ss.getSheetByName(tab.name) || ss.insertSheet(tab.name);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(tab.headers);
      sheet.setFrozenRows(1);
      sheet.getRange(1, 1, 1, tab.headers.length).setFontWeight('bold');
    }
    if (uniqueEmail && sheet.getLastRow() > 1) {
      var known = sheet.getRange(2, 2, sheet.getLastRow() - 1, 1).getValues();
      for (var i = 0; i < known.length; i++) {
        if (String(known[i][0]).toLowerCase() === uniqueEmail.toLowerCase()) return;
      }
    }
    sheet.appendRow(row);
  } finally {
    lock.releaseLock();
  }
}

// The message is already saved, so a failed notification must not show the visitor an error.
function notify(name, email, phone, message) {
  try {
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      replyTo: email,
      subject: 'New message from nicunutrition.com',
      body: 'Name: ' + name + '\nEmail: ' + email + '\nPhone: ' + phone + '\n\n' + (message || '(no message)')
    });
  } catch (err) {
    console.error(err);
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
