import test from 'ava'
import { loadScroll } from './location.ts'

const loadPage = async (pageNumber) =>
  (
    await import(`./data/pages/torah/${pageNumber}.json`, {
      with: { type: 'json' },
    })
  ).default

const isBlank = (line) => line.text.flat().every((fragment) => fragment === '')

// The column of the Song at the Sea, with the lines where Exodus 15:1 and
// Exodus 15:20 begin.
const songColumn = async () => {
  const resolver = await loadScroll('torah')
  const at = (c, v) =>
    resolver.physicalLocationFromRef({ b: 2, c, v, scroll: 'torah' })
  const song = at(15, 1)
  const afterSong = at(15, 20)
  if (afterSong.pageNumber !== song.pageNumber)
    throw new Error('Exodus 15:1 and 15:20 are expected on the same column')
  return {
    lines: await loadPage(song.pageNumber),
    first: song.lineNumber,
    next: afterSong.lineNumber,
  }
}

test('the column of the Song at the Sea has 42 lines', async (t) => {
  const { lines } = await songColumn()
  t.is(lines.length, 42)
})

test('one blank line comes before the Song at the Sea and one after it', async (t) => {
  const { lines, first, next } = await songColumn()
  t.true(isBlank(lines[first - 2]), 'the line above Exodus 15:1 is blank')
  t.false(isBlank(lines[first - 3]), 'the line above that one is not')
  t.true(isBlank(lines[next - 2]), 'the line above Exodus 15:20 is blank')
  t.false(isBlank(lines[next - 3]), 'the line above that one is not')
})

test("after its first line, the song's lines alternate between three fragments and two", async (t) => {
  const { lines, first, next } = await songColumn()
  const song = lines.slice(first - 1, next - 1).filter((line) => !isBlank(line))
  t.is(song.length, 30)
  const rest = song.slice(1)
  t.deepEqual(
    rest.map((line) => line.text[0].length),
    rest.map((_, index) => (index % 2 === 0 ? 3 : 2)),
  )
})
