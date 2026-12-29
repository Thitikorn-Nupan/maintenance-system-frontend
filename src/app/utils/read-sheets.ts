import {formatDate} from "@angular/common";

/** One sheet of an Excel file as text, the way Excel shows it */
export type Sheet = {
  name: string
  columns: {name: string, isNumber: boolean}[]
  rows: string[][]
}

/**
 * Reads the Excel files that the backend makes: every sheet is a plain table with the names of the columns in the first row.
 * An Excel file is a zip with XML files in it. Text is in a list of its own, and the format of a cell in the list of styles.
 */
export async function readSheets(file: File): Promise<Sheet[]> {
  const {strFromU8, unzipSync} = await import('fflate') // loaded only when a preview is opened
  const files = unzipSync(new Uint8Array(await file.arrayBuffer()))
  const read = (name: string): Document => new DOMParser().parseFromString(strFromU8(files[name]), 'application/xml')
  const all = (parent: Document | Element, tag: string): Element[] => Array.from(parent.getElementsByTagName(tag))

  const texts = all(read('xl/sharedStrings.xml'), 'si').map(text => text.textContent ?? '')
  const styles = read('xl/styles.xml')
  const codes = new Map(all(styles, 'numFmt').map(format => [format.getAttribute('numFmtId'), format.getAttribute('formatCode') ?? '']))
  const formats = all(styles.getElementsByTagName('cellXfs')[0], 'xf').map(style => codes.get(style.getAttribute('numFmtId')) ?? '')

  const show = (cell: Element): string => {
    const value = cell.getElementsByTagName('v')[0]?.textContent ?? ''
    if (!value) return ''
    if (cell.getAttribute('t') === 's') return texts[Number(value)]
    const format = formats[Number(cell.getAttribute('s') ?? 0)] ?? ''
    if (format.includes('yy')) return formatDate(Date.UTC(1899, 11, 30) + Number(value) * 86_400_000, 'dd/MM/yyyy', 'en-US', 'UTC')
    return format.includes(',') ? Number(value).toLocaleString('en-US') : value
  }

  return all(read('xl/workbook.xml'), 'sheet').map((sheet, index) => {
    const [head, ...rows] = all(read(`xl/worksheets/sheet${index + 1}.xml`), 'row').map(row => all(row, 'c'))
    const columns = head.map(cell => ({
      name: show(cell),
      letter: cell.getAttribute('r')!.replace(/\d/g, ''),
      isNumber: false
    }))
    return {
      name: sheet.getAttribute('name') ?? '',
      columns,
      // Empty cells are not in the file, so each cell goes by the letter of its column
      rows: rows.map(cells => columns.map(column => {
        const cell = cells.find(cell => cell.getAttribute('r')!.replace(/\d/g, '') === column.letter)
        if (cell && cell.getAttribute('t') !== 's') column.isNumber = true
        return cell ? show(cell) : ''
      }))
    }
  })
}
