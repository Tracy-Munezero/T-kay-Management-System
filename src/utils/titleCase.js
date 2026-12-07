const minorWords = new Set(
  'a an the and or nor but so yet as at by for from in into of on onto per to up via vs versus with without through over than'.split(' '),
)

// Format display labels without changing the values used by filters, forms, or records.
export function titleCase(label) {
  if (typeof label !== 'string') return label
  let first = true

  return label.replace(/[A-Za-z][\w]*(?:[’'][A-Za-z]+)*/g, (word, offset) => {
    const previous = label.slice(0, offset).trimEnd().at(-1)
    const startsSegment = first || previous === '·' || previous === '/' || previous === ':'
    first = false
    if (!startsSegment && minorWords.has(word.toLowerCase())) return word.toLowerCase()
    return word[0].toUpperCase() + word.slice(1)
  })
}
