const XLSX = require("xlsx");

function getIssueHistory(excelPath) {

  const wb = XLSX.readFile(excelPath);

  if (!wb.Sheets["IssueHistory"]) {
    return [];
  }

  const rows =
    XLSX.utils.sheet_to_json(
      wb.Sheets["IssueHistory"],
      { defval: "" }
    );

  return rows;
}

module.exports = { getIssueHistory };
