import * as XLSX from 'xlsx';
import type { MonthReportData } from './monthReport';

const CURRENCY_FORMAT = '#,##0.00';

/**
 * Set column widths on a worksheet (width in characters).
 */
function setColWidths(ws: XLSX.WorkSheet, widths: number[]): void {
  ws['!cols'] = widths.map((wch) => ({ wch }));
}

/**
 * Apply number format to a cell by ref (e.g. 'D2').
 */
function setNumberFormat(ws: XLSX.WorkSheet, ref: string, format: string): void {
  const cell = ws[ref];
  if (cell) cell.z = format;
}

/**
 * Apply number format to a range of cells in a column (e.g. column 'D', from row 2 to 20).
 */
function setColumnNumberFormat(
  ws: XLSX.WorkSheet,
  colLetter: string,
  fromRow: number,
  toRow: number,
  format: string,
): void {
  for (let r = fromRow; r <= toRow; r++) {
    setNumberFormat(ws, `${colLetter}${r}`, format);
  }
}

/**
 * Export month report data to an Excel file with sheets:
 * - Expenses: list of expenses for the period
 * - Month Summary: totals and per-person calculations for the whole month
 * - Settlement calculation: title, summary, and who pays whom
 */
export function exportMonthToExcel(data: MonthReportData): void {
  const wb = XLSX.utils.book_new();

  // ----- Sheet 1: Expenses -----
  const expenseRows: (string | number)[][] = [
    ['Date', 'Payer', 'Description', 'Amount (₹)', 'Participants'],
    ...data.expenses.map((e) => [
      e.date,
      e.payer_name,
      e.description ?? '',
      Number(e.amount),
      (e.participant_names && e.participant_names.length > 0
        ? e.participant_names.join(', ')
        : 'All') as string,
    ]),
  ];
  const wsExpenses = XLSX.utils.aoa_to_sheet(expenseRows);
  setColWidths(wsExpenses, [12, 18, 30, 14, 28]);
  const expenseDataRows = 1 + data.expenses.length;
  if (expenseDataRows > 1) {
    setColumnNumberFormat(wsExpenses, 'D', 2, expenseDataRows, CURRENCY_FORMAT);
  }
  XLSX.utils.book_append_sheet(wb, wsExpenses, 'Expenses');

  // ----- Sheet 2: Month Summary (calculations for whole month) -----
  const summaryRows: (string | number)[][] = [
    ['Month', data.monthLabel],
    ['Total expenses (₹)', data.totalAmount],
    ['Average per person (₹)', data.averagePerPerson],
    [],
    ['Roommate', 'Total paid (₹)', 'Total owed (₹)', 'Balance (₹)'],
    ...data.balances.map((b) => [
      b.roommate_name,
      b.total_paid,
      b.total_owed,
      b.balance,
    ]),
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  setColWidths(wsSummary, [22, 18, 16, 16, 14]);
  setNumberFormat(wsSummary, 'B2', CURRENCY_FORMAT);
  setNumberFormat(wsSummary, 'B3', CURRENCY_FORMAT);
  const balanceStartRow = 6;
  const balanceEndRow = balanceStartRow + data.balances.length - 1;
  if (data.balances.length > 0) {
    setColumnNumberFormat(wsSummary, 'B', balanceStartRow, balanceEndRow, CURRENCY_FORMAT);
    setColumnNumberFormat(wsSummary, 'C', balanceStartRow, balanceEndRow, CURRENCY_FORMAT);
    setColumnNumberFormat(wsSummary, 'D', balanceStartRow, balanceEndRow, CURRENCY_FORMAT);
  }
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Month Summary');

  // ----- Sheet 3: Settlement calculation (title + summary + table) -----
  const totalSettlementAmount = data.settlements.reduce((sum, s) => sum + s.amount, 0);
  const settlementRows: (string | number)[][] = [
    ['Settlement calculation'],
    ['Period', data.monthLabel],
    ['Total payments to make', data.settlements.length],
    ['Total amount to settle (₹)', totalSettlementAmount],
    [],
    ['From', 'To', 'Amount (₹)'],
    ...data.settlements.map((s) => [s.from_name, s.to_name, s.amount]),
  ];
  const wsSettlements = XLSX.utils.aoa_to_sheet(settlementRows);
  setColWidths(wsSettlements, [20, 20, 16]);
  setNumberFormat(wsSettlements, 'B4', CURRENCY_FORMAT);
  const settlementTableStartRow = 7;
  const settlementTableEndRow = settlementTableStartRow + data.settlements.length - 1;
  if (data.settlements.length > 0) {
    setColumnNumberFormat(
      wsSettlements,
      'C',
      settlementTableStartRow,
      settlementTableEndRow,
      CURRENCY_FORMAT,
    );
  }
  XLSX.utils.book_append_sheet(wb, wsSettlements, 'Settlement calculation');

  const safeName = data.monthKey.replace(/[^\w\-]/g, '_');
  const filename = `expense-report-${safeName}.xlsx`;
  XLSX.writeFile(wb, filename, { cellStyles: true });
}
