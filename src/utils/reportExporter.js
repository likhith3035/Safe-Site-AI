// SiteShield AI - Report Exporter Utility

export function exportIncidentsToCSV(incidents) {
  const headers = ['Incident ID', 'Timestamp', 'Camera Channel', 'Zone', 'Severity', 'Violation Type', 'Worker ID', 'AI Confidence %', 'Status', 'Details'];
  
  const rows = incidents.map(inc => [
    `"${inc.id}"`,
    `"${inc.timestamp}"`,
    `"${inc.camera}"`,
    `"${inc.zone}"`,
    `"${inc.severity}"`,
    `"${inc.type}"`,
    `"${inc.workerId}"`,
    `"${inc.confidence}%"`,
    `"${inc.status}"`,
    `"${inc.details.replace(/"/g, '""')}"`
  ]);

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `SiteShield_Safety_Incidents_Log_${new Date().toISOString().slice(0,10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function printComplianceReport() {
  window.print();
}
