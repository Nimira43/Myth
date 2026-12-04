// Project storage: every zone's levels live in one project object, autosaved
// to localStorage and exportable as a single JSON file (myth-levels.json).
// Drop an exported file into src/levels/starter.json to make it the default.

import { ZONES } from './zones.js'
import { normaliseLevel, blankLevel } from './level.js'
import starter from './levels/starter.json'

const KEY = 'myth.project.v1'

export function normaliseProject(raw) {
  const project = { version: 1, starterVersion: raw?.starterVersion ?? 1, zones: {} }
  for (const z of ZONES) {
    const levels = raw?.zones?.[z.id]
    project.zones[z.id] =
      Array.isArray(levels) && levels.length ? levels.map(normaliseLevel) : [blankLevel(`${z.name} 1`)]
  }
  return project
}

/**
 * When the starter set gains new levels (starter.json's starterVersion goes
 * up), add any that a saved project doesn't have yet, matched by name, at
 * their starter position. Nothing the user made or edited is touched.
 */
function mergeNewStarterLevels(project) {
  const target = starter.starterVersion ?? 1
  if ((project.starterVersion ?? 1) >= target) return project
  for (const [zoneId, levels] of Object.entries(starter.zones ?? {})) {
    const mine = project.zones[zoneId]
    if (!mine) continue
    // an untouched blank level the editor made for an empty zone gives way to the real ones
    for (let i = mine.length - 1; i >= 0; i--) {
      const m = mine[i]
      const blank = normaliseLevel(blankLevel(m.name))
      if (
        JSON.stringify(m.tiles) === JSON.stringify(blank.tiles) &&
        JSON.stringify(m.entities) === JSON.stringify(blank.entities)
      )
        mine.splice(i, 1)
    }
    // starter levels that have been replaced by others are taken out
    for (const name of starter.retired?.[zoneId] ?? []) {
      const at = mine.findIndex((m) => m.name === name)
      if (at >= 0) mine.splice(at, 1)
    }
    levels.forEach((lvl, i) => {
      const at = mine.findIndex((m) => m.name === lvl.name)
      if (at < 0) mine.splice(Math.min(i, mine.length), 0, normaliseLevel(lvl))
      // a starter level that has been revised (a higher rev) replaces the saved copy
      else if ((lvl.rev ?? 1) > (mine[at].rev ?? 1)) mine[at] = normaliseLevel(lvl)
    })
  }
  project.starterVersion = target
  return project
}

export function loadProject() {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved) return mergeNewStarterLevels(normaliseProject(JSON.parse(saved)))
  } catch (err) {
    console.warn('Could not read saved project, using starter levels', err)
  }
  return normaliseProject(starter)
}

export function saveProject(project) {
  try {
    localStorage.setItem(KEY, JSON.stringify(project))
    return true
  } catch (err) {
    console.error('Save failed', err)
    return false
  }
}

export function resetProject() {
  localStorage.removeItem(KEY)
  return normaliseProject(starter)
}

export function downloadJSON(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

/** Opens a file picker; resolves with parsed JSON. */
export function pickJSONFile() {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'application/json,.json'
    input.onchange = async () => {
      try {
        const text = await input.files[0].text()
        resolve(JSON.parse(text))
      } catch (err) {
        reject(err)
      }
    }
    input.click()
  })
}
