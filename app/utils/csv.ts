// Small CSV helpers for imports and exports. Handles quoted fields, escaped quotes,
// commas and line breaks inside quotes, and CRLF line endings.

export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let quoted = false

  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"'
        i++
      } else if (char === '"') {
        quoted = false
      } else {
        field += char
      }
    } else if (char === '"' && !field) {
      // A quote only opens a quoted field at its start; elsewhere it is part of the value (Laptop 15").
      quoted = true
    } else if (char === ',') {
      row.push(field)
      field = ''
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i++
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else {
      field += char
    }
  }
  if (field || row.length) {
    row.push(field)
    rows.push(row)
  }

  // Drop blank lines, such as a trailing newline.
  return rows.filter(r => r.some(cell => cell.trim()))
}

export function toCsv(rows: (string | number)[][]) {
  return rows.map(row => row.map((cell) => {
    const value = String(cell)
    return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
  }).join(',')).join('\r\n')
}

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
