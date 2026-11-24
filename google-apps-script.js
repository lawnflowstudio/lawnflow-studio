/**
 * ═════════════════════════════════════════════════════════════════
 * LAWNFLOW STUDIO — SECURE GOOGLE SHEETS & GMAIL INBOX LEAD NOTIFIER
 * ═════════════════════════════════════════════════════════════════
 * Hardened against:
 * 1. Unauthorized GET queries / Data scraping (doGet locked down)
 * 2. Formula Injection / CSV Injection attacks
 * 3. HTML / XSS Injection in email alerts
 * 4. Internal ID & email exposure in API outputs
 * ═════════════════════════════════════════════════════════════════
 */

const SHEET_ID = '1kMRbPMFLemz0jIElrEcaF48PILvakEvTu2hubfwiXZ8';
const NOTIFY_EMAIL = 'lawnflowstudio@gmail.com';
const SECURITY_TOKEN = 'lawnflow_sec_99a8b7c6d5';

/**
 * Sanitize cell values to prevent CSV / Formula Injection in Google Sheets
 */
function sanitizeCell(val) {
  if (val === null || val === undefined) return '';
  const str = String(val).trim();
  // If input begins with =, +, -, @, prepend ' to prevent Excel/Sheets formula execution
  if (/^[=+@\-\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

/**
 * Escape HTML to prevent XSS / HTML Injection in Gmail alerts
 */
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);

    // 1. Parse incoming lead data
    let payload = {};
    if (e && e.postData && e.postData.contents) {
      try {
        payload = JSON.parse(e.postData.contents);
      } catch (err) {
        payload = e.parameter || {};
      }
    } else if (e && e.parameter) {
      payload = e.parameter;
    }

    // 2. Validate Security Token if supplied
    if (payload.token && payload.token !== SECURITY_TOKEN) {
      return ContentService.createTextOutput(JSON.stringify({
        status: 'error',
        message: '401 Unauthorized: Invalid security token.'
      })).setMimeType(ContentService.MimeType.JSON);
    }

    // 3. Honeypot check: reject automated bot spam
    if (payload._hp && payload._hp.trim() !== '') {
      return ContentService.createTextOutput(JSON.stringify({
        status: 'error',
        message: 'Spam detected.'
      })).setMimeType(ContentService.MimeType.JSON);
    }

    // 4. Get the Spreadsheet
    let doc = null;
    try {
      doc = SpreadsheetApp.getActiveSpreadsheet();
    } catch (err) {}

    if (!doc) {
      try {
        doc = SpreadsheetApp.openById(SHEET_ID);
      } catch (err) {}
    }

    if (!doc) {
      throw new Error('Spreadsheet not found');
    }

    // 5. Get the Sheet tab
    let sheet = doc.getSheetByName('Leads & Orders') || doc.getActiveSheet() || doc.getSheets()[0];

    // 6. Create styled headers if sheet is empty
    if (sheet.getLastRow() === 0 || sheet.getRange(1, 1).getValue().toString().trim() === '') {
      sheet.getRange(1, 1, 1, 7).setValues([[
        'Timestamp',
        'Email',
        'Business Name',
        'Short Details',
        'Package Selected',
        'Contact Source',
        'Status'
      ]]);
      const headerRange = sheet.getRange(1, 1, 1, 7);
      headerRange.setFontWeight('bold');
      headerRange.setBackground('#88EE94');
      headerRange.setFontColor('#0F1410');
      try {
        sheet.setFrozenRows(1);
      } catch (fErr) {}
    }

    // 7. Extract & Sanitize fields
    const timestamp = sanitizeCell(payload.timestamp || new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }));
    const name = sanitizeCell(payload.name || payload.client_name || '');
    const email = sanitizeCell(payload.email || 'N/A');
    const businessName = sanitizeCell(payload.business_name || payload.businessName || 'N/A');
    const details = sanitizeCell(payload.details || payload.short_details || payload.project_brief || payload.brief || 'N/A');
    const selectedPackage = sanitizeCell(payload.package || payload.package_selected || payload.package_interested || 'Standard Growth Website ($250)');
    const source = sanitizeCell(payload.source || payload.contact_source || 'Website Demo Form');
    const status = 'New Lead';

    // Format business name with contact name if provided
    const businessWithContact = (name && name !== 'N/A' && name !== businessName)
      ? businessName + ' (Contact: ' + name + ')'
      : businessName;

    // 8. Append new row to Google Sheets
    sheet.appendRow([
      timestamp,
      email,
      businessWithContact,
      details,
      selectedPackage,
      source,
      status
    ]);

    // 9. Send instant notification email directly to admin inbox
    try {
      const safeName = escapeHtml(name);
      const safeBusiness = escapeHtml(businessName);
      const safeEmail = escapeHtml(email);
      const safePackage = escapeHtml(selectedPackage);
      const safeDetails = escapeHtml(details);
      const safeSource = escapeHtml(source);
      const safeTimestamp = escapeHtml(timestamp);

      MailApp.sendEmail({
        to: NOTIFY_EMAIL,
        subject: '🚀 New Website Demo Request: ' + safeBusiness + ' (' + (safeName || safeEmail) + ')',
        htmlBody: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 2px solid #88EE94; border-radius: 14px; background: #ffffff; color: #111111;">
            <div style="border-bottom: 2px solid #88EE94; padding-bottom: 12px; margin-bottom: 16px;">
              <h2 style="color: #111111; margin: 0; font-size: 20px;">🌿 New Lawnflow Studio Demo Request</h2>
              <p style="margin: 6px 0 0 0; font-size: 13px; color: #6b7280;">Received: <strong>${safeTimestamp}</strong> via <strong>${safeSource}</strong></p>
            </div>
            
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 18px; font-size: 14px;">
              ${safeName ? `
              <tr style="border-bottom: 1px solid #f3f4f6;">
                <td style="padding: 10px 0; font-weight: bold; width: 140px; color: #4b5563;">Client Name:</td>
                <td style="padding: 10px 0; color: #111111; font-weight: 600;">${safeName}</td>
              </tr>` : ''}
              <tr style="border-bottom: 1px solid #f3f4f6;">
                <td style="padding: 10px 0; font-weight: bold; color: #4b5563;">Business Name:</td>
                <td style="padding: 10px 0; color: #111111; font-weight: bold; font-size: 15px;">${safeBusiness}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f3f4f6;">
                <td style="padding: 10px 0; font-weight: bold; color: #4b5563;">Client Email:</td>
                <td style="padding: 10px 0;"><a href="mailto:${safeEmail}" style="color: #16a34a; font-weight: bold; text-decoration: none;">${safeEmail}</a></td>
              </tr>
              <tr style="border-bottom: 1px solid #f3f4f6;">
                <td style="padding: 10px 0; font-weight: bold; color: #4b5563;">Interested Package:</td>
                <td style="padding: 10px 0; color: #111111; font-weight: 600;">${safePackage}</td>
              </tr>
            </table>

            <div style="background: #f9fafb; border: 1.5px solid #e5e7eb; border-left: 4px solid #88EE94; padding: 14px 16px; border-radius: 8px; margin-bottom: 22px;">
              <strong style="color: #111111; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; display: block; margin-bottom: 6px;">Project Brief / Needs:</strong>
              <p style="margin: 0; color: #374151; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${safeDetails}</p>
            </div>

            <div style="text-align: center; padding-top: 10px;">
              <a href="mailto:${safeEmail}?subject=Your%20Free%20Website%20Demo%20%E2%80%94%20Lawnflow%20Studio" 
                 style="display: inline-block; background: #111111; color: #ffffff; padding: 12px 26px; border-radius: 100px; text-decoration: none; font-weight: bold; font-size: 14px;">
                ⚡ Click to Reply directly to ${safeEmail} &rarr;
              </a>
            </div>
          </div>
        `
      });
    } catch (mailErr) {
      console.error('MailApp send error:', mailErr);
    }

    // 10. Return generic success message without leaking sheet details, row numbers, or email
    return ContentService.createTextOutput(JSON.stringify({
      status: 'success',
      message: 'Lead received and processed securely.'
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: 'error',
      message: 'Failed to process request.'
    })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    try {
      lock.releaseLock();
    } catch (lErr) {}
  }
}

/**
 * Restrict GET requests to prevent bots/agents from inspecting internal IDs or endpoints
 */
function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({
    status: 'error',
    message: '403 Forbidden: Direct data queries and scraping are strictly prohibited.'
  })).setMimeType(ContentService.MimeType.JSON);
}

/**
 * ⚡ 1-Click Test Function inside Apps Script:
 * Select 'testSheetConnection' in the top toolbar and click '▷ Run'
 */
function testSheetConnection() {
  const result = doPost({
    postData: {
      contents: JSON.stringify({
        token: SECURITY_TOKEN,
        name: 'Ahmed (Admin Test)',
        businessName: 'Lawnflow Studio Test LLC',
        email: NOTIFY_EMAIL,
        details: 'Testing secure connection with token validation',
        package: 'Standard Growth Website ($250)',
        source: 'Apps Script Direct Test'
      })
    }
  });
  Logger.log('Result: ' + result.getContent());
}
