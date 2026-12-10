import test from 'ava'
import { loadScroll } from './location.ts'
import textFilter from './text-filter.ts'

const loadPage = async (pageNumber) =>
  (
    await import(`./data/pages/torah/${pageNumber}.json`, {
      with: { type: 'json' },
    })
  ).default

const SOF_PASUQ = String.fromCodePoint(0x05c3) // HEBREW PUNCTUATION SOF PASUQ
const MAQAF = String.fromCodePoint(0x05be) // HEBREW PUNCTUATION MAQAF
const METEG = String.fromCodePoint(0x05bd) // HEBREW POINT METEG
const TIPEHA = String.fromCodePoint(0x0596) // HEBREW ACCENT TIPEHA
const ALEF = String.fromCodePoint(0x05d0) // HEBREW LETTER ALEF
const TAV = String.fromCodePoint(0x05ea) // HEBREW LETTER TAV
const ETNAHTA = String.fromCodePoint(0x0591) // HEBREW ACCENT ETNAHTA
const ZINOR = String.fromCodePoint(0x05ae) // HEBREW ACCENT ZINOR

// The atom, the text between spaces and maqaf marks, that each sof pasuq follows
const atomsBeforeSofPasuq = (text) =>
  text
    .split(SOF_PASUQ)
    .slice(0, -1)
    .map((before) => before.split(' ').at(-1).split(MAQAF).at(-1))

// The atom that ends a chanted verse has silluq, written as a meteg. The only
// accent it may also have is a mayela, written as a tipeha on an earlier
// letter than the silluq's.
const endsChantedVerse = (atom) => {
  let letters = 0
  let silluq
  const accents = []
  for (const c of atom) {
    if (c >= ALEF && c <= TAV) letters++
    else if (c === METEG) silluq = letters
    else if (c >= ETNAHTA && c <= ZINOR) accents.push({ c, letter: letters })
  }
  return (
    silluq !== undefined &&
    accents.every(({ c, letter }) => c === TIPEHA && letter < silluq)
  )
}

// The annotated view shows a ketiv's qere, so the qere is what is checked.
test('the atom before each sof pasuq has silluq and no accent but a mayela', async (t) => {
  const resolver = await loadScroll('torah')
  const found = []
  for (let p = 1; p <= resolver.getPageCount(); p++) {
    const lines = await loadPage(p)
    lines.forEach((line, index) => {
      for (const fragment of line.text.flat()) {
        const annotated = textFilter({ text: fragment, annotated: true })
        for (const atom of atomsBeforeSofPasuq(annotated))
          if (!endsChantedVerse(atom))
            found.push(`page ${p}, line ${index + 1}`)
      }
    })
  }
  t.deepEqual(found, [])
})
