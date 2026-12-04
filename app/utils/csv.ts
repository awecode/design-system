// CSV export helpers, for templates and downloads of records.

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
