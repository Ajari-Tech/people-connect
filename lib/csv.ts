type Cell = string | number;

/** Text that a spreadsheet could read as a formula gets a leading quote, so opening the file never runs it. */
const cell = (value: Cell) => {
  const text = typeof value === "string" && /^[=+\-@\t\r]/.test(value) ? `'${value}` : String(value);
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

/** Builds a CSV in the browser and saves it. Nothing is sent anywhere. */
export function downloadCsv(name: string, rows: Cell[][]) {
  const text = rows.map((row) => row.map(cell).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF", text], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${name}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
