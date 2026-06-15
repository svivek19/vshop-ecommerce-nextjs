export function exportToCSV(data: any[], headers: string[], filename: string) {
  if (!data || data.length === 0) return;

  const csvRows = [];
  
  // 1. Add headers
  csvRows.push(headers.join(','));

  // 2. Add rows
  for (const row of data) {
    const values = headers.map(header => {
      const val = row[header];
      // Escape double quotes
      const escaped = ('' + (val ?? '')).replace(/"/g, '\\"');
      // Wrap in quotes if it has comma or newline
      if (escaped.includes(',') || escaped.includes('\n') || escaped.includes('\r')) {
        return `"${escaped}"`;
      }
      return escaped;
    });
    csvRows.push(values.join(','));
  }

  // 3. Create blob and trigger download
  const csvContent = csvRows.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
