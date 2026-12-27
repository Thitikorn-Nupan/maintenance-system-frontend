/** Problem types are database rows, so an unknown one falls back to a wrench */
const TYPE_ICONS: [keyword: string, icon: string][] = [
  ['concrete', 'bricks'],
  ['electric', 'bolt'],
  ['metal', 'beam'],
  ['paint', 'paint'],
  ['wood', 'wood']
]

/** Name of the ms-icon, and of its colour class in styles/page.css, for a type of work */
export function typeIcon(type: string): string {
  return TYPE_ICONS.find(([keyword]) => type?.toLowerCase().includes(keyword))?.[1] ?? 'wrench'
}
