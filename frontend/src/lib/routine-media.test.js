import { afterEach, describe, expect, it, vi } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { execFileSync } from 'node:child_process'
import media from './routine-media.json'

afterEach(() => { vi.unstubAllEnvs(); vi.resetModules() })

describe('personal APK exercise demos', () => {
  it('overrides matching male demos only, retaining female drawings and standard builds', async () => {
    const ex = { id: '0025', img: '0025.webp', gif: '0025.mp4', fv: '9025' }
    let lib = await import('./exercises.js')
    expect(lib.gifSrc(ex, 'male')).toBe('exercise-media/clip/0025.mp4')
    vi.stubEnv('VITE_ROUTINE_MEDIA', '1'); vi.resetModules()
    lib = await import('./exercises.js')
    expect(lib.gifSrc(ex, 'male')).toBe('exercise-hd/0025.mp4')
    expect(lib.imgSrc(ex, 'male')).toBe('exercise-hd/0025.jpg')
    expect(lib.gifSrc(ex, 'female')).toBe('exercise-media/clip/9025.mp4')
    expect(lib.imgSrc(ex, 'female')).toBe('exercise-media/still/9025.webp')
  })

  it('retains routine fallback animations and shows stills for other exercises', async () => {
    vi.stubEnv('VITE_ROUTINE_MEDIA', '1')
    const { gifSrc, EXIDX } = await import('./exercises.js')
    expect(gifSrc(EXIDX['0027'], 'male')).toBe('exercise-media/clip/0027.mp4')
    expect(gifSrc(EXIDX['0001'], 'male')).toBe('exercise-media/still/0001.webp')
    expect(media.routineIds).toHaveLength(18)
    expect(new Set(media.routineIds).size).toBe(18)
    expect(media.routineIds.every(id => EXIDX[id])).toBe(true)
  })

  it('ships licensed, credited files for every override', async () => {
    const { EXIDX } = await import('./exercises.js')
    const dir = path.resolve('public/exercise-hd')
    const credits = fs.readFileSync(path.join(dir, 'CREDITS.html'), 'utf8')
    for (const [id, video] of Object.entries(media.videos)) {
      expect(media.routineIds).toContain(id)
      expect(EXIDX[id]).toBeDefined()
      expect(video.license).toBe('CC-BY-SA-4.0')
      expect(video.author).toBe('Goulart')
      expect(video.source).toMatch(/^https:\/\/wger.de\/media\/exercise-video\//)
      expect(credits).toContain(video.source)
      for (const ext of ['mp4', 'jpg']) expect(fs.statSync(path.join(dir, id + '.' + ext)).size).toBeGreaterThan(1000)
    }
  })

  it('stages only routine fallback clips, including both figure variants', async () => {
    const { EXDB } = await import('./exercises-data.js')
    const dest = fs.mkdtempSync(path.join(os.tmpdir(), 'opengym-routine-media-'))
    try {
      execFileSync(process.execPath, ['../scripts/catalogue/stage-media.mjs', dest], {
        env: { ...process.env, VITE_ROUTINE_MEDIA: '1', VITE_CLIP_EXT: '', APP_MEDIA_DIR: '' },
      })
      const expected = [...new Set(EXDB.filter(ex => media.routineIds.includes(ex.id))
        .flatMap(ex => [ex.gif, ...[ex.fv, ex.mv].filter(Boolean).map(id => id + '.mp4')]))].sort()
      expect(fs.readdirSync(path.join(dest, 'exercise-media/clip')).sort()).toEqual(expected)
      expect(fs.readdirSync(path.join(dest, 'exercise-media/still')).length).toBeGreaterThan(6000)
      expect(fs.existsSync(path.join(dest, 'exercise-media/NOTICE.md'))).toBe(true)
    } finally { fs.rmSync(dest, { recursive: true, force: true }) }
  }, 30000)
})
