import { describe, expect, it, vi } from 'vitest'

const version = { current: '' }
vi.mock('./support', () => ({
  conformanceWallet: () => ({ getVersion: async () => ({ version: version.current }) })
}))

const { conformanceGetVersion } = await import('./get-version')
const runner = { log: vi.fn() }

describe('getVersion conformance', () => {
  it.each([
    'wallet-brc100-1.0.0',
    'example-1.2.3',
    // BRC-263 capability flags after "~", still within 30 bytes
    'bsvwt-1.0.0~I',
    'bsvwt-1.0.0~J',
    'abcdefghijkl-10.20.30~________'
  ])('accepts %s', async v => {
    version.current = v
    await expect(conformanceGetVersion(runner)).resolves.toBeUndefined()
  })

  it.each([
    // BRC-205 attributes take the string past 30 bytes
    'wallet-brc100-1.0.0; brc177-nosend=2;',
    'example-1.2.3~',
    'example-1.2.3~e.',
    'example-1.2.3-beta',
    '1.0.0',
    'abcdefghijkl-10.20.30~_________'
  ])('rejects %s', async v => {
    version.current = v
    await expect(conformanceGetVersion(runner)).rejects.toThrow('vendor-major.minor.patch[~flags]')
  })
})
