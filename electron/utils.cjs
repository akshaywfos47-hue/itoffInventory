const XLSX = require("xlsx");

/*
  Always writes sheet with headers.
  If rows empty → headers still remain.
*/
function writeSheetWithHeaders(wb, sheetName, rows, headers) {

  let data = [];

  // Add headers as first row
  data.push(headers);

  // Add rows
  rows.forEach(r => {
    data.push(headers.map(h => r[h] ?? ""));
  });

  wb.Sheets[sheetName] =
    XLSX.utils.aoa_to_sheet(data);
}

module.exports = { writeSheetWithHeaders };
