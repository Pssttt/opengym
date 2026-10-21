import { describe, expect, it } from 'vitest'
import { mergeStates, stampEdits } from './sync-merge.js'
import { convertStateUnit } from './units.js'

describe('weight steps across the upstream sync and unit changes', () => {
  it('keeps edits to separate exercises and a removed ladder despite a newer unrelated setting', () => {
    const original = { unit: 'kg', _ts: 1, exSteps: { a: [18, 25, 32], b: [5, 10] } }
    const phone = structuredClone(original)
    phone.exSteps.a = [18, 25, 39]
    stampEdits(original, phone, 10)
    const browser = structuredClone(original)
    browser.exSteps.b = [5, 11]
    stampEdits(original, browser, 20)
    expect(mergeStates(phone, browser).exSteps).toEqual({ a: [18, 25, 39], b: [5, 11] })
    const removed = structuredClone(phone)
    delete removed.exSteps.a
    stampEdits(phone, removed, 30)
    expect(mergeStates(removed, { ...browser, _ts: 100 }).exSteps).toEqual({ b: [5, 11] })
  })

  it('converts the saved ladder without mutating the original backup', () => {
    const state = { unit: 'kg', exSteps: { a: [5, 10, 20] } }
    expect(convertStateUnit(state, 'lb').exSteps.a).toEqual([11, 22, 44])
    expect(state.exSteps.a).toEqual([5, 10, 20])
  })
})
