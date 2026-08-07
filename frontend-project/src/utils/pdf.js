import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function dailyPaymentsReport({ date, rows, total }) {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text('PSSMS - Daily Payments Report', 14, 16);
  doc.setFontSize(11);
  doc.text(`Date: ${date}`, 14, 24);

  autoTable(doc, {
    startY: 30,
    head: [['#', 'Plate', 'Driver', 'Slot', 'Entry', 'Exit', 'Hours', 'Amount (Rwf)']],
    body: rows.map((r, i) => [
      i + 1,
      r.plate_number,
      r.driver_name,
      r.slot_number,
      r.entry_time?.replace('T', ' ').slice(0, 16) || '',
      r.exit_time ? r.exit_time.replace('T', ' ').slice(0, 16) : '',
      r.duration_hours,
      Number(r.amount_paid).toLocaleString(),
    ]),
  });

  const y = doc.lastAutoTable.finalY + 10;
  doc.setFontSize(12);
  doc.text(`Total: ${Number(total).toLocaleString()} Rwf`, 14, y);
  doc.save(`PSSMS_DailyPayments_${date}.pdf`);
}

export function billReport(record) {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text('PSSMS - Parking Bill', 14, 16);
  doc.setFontSize(11);
  const body = [
    ['Plate', record.plate_number],
    ['Driver', record.driver_name],
    ['Phone', record.phone_number],
    ['Slot', record.slot_number],
    ['Entry', (record.entry_time || '').replace('T', ' ').slice(0, 16)],
    ['Exit', (record.exit_time || '').replace('T', ' ').slice(0, 16)],
    ['Duration (hours)', record.duration_hours],
    ['Amount (Rwf)', Number(record.amount_paid || 0).toLocaleString()],
  ];
  autoTable(doc, { startY: 24, body });
  doc.save(`PSSMS_Bill_${record.plate_number}.pdf`);
}
