import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { generateDesignForSite } from '../engine.mjs'
import { existsSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'

const testDir = join(process.cwd(), 'out', 'design-test')

describe('auto-design engine', () => {
  it('generates unique design per category', () => {
    const d1 = generateDesignForSite('pet-supplies', 0, 'S1', 'Pet Store', join(testDir, 's1'))
    const d2 = generateDesignForSite('home-fragrance', 0, 'S2', 'Fragrance Store', join(testDir, 's2'))
    assert.notEqual(d1.palette.tokens['--primary'], d2.palette.tokens['--primary'])
    assert.notEqual(d1.fonts.display, d2.fonts.display)
  })

  it('generates different designs within same category', () => {
    const d1 = generateDesignForSite('health-supplements', 0, 'S1', 'Fit1', join(testDir, 'fit1'))
    const d2 = generateDesignForSite('health-supplements', 1, 'S2', 'Fit2', join(testDir, 'fit2'))
    assert.notEqual(d1.palette.tokens['--primary'], d2.palette.tokens['--primary'])
  })

  it('creates DESIGN_SYSTEM.md and color-tokens.css', () => {
    generateDesignForSite('home-decor', 0, 'S3', 'Decor', join(testDir, 'decor'))
    assert.ok(existsSync(join(testDir, 'decor', 'DESIGN_SYSTEM.md')))
    assert.ok(existsSync(join(testDir, 'decor', 'color-tokens.css')))
  })
})
