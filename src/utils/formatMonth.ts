export function formatMonthLabel(monthKey: string): string {
    const [year, month] = monthKey.split("-");
    const date = new Date(Number(year), Number(month) - 1, 1);
    return date.toLocaleString(undefined, { month: "long", year: "numeric" });
}
