/** True when any of the texts contains the search text, ignoring case. An empty search matches everything. */
export function matchesSearch(searchText: string, texts: (string | null | undefined)[]): boolean {
  const search = searchText.trim().toLowerCase()
  return !search || texts.some(text => text?.toLowerCase().includes(search))
}
