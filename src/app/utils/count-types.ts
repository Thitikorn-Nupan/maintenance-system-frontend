import {Problem} from "../entities/problem";

export type TypeCount = {name: string, count: number}

/** How often each type of work occurs, by name, for the filter buttons above a list */
export function countTypes(problems: Problem[]): TypeCount[] {
  const counts = new Map<string, number>()
  for (const {type} of problems) counts.set(type, (counts.get(type) ?? 0) + 1)
  return [...counts].map(([name, count]) => ({name, count})).sort((a, b) => a.name.localeCompare(b.name))
}
