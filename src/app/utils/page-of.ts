/** Rows on one page of a list */
export const PAGE_SIZE = 10

export const pageCount = (total: number): number => Math.max(1, Math.ceil(total / PAGE_SIZE))

/** The rows on the given page. A page past the end gives the last one, for example after deleting its only row */
export function pageOf<T>(rows: T[], page: number): T[] {
  const start = (Math.min(page, pageCount(rows.length)) - 1) * PAGE_SIZE
  return rows.slice(start, start + PAGE_SIZE)
}
