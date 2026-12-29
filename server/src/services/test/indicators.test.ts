import { describe, expect, it } from 'vitest'
import { computeSignal } from '../indicators.js'

const older = Array.from({ length: 20 }, () => ({ close: 100, volume: 1000 }))

describe('computeSignal', () => {
  it('tra ve null khi chua du 21 phien', () => {
    expect(computeSignal(older)).toBeNull()
  })

  it('tinh MA20 gom phien moi nhat, khoi luong thi khong', () => {
    const rows = [{ close: 120, volume: 1500 }, ...older]
    expect(computeSignal(rows)).toEqual({ close: 120, ma20: 101, volumeRatio: 1.5, changePct: 20 })
  })
})