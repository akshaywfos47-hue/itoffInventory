function roundByUOM(value, uom) {

  const num = Number(value);

  if (isNaN(num)) return 0;

  const zeroDecimalUOM = [
    "Number",
    "Piece",
    "Pair",
    "Set"
  ];

  if (zeroDecimalUOM.includes(uom)) {
    return Math.round(num);   // ✅ 0 decimals
  }

  return Math.round(num * 1000) / 1000;  // ✅ 3 decimals
}

module.exports = { roundByUOM };
