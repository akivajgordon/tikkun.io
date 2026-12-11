import test from 'ava'
import { loadScroll } from './location.ts'

const loadJson = async (path) =>
  (await import(path, { with: { type: 'json' } })).default

test('the table of contents puts every Torah verse on the line that marks it', async (t) => {
  const resolver = await loadScroll('torah')
  const toc = await loadJson('./data/tables-of-contents/torah.json')

  const listed = new Map()
  for (const [book, chapters] of Object.entries(toc))
    for (const [chapter, verses] of Object.entries(chapters))
      for (const [verse, { p, l }] of Object.entries(verses))
        listed.set(`${book}:${chapter}:${verse}`, `page ${p}, line ${l}`)

  const marked = new Map()
  for (let p = 1; p <= resolver.getPageCount(); p++) {
    const lines = await loadJson(`./data/pages/torah/${p}.json`)
    lines.forEach(({ verses }, index) => {
      for (const { book, chapter, verse } of verses)
        marked.set(
          `${book}:${chapter}:${verse}`,
          `page ${p}, line ${index + 1}`,
        )
    })
  }

  const differences = [...new Set([...listed.keys(), ...marked.keys()])]
    .filter((ref) => listed.get(ref) !== marked.get(ref))
    .map((ref) => ({ ref, listed: listed.get(ref), marked: marked.get(ref) }))
  t.deepEqual(differences, [])
})
