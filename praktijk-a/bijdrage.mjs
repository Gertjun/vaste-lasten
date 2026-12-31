// Losse rekenproeven in centen. Geen opslagcontract.
function check(ok) { if (!ok) throw new RangeError('Controleer de proefinvoer') }
function amount(x) { check(Number.isSafeInteger(x) && x >= 0); return x }

export function preview({regular, received, paid, percent, includeExtra = false}) {
  amount(received)
  amount(paid)
  check(typeof includeExtra === 'boolean')
  const cash = received - paid
  if (regular !== null) check(amount(regular) <= received)
  if (percent !== null) check(amount(percent) <= 100)
  if (regular === null || percent === null)
    return {cash, expected:null, room:null, open:null, excess:null}
  const product = amount(regular * percent)
  check(product % 100 === 0) // geen aanname over afronding van delen van centen
  const expected = product / 100
  return {cash, expected, room:(includeExtra ? received : regular) - expected,
    open:Math.max(0, expected-paid), excess:Math.max(0, paid-expected)}
}

// Chronologische, reeds bewezen toewijzingen. Maanden binnen één proefjaar.
export function status(entries, target, cutoff) {
  const month = x => check(Number.isInteger(x) && x >= 1 && x <= 12)
  month(target); month(cutoff)
  const balances = new Map(), ids = new Set()
  let bank = 0, assigned = 0, credit = 0, previous = 0
  for (const {id,posted,to,cents,reverses} of entries) {
    month(posted)
    check(posted >= previous)
    previous = posted
    if (posted > cutoff) continue
    check(typeof id === 'string' && id.trim() && !ids.has(id))
    ids.add(id)
    if (to !== null) month(to)
    check(amount(cents) > 0)
    if (reverses !== undefined) {
      const source = balances.get(reverses)
      check(source && source.to === to && source.left >= cents)
      source.left -= cents
    } else balances.set(id,{to,left:cents})
    const delta = reverses === undefined ? cents : -cents
    if (posted === target) bank -= delta
    if (to === target) assigned += delta
    if (to === null) credit += delta
    check(Number.isSafeInteger(bank)); amount(assigned); amount(credit)
  }
  return {bank,assigned,credit}
}
