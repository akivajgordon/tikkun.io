import test from 'ava'
import { loadScroll } from './location.ts'

const loadPage = async (pageNumber) =>
  (
    await import(`./data/pages/torah/${pageNumber}.json`, {
      with: { type: 'json' },
    })
  ).default

const MAQAF = String.fromCodePoint(0x05be) // HEBREW PUNCTUATION MAQAF

// A maqaf joins two words into one; a space after it would split them again.
test('no maqaf in the Torah is followed by a space', async (t) => {
  const resolver = await loadScroll('torah')
  const found = []
  for (let p = 1; p <= resolver.getPageCount(); p++) {
    const lines = await loadPage(p)
    lines.forEach((line, index) => {
      if (line.text.flat().some((fragment) => fragment.includes(`${MAQAF} `)))
        found.push(`page ${p}, line ${index + 1}`)
    })
  }
  t.deepEqual(found, [])
})
