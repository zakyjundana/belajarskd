// CSV exports store the compact bank index after undoing the browser shuffle.
// Old browser exports lack the marker but have the fixed-form session suffix.
export function pilotSourceIndex(row, question, index) {
  if (index === null) return null;
  const legacyBrowser = /^pilot-.+-SET(?:0[1-9]|10)$/.test(row.session_id || "");
  const basis = row.option_index_basis || (legacyBrowser ? "compact" : "canonical");
  if (basis === "canonical") return index;
  if (basis !== "compact" || !Number.isInteger(question.compactToSource?.[index])) {
    throw new Error("Unknown pilot option mapping for " + question.id);
  }
  return question.compactToSource[index];
}
