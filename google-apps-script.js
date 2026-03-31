/**
 * ═══════════════════════════════════════════════════════════════
 * HABITAT — Google Apps Script for Survey Data Collection
 * ═══════════════════════════════════════════════════════════════
 *
 * SETUP INSTRUCTIONS:
 *
 * 1. Create a new Google Sheet (https://sheets.new)
 *
 * 2. Rename "Sheet1" to "Responses"
 *
 * 3. Add these headers to Row 1 (columns A–M):
 *    A: Timestamp
 *    B: Name
 *    C: Email
 *    D: Age Group
 *    E: City
 *    F: Role
 *    G: Rental Experience
 *    H: Rent Payment Method
 *    I: Last Security Deposit
 *    J: Most Important Features
 *    K: Likelihood to Use (1–5)
 *    L: Willingness to Pay
 *    M: Open Feedback
 *
 * 4. Go to Extensions → Apps Script
 *
 * 5. Delete any existing code and paste this entire file
 *
 * 6. Click "Deploy" → "New deployment"
 *    - Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 *
 * 7. Click "Deploy" and authorize when prompted
 *
 * 8. Copy the Web app URL
 *
 * 9. Paste it into script.js as the GOOGLE_SCRIPT_URL value
 *
 * ═══════════════════════════════════════════════════════════════
 */

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Responses');
    
    if (!sheet) {
      sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    }
    
    var data = JSON.parse(e.postData.contents);
    
    sheet.appendRow([
      data.timestamp || new Date().toISOString(),
      data.name || '',
      data.email || '',
      data.age || '',
      data.city || '',
      data.role || '',
      data.experience || '',
      data.rentPayment || '',
      data.deposit || '',
      data.features || '',
      data.likelihood || '',
      data.willingness || '',
      data.feedback || ''
    ]);
    
    return ContentService
      .createTextOutput(JSON.stringify({ result: 'success' }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ result: 'error', error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'Habitat Survey API is running' }))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Run this function once to set up the headers automatically.
 * Go to Apps Script → select "setupHeaders" from the function dropdown → click Run
 */
function setupHeaders() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  sheet.setName('Responses');
  
  var headers = [
    'Timestamp',
    'Name',
    'Email',
    'Age Group',
    'City',
    'Role',
    'Rental Experience',
    'Rent Payment Method',
    'Last Security Deposit',
    'Most Important Features',
    'Likelihood to Use (1-5)',
    'Willingness to Pay',
    'Open Feedback'
  ];
  
  var headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setValues([headers]);
  headerRange.setFontWeight('bold');
  headerRange.setBackground('#C45D2A');
  headerRange.setFontColor('#FFFFFF');
  
  // Auto-resize columns
  for (var i = 1; i <= headers.length; i++) {
    sheet.autoResizeColumn(i);
  }
  
  // Freeze header row
  sheet.setFrozenRows(1);
}
