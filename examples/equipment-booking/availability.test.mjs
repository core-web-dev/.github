import { test } from 'node:test'
import assert from 'node:assert/strict'

// Minutes since midnight, one local day, one kind of equipment.
// A unit returned at 11:00 can be booked again at exactly 11:00.
function available(stock, start, end, reservations) {
  if (![stock, start, end].every(Number.isSafeInteger) ||
      stock < 0 || start < 0 || end > 1440 || start >= end) {
    throw new RangeError('Check stock and requested time')
  }

  const changes = new Map()
  function change(time, delta) {
    changes.set(time, (changes.get(time) ?? 0) + delta)
  }
  for (const [from, to, units] of reservations) {
    if (![from, to, units].every(Number.isSafeInteger) ||
        from < 0 || from >= to || to > 1440 || units <= 0) {
      throw new RangeError('Check reservation time and quantity')
    }
    const a = Math.max(start, from)
    const b = Math.min(end, to)
    if (a >= b) continue
    change(a, units)
    change(b, -units)
  }
  let occupied = 0
  let peak = 0
  for (const time of [...changes.keys()].sort((a, b) => a - b)) {
    occupied += changes.get(time)
    if (occupied > stock) throw new RangeError('Existing reservations exceed stock')
    peak = Math.max(peak, occupied)
  }
  return stock - peak
}

const morning = [600, 660, 2]
const next = [660, 720, 1]
const early = [645, 720, 1]
test('10:00–12:00, consecutive bookings leave one light', () => {
  assert.equal(available(3, 600, 720, [morning, next]), 1)
})
test('moving the second booking to 10:45 leaves no light for the full interval', () => {
  assert.equal(available(3, 600, 720, [morning, early]), 0)
})
test('11:00–12:00, two lights are available', () => {
  assert.equal(available(3, 660, 720, [early, morning]), 2)
})
test('a reservation spanning the requested window counts throughout', () => {
  assert.equal(available(3, 630, 640, [morning]), 1)
})
test('two separate rows for the same equipment both count', () => {
  assert.equal(available(3, 600, 660, [next, next]), 3)
  assert.equal(available(3, 660, 720, [next, next]), 1)
})
test('invalid intervals, quantities and existing shortages are reported', () => {
  assert.throws(() => available(3, 660, 660, []), RangeError)
  assert.throws(() => available(3, 600, 660, [[600, 660, -1]]), RangeError)
  assert.throws(() => available(1, 600, 660, [morning]), RangeError)
})
