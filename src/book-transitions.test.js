import test from 'ava'
import { loadScroll } from './location.ts'

const loadPage = async (pageNumber) =>
  (
    await import(`./data/pages/torah/${pageNumber}.json`, {
      with: { type: 'json' },
    })
  ).default

const isBlank = (line) => line.text.flat().every((fragment) => fragment === '')

const blankLinesAbove = (lines, lineNumber) => {
  let count = 0
  while (count < lineNumber - 1 && isBlank(lines[lineNumber - 2 - count]))
    count++
  return count
}

// Exodus, Leviticus, Numbers and Deuteronomy each begin on the column where
// the book before them ends.
const startsOfLaterBooks = async () => {
  const resolver = await loadScroll('torah')
  return [2, 3, 4, 5].map((b) => ({
    book: b,
    ...resolver.physicalLocationFromRef({ b, c: 1, v: 1, scroll: 'torah' }),
  }))
}

test('four blank lines separate each book of the Torah from the next', async (t) => {
  for (const { book, pageNumber, lineNumber } of await startsOfLaterBooks()) {
    const lines = await loadPage(pageNumber)
    t.is(blankLinesAbove(lines, lineNumber), 4, `before book ${book}`)
  }
})

test('a column where one book ends and the next begins has 42 lines', async (t) => {
  for (const { pageNumber } of await startsOfLaterBooks()) {
    const lines = await loadPage(pageNumber)
    t.is(lines.length, 42, `column ${pageNumber}`)
  }
})
