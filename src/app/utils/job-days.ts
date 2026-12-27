/** Days a job took, counting both the first and the last day. Dates are the API's yyyy-MM-dd text. */
export function jobDays(dateStart: unknown, dateEnd: unknown): number | null {
  const days = Math.round((Date.parse(String(dateEnd)) - Date.parse(String(dateStart))) / 86_400_000) + 1
  return days > 0 ? days : null
}
