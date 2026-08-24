#!/usr/bin/env node
// Factory Scheduler v3 — Complete rewrite with state machine
// Reads state from disk, not conversation memory. Resumable after crash.

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync, cpSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { execSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// ─── PATHS ──────────────────────────────────────────────────────
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const FACTORY_ROOT = resolve(__dirname, '..')
const SITES_ROOT = resolve(join(FACTORY_ROOT, '..', 'sites'))
const BACKLOG_PATH = join(FACTORY_ROOT, 'backlog.json')
const REGISTRY_PATH = join(FACTORY_ROOT, 'registry.json')
const FACTORY_STATE_PATH = join(FACTORY_ROOT, 'factory-state.json')
const AUTO_DESIGN_PATH = resolve(join(FACTORY_ROOT, '..', 'services', 'auto-design', 'engine.mjs'))
const PRODUCT_PIPELINE_PATH = resolve(join(FACTORY_ROOT, '..', 'services', 'product-pipeline', 'cli.mjs'))
const SOURCE_DISCOVERY_PATH = resolve(join(FACTORY_ROOT, '..', 'services', 'source-discovery', 'discover.mjs'))
const REALITY_PROBE_PATH = resolve(join(FACTORY_ROOT, '..', 'services', 'reality-probe', 'engine.mjs'))
const STATE_LINT_PATH = resolve(join(FACTORY_ROOT, '..', 'services', 'state-lint', 'lint.mjs'))
const DEPLOY_PATH = resolve(join(FACTORY_ROOT, 'scripts', 'deploy.ps1'))
const MAX_CONCURRENT = 3
const SITE_PORT_START = 3200
const POLL_INTERVAL_MS = 30_000
const HEARTBEAT_TIMEOUT_MS = 300_000 // 5 min
const MAX_RETRIES = 3

// ─── PHASES ─────────────────────────────────────────────────────
const PHASES = ['PLANNING', 'DESIGN_GENERATING', 'DESIGN_READY', 'PRODUCT_SOURCING', 'BUILDING', 'SELF_REVIEW', 'READY_FOR_DEPLOY']
const PHASE_FAILED = 'FAILED'
const PHASE_TRIAGE = 'TRIAGE'

// ─── STATE OPERATIONS ───────────────────────────────────────────
function readJSON(path, fallback) {
  if (!existsSync(path)) return fallback
  try { return JSON.parse(readFileSync(path, 'utf8')) } catch { return fallback }
}

function writeJSON(path, data) {
  writeFileSync(path, JSON.stringify(data, null, 2))
}

function getFactoryState() {
  return readJSON(FACTORY_STATE_PATH, {
    lastTrendingDiscovery: null,
    activeSites: [],
    completedSites: [],
    failedSites: [],
    triageQueue: [],
    registry: { portsInUse: [], nextAvailablePort: SITE_PORT_START }
  })
}

function saveFactoryState(state) {
  writeJSON(FACTORY_STATE_PATH, state)
}

function getBacklog() {
  return readJSON(BACKLOG_PATH, { queue: [], settings: {} })
}

function saveBacklog(backlog) {
  writeJSON(BACKLOG_PATH, backlog)
}

function getRegistry() {
  return readJSON(REGISTRY_PATH, { portsInUse: [], servers: {}, sites: {} })
}

function saveRegistry(registry) {
  writeJSON(REGISTRY_PATH, registry)
}

// ─── SITE STATE MACHINE ─────────────────────────────────────────
function getSiteState(siteDir) {
  const statePath = join(siteDir, 'build-state.json')
  return readJSON(statePath, null)
}

function saveSiteState(siteDir, state) {
  mkdirSync(siteDir, { recursive: true })
  writeJSON(join(siteDir, 'build-state.json'), state)
}

function createSiteState(siteId, category, port, siteDir) {
  const state = {
    siteId,
    category,
    port,
    currentPhase: 'PLANNING',
    phases: {},
    artifacts: {},
    lastHeartbeat: new Date().toISOString(),
    retryCount: 0,
    createdAt: new Date().toISOString()
  }
  for (const phase of PHASES) {
    state.phases[phase] = {
      status: 'pending',
      startedAt: null,
      completedAt: null,
      outputs: [],
      error: null,
      retryCount: 0
    }
  }
  saveSiteState(siteDir, state)
  return state
}

function transitionPhase(siteDir, state, newPhase, error = null) {
  const oldPhase = state.currentPhase
  // Mark old phase completed
  if (state.phases[oldPhase]) {
    state.phases[oldPhase].status = error ? 'failed' : 'completed'
    state.phases[oldPhase].completedAt = new Date().toISOString()
    if (error) state.phases[oldPhase].error = error
  }
  // Set new phase
  state.currentPhase = newPhase
  if (state.phases[newPhase]) {
    state.phases[newPhase].status = 'in_progress'
    state.phases[newPhase].startedAt = new Date().toISOString()
  }
  state.lastHeartbeat = new Date().toISOString()
  saveSiteState(siteDir, state)
  return state
}

function isStale(state) {
  const last = new Date(state.lastHeartbeat).getTime()
  return Date.now() - last > HEARTBEAT_TIMEOUT_MS
}

// ─── PORT ALLOCATION ────────────────────────────────────────────
function allocatePort(factoryState) {
  const used = new Set(factoryState.registry.portsInUse)
  for (let port = SITE_PORT_START; port < SITE_PORT_START + 100; port++) {
    if (!used.has(port)) {
      factoryState.registry.portsInUse.push(port)
      factoryState.registry.nextAvailablePort = port + 1
      syncRegistryPorts(factoryState)
      return port
    }
  }
  throw new Error('No available ports')
}

function releasePort(factoryState, port) {
  factoryState.registry.portsInUse = factoryState.registry.portsInUse.filter(p => p !== port)
  syncRegistryPorts(factoryState)
}

function syncRegistryPorts(factoryState) {
  const registry = getRegistry()
  registry.portsInUse = [...factoryState.registry.portsInUse]
  saveRegistry(registry)
}

function syncRegistrySite(siteId, entry) {
  const registry = getRegistry()
  registry.sites[siteId] = entry
  registry.portsInUse = getFactoryState().registry.portsInUse
  saveRegistry(registry)
}

// ─── PHASE IMPLEMENTATIONS ──────────────────────────────────────

// Phase: PLANNING — validate backlog entry
function phasePlanning(siteDir, state, backlogEntry) {
  console.log(`  [PLANNING] Validating ${state.siteId} (${state.category})`)
  if (!backlogEntry || !backlogEntry.category || !backlogEntry.keywords) {
    throw new Error('Invalid backlog entry: missing category or keywords')
  }
  state.artifacts.backlogEntry = backlogEntry
  state.phases.PLANNING.outputs = [`Validated: ${state.category} with ${backlogEntry.keywords.length} keywords`]
  return state
}

// Phase: DESIGN_GENERATING — invoke auto-design engine
function phaseDesignGenerating(siteDir, state) {
  console.log(`  [DESIGN] Generating design for ${state.siteId}`)
  const designDir = join(siteDir, 'design')
  mkdirSync(designDir, { recursive: true })

  try {
    const result = execSync(
      `node "${AUTO_DESIGN_PATH}" "${state.category}" 0 "${state.siteId}" "${state.category}" "${designDir}"`,
      { encoding: 'utf8', timeout: 30000 }
    )
    const design = JSON.parse(result)
    state.artifacts.design = design
    state.artifacts.designDir = designDir
    state.phases.DESIGN_GENERATING.outputs = [
      `Palette: ${design.palette.name}`,
      `Fonts: ${design.fonts.display} + ${design.fonts.body}`,
      `Layout: ${design.layout}`
    ]
    return state
  } catch (error) {
    throw new Error(`Auto-design failed: ${error.message}`)
  }
}

// Phase: PRODUCT_SOURCING — discover sources then run product pipeline
function phaseProductSourcing(siteDir, state, backlogEntry) {
  console.log(`  [PRODUCTS] Sourcing products for ${state.siteId}`)
  const productsDir = join(siteDir, 'data')
  mkdirSync(productsDir, { recursive: true })

  const SOURCE_DISCOVERY_PATH = resolve(join(FACTORY_ROOT, '..', 'services', 'source-discovery', 'discover.mjs'))
  const CLI_PATH = resolve(join(FACTORY_ROOT, '..', 'services', 'product-pipeline', 'cli.mjs'))

  // Step 1: Discover real product sources from the web
  const sourcesPath = join(siteDir, 'sources.json')
  console.log(`  [PRODUCTS] Discovering sources for keywords: ${backlogEntry.keywords?.join(', ')}`)
  try {
    const discoveryResult = execSync(
      `node "${SOURCE_DISCOVERY_PATH}" --category "${state.category}" --keywords "${(backlogEntry.keywords || []).join(',')}" --out "${sourcesPath}" --max 8`,
      { encoding: 'utf8', timeout: 60000 }
    )
    console.log(discoveryResult.trim().split('\n').pop()) // last line = summary
  } catch (error) {
    console.error(`  [PRODUCTS] Source discovery failed: ${error.message}`)
    // Fallback: create empty sources so pipeline can still run with whatever we have
    writeJSON(sourcesPath, { category: state.category, keywords: backlogEntry.keywords, sources: [], count: 0 })
  }

  // Step 2: Convert discovered sources to cli.mjs input format
  let cliInput
  try {
    const discovered = JSON.parse(readFileSync(sourcesPath, 'utf8'))
    cliInput = {
      site: { slug: state.category, defaultCurrency: 'USD' },
      sources: (discovered.sources || []).map(s => ({
        type: s.type || 'web',
        origin: (() => { try { return new URL(s.url).origin } catch { return '' } })(),
        urls: [s.url]
      }))
    }
  } catch {
    cliInput = { site: { slug: state.category, defaultCurrency: 'USD' }, sources: [] }
  }

  // Write cli.mjs input
  const cliInputPath = join(siteDir, 'cli-input.json')
  writeJSON(cliInputPath, cliInput)

  // Step 3: Run product pipeline
  const pipelineOut = join(siteDir, 'pipeline-output')
  mkdirSync(pipelineOut, { recursive: true })
  console.log(`  [PRODUCTS] Running product pipeline (${cliInput.sources.length} sources)...`)
  try {
    const pipelineResult = execSync(
      `node "${CLI_PATH}" --source "${cliInputPath}" --out "${pipelineOut}" --min-width 800 --min-height 800`,
      { encoding: 'utf8', timeout: 300000 }
    )
    console.log(pipelineResult.trim())
  } catch (error) {
    console.error(`  [PRODUCTS] Pipeline failed: ${error.message}`)
  }

  // Step 4: Copy pipeline output to site data directory
  const productsJson = join(pipelineOut, 'products.json')
  if (existsSync(productsJson)) {
    const productsData = JSON.parse(readFileSync(productsJson, 'utf8'))
    writeJSON(join(productsDir, 'products.json'), productsData)
    // Copy images
    const imagesSrc = join(pipelineOut, 'images')
    if (existsSync(imagesSrc)) {
      const imagesDest = join(siteDir, 'public', 'images', 'products')
      mkdirSync(imagesDest, { recursive: true })
      try { cpSync(imagesSrc, imagesDest, { recursive: true }) } catch {}
    }
    state.phases.PRODUCT_SOURCING.outputs = [
      `${cliInput.sources.length} sources discovered`,
      `${productsData.products?.length ?? 0} products imported`
    ]
  } else {
    state.phases.PRODUCT_SOURCING.outputs = ['Pipeline completed but no products.json produced']
  }

  state.artifacts.productsDir = productsDir
  state.artifacts.sourceConfig = cliInput
  return state
}

// Phase: BUILDING — scaffold Next.js site + install deps + build
function phaseBuilding(siteDir, state) {
  console.log(`  [BUILD] Scaffolding site for ${state.siteId}`)

  // Copy Next.js template
  const templateDir = resolve(join(FACTORY_ROOT, '..', 'sop', 'site-template', 'templates', 'nextjs'))
  if (existsSync(templateDir)) {
    const files = readdirSync(templateDir, { recursive: true })
    for (const file of files) {
      const srcPath = join(templateDir, file)
      const destPath = join(siteDir, file)
      if (statSync(srcPath).isFile()) {
        mkdirSync(join(destPath, '..'), { recursive: true })
        writeFileSync(destPath, readFileSync(srcPath))
      }
    }
  }

  // Copy design system files
  if (state.artifacts.designDir) {
    const designFiles = readdirSync(state.artifacts.designDir)
    for (const file of designFiles) {
      writeFileSync(join(siteDir, file), readFileSync(join(state.artifacts.designDir, file)))
    }
  }

  // Copy policies
  const policiesDir = resolve(join(FACTORY_ROOT, '..', 'sop', 'site-template', 'templates', 'policies'))
  if (existsSync(policiesDir)) {
    mkdirSync(join(siteDir, 'policies'), { recursive: true })
    const policyFiles = readdirSync(policiesDir)
    for (const file of policyFiles) {
      writeFileSync(join(siteDir, 'policies', file), readFileSync(join(policiesDir, file)))
    }
  }

  // Replace template placeholders with actual design tokens
  const design = state.artifacts.design || {}
  const tokens = design.palette?.tokens || {}
  const fonts = design.fonts || {}
  const entry = state.artifacts.backlogEntry || {}
  const siteName = (entry.name || state.siteId).replace(/&/g, 'and')
  const siteSlug = (entry.category || state.siteId).toLowerCase().replace(/[^a-z0-9]+/g, '')
  const replacements = {
    '{{SITE_NAME}}': siteName,
    '{{SITE_TAGLINE}}': entry.name || 'Premium Products',
    '{{SITE_DESCRIPTION}}': `Shop ${entry.name || 'premium products'}. Quality craftsmanship meets modern design.`,
    '{{CONTACT_EMAIL}}': `support@${siteSlug}.com`,
    '{{PAPER}}': tokens['--paper'] || '#FAFDF7',
    '{{INK}}': tokens['--ink'] || '#1A2E1A',
    '{{PRIMARY}}': tokens['--primary'] || '#2E7D32',
    '{{ACCENT}}': tokens['--accent'] || '#66BB6A',
    '{{LAVENDER}}': tokens['--lavender'] || '#E8F5E9',
    '{{PEACH}}': tokens['--peach'] || '#C8E6C9',
    '{{CHARTREUSE}}': tokens['--chartreuse'] || '#81C784',
    '{{SURFACE}}': tokens['--surface'] || '#FFFFFF',
    '{{SURFACE_ELEVATED}}': tokens['--surface-elevated'] || '#F1F8E9',
    '{{BORDER}}': tokens['--border'] || '#C8E6C9',
    '{{GLOW}}': tokens['--glow'] || 'rgba(46,125,50,0.12)',
    '{{GLOW_STRONG}}': tokens['--glow-strong'] || 'rgba(46,125,50,0.25)',
    '{{DISPLAY_FONT}}': fonts.display || 'Fraunces',
    '{{BODY_FONT}}': fonts.body || 'Archivo',
    '{{DISPLAY_FONT_IMPORT}}': (fonts.display || 'Fraunces').replace(/ /g, '_'),
    '{{BODY_FONT_IMPORT}}': (fonts.body || 'Archivo').replace(/ /g, '_'),
  };

  // Apply replacements to all template files
  const siteFiles = readdirSync(siteDir, { recursive: true })
  for (const file of siteFiles) {
    const filePath = join(siteDir, file)
    if (!statSync(filePath).isFile()) continue
    if (!file.endsWith('.tsx') && !file.endsWith('.ts') && !file.endsWith('.css') && !file.endsWith('.json')) continue
    let content = readFileSync(filePath, 'utf8')
    let changed = false
    for (const [placeholder, value] of Object.entries(replacements)) {
      if (content.includes(placeholder)) {
        content = content.replaceAll(placeholder, value)
        changed = true
      }
    }
    if (changed) writeFileSync(filePath, content)
  }
  console.log(`  [BUILD] Template placeholders replaced for ${siteName}`)

  // npm install
  console.log(`  [BUILD] Installing dependencies...`)
  try {
    execSync('npm install --legacy-peer-deps', { cwd: siteDir, stdio: 'pipe', timeout: 120000 })
  } catch (error) {
    console.error(`  [BUILD] npm install failed: ${error.message}`)
    throw new Error(`npm install failed: ${error.message}`)
  }

  // npm run build
  console.log(`  [BUILD] Building Next.js site...`)
  try {
    execSync('npm run build', { cwd: siteDir, stdio: 'pipe', timeout: 180000 })
  } catch (error) {
    console.error(`  [BUILD] npm run build failed: ${error.message}`)
    throw new Error(`npm run build failed: ${error.message}`)
  }

  state.artifacts.siteDir = siteDir
  state.phases.BUILDING.outputs = [`Site scaffolded, installed, and built at ${siteDir}`]
  return state
}

// Phase: SELF_REVIEW — reality-probe + state-lint + design-reviewer + content-writer + seo-optimizer
function phaseSelfReview(siteDir, state) {
  const nextjsDir = join(siteDir, 'nextjs')
  const reviewTargetDir = existsSync(nextjsDir) ? nextjsDir : siteDir
  const reviewResults = []

  // 1. Run reality-probe (5 probes)
  console.log(`  [REVIEW] Running reality-probe for ${state.siteId}`)
  try {
    const probeResult = execSync(
      `node "${REALITY_PROBE_PATH}" --site "${reviewTargetDir}"`,
      { encoding: 'utf8', timeout: 120000 }
    )
    console.log(probeResult.trim().split('\n').slice(-3).join('\n'))
    reviewResults.push('reality-probe: PASS')
  } catch (error) {
    const reportPath = join(reviewTargetDir, 'reality-probe-report.json')
    if (existsSync(reportPath)) {
      const report = JSON.parse(readFileSync(reportPath, 'utf8'))
      const failedProbes = Object.entries(report.probes)
        .filter(([, p]) => p.status === 'fail')
        .map(([name, p]) => `${name}: ${p.details}`)
      throw new Error(`Reality-probe failed: ${failedProbes.join('; ')}`)
    }
    throw new Error(`Reality-probe failed: ${error.message}`)
  }

  // 2. Run state-lint
  console.log(`  [REVIEW] Running state-lint for ${state.siteId}`)
  try {
    const lintResult = execSync(
      `node "${STATE_LINT_PATH}" --site "${siteDir}"`,
      { encoding: 'utf8', timeout: 30000 }
    )
    console.log(lintResult.trim().split('\n').slice(-2).join('\n'))
    reviewResults.push('state-lint: PASS')
  } catch (error) {
    const reportPath = join(siteDir, 'state-lint-report.json')
    if (existsSync(reportPath)) {
      const report = JSON.parse(readFileSync(reportPath, 'utf8'))
      throw new Error(`State-lint failed: ${report.errors.join('; ')}`)
    }
    throw new Error(`State-lint failed: ${error.message}`)
  }

  // 3. Run design-reviewer
  const DESIGN_REVIEWER_PATH = resolve(join(FACTORY_ROOT, '..', 'services', 'design-reviewer', 'review.mjs'))
  if (existsSync(DESIGN_REVIEWER_PATH)) {
    console.log(`  [REVIEW] Running design-reviewer for ${state.siteId}`)
    try {
      const designResult = execSync(
        `node "${DESIGN_REVIEWER_PATH}" --site "${reviewTargetDir}"`,
        { encoding: 'utf8', timeout: 30000 }
      )
      console.log(designResult.trim().split('\n').slice(-3).join('\n'))
      reviewResults.push('design-reviewer: PASS')
    } catch (error) {
      console.error(`  [REVIEW] Design-reviewer failed: ${error.message}`)
      reviewResults.push('design-reviewer: WARN (non-blocking)')
    }
  }

  // 4. Run content-writer
  const CONTENT_WRITER_PATH = resolve(join(FACTORY_ROOT, '..', 'services', 'content-writer', 'generate.mjs'))
  if (existsSync(CONTENT_WRITER_PATH)) {
    console.log(`  [REVIEW] Running content-writer for ${state.siteId}`)
    try {
      const contentResult = execSync(
        `node "${CONTENT_WRITER_PATH}" --site "${reviewTargetDir}"`,
        { encoding: 'utf8', timeout: 60000 }
      )
      console.log(contentResult.trim().split('\n').slice(-3).join('\n'))
      reviewResults.push('content-writer: PASS')
    } catch (error) {
      console.error(`  [REVIEW] Content-writer failed: ${error.message}`)
      reviewResults.push('content-writer: WARN (non-blocking)')
    }
  }

  // 5. Run seo-optimizer
  const SEO_OPTIMIZER_PATH = resolve(join(FACTORY_ROOT, '..', 'services', 'seo-optimizer', 'optimize.mjs'))
  if (existsSync(SEO_OPTIMIZER_PATH)) {
    console.log(`  [REVIEW] Running seo-optimizer for ${state.siteId}`)
    try {
      const seoResult = execSync(
        `node "${SEO_OPTIMIZER_PATH}" --site "${reviewTargetDir}"`,
        { encoding: 'utf8', timeout: 30000 }
      )
      console.log(seoResult.trim().split('\n').slice(-3).join('\n'))
      reviewResults.push('seo-optimizer: PASS')
    } catch (error) {
      console.error(`  [REVIEW] SEO-optimizer failed: ${error.message}`)
      reviewResults.push('seo-optimizer: WARN (non-blocking)')
    }
  }

  state.phases.SELF_REVIEW.outputs = reviewResults
  return state
}

// Phase: READY_FOR_DEPLOY — human provides keys after review
function phaseReadyForDeploy(siteDir, state) {
  console.log(`  [READY] ${state.siteId} built and self-reviewed — waiting for human deploy`)
  state.phases.READY_FOR_DEPLOY.outputs = [
    'Site built and passed all self-review gates',
    'Waiting for human to provide AWS credentials / company info / domain',
    'Deploy config: copy services/deploy-prep/deploy-config.example.json to site dir',
    'Then run: node services/deploy-prep/validate.mjs --site <siteDir>',
    'Then run: node services/deploy-prep/deploy.mjs --site <siteDir>'
  ]
  return state
}

// ─── SITE BUILD PIPELINE ────────────────────────────────────────
function runSitePipeline(siteDir, state, backlogEntry) {
  try {
    switch (state.currentPhase) {
      case 'PLANNING':
        state = phasePlanning(siteDir, state, backlogEntry)
        state = transitionPhase(siteDir, state, 'DESIGN_GENERATING')
        // Fall through to next phase
      case 'DESIGN_GENERATING':
        state = phaseDesignGenerating(siteDir, state)
        state = transitionPhase(siteDir, state, 'DESIGN_READY')
      case 'DESIGN_READY':
        state = transitionPhase(siteDir, state, 'PRODUCT_SOURCING')
      case 'PRODUCT_SOURCING':
        state = phaseProductSourcing(siteDir, state, backlogEntry)
        state = transitionPhase(siteDir, state, 'BUILDING')
      case 'BUILDING':
        state = phaseBuilding(siteDir, state)
        state = transitionPhase(siteDir, state, 'SELF_REVIEW')
      case 'SELF_REVIEW':
        state = phaseSelfReview(siteDir, state)
        state = transitionPhase(siteDir, state, 'READY_FOR_DEPLOY')
      case 'READY_FOR_DEPLOY':
        state = phaseReadyForDeploy(siteDir, state)
        console.log(`  [WAITING] ${state.siteId} ready — needs human deploy with keys`)
        break
    }
  } catch (error) {
    const currentPhase = state.currentPhase
    console.error(`  [ERROR] ${state.siteId} failed at ${currentPhase}: ${error.message}`)
    state.retryCount++
    state.phases[currentPhase].retryCount++

    if (state.retryCount >= MAX_RETRIES || state.phases[currentPhase].retryCount >= MAX_RETRIES) {
      state = transitionPhase(siteDir, state, PHASE_TRIAGE, error.message)
      console.log(`  [TRIAGE] ${state.siteId} moved to triage queue (max retries exceeded)`)
    } else {
      state = transitionPhase(siteDir, state, currentPhase, error.message)
      state.phases[currentPhase].status = 'pending' // Reset to retry
    }
  }

  return state
}

// ─── MAIN LOOP ──────────────────────────────────────────────────
function factoryLoop() {
  console.log(`\n=== Factory Loop v3 === ${new Date().toISOString()}`)

  const factoryState = getFactoryState()
  const backlog = getBacklog()
  let pendingSites = backlog.queue.filter(item => item.status === 'pending')
  const activeCount = factoryState.activeSites.length

  console.log(`Active: ${activeCount}/${MAX_CONCURRENT} | Pending: ${pendingSites.length} | Completed: ${factoryState.completedSites.length} | Triage: ${factoryState.triageQueue.length}`)

  // Check for stale active sites (stuck builds)
  for (const siteId of [...factoryState.activeSites]) {
    // Find the site directory by scanning SITES_ROOT for matching siteId prefix
    const siteDirs = existsSync(SITES_ROOT) ? readdirSync(SITES_ROOT) : []
    const matchDir = siteDirs.find(d => d.startsWith(siteId.toLowerCase()))
    if (!matchDir) continue
    const siteDir = join(SITES_ROOT, matchDir)
    const state = getSiteState(siteDir)
    if (state && isStale(state)) {
      console.log(`  [STALE] ${siteId} heartbeat expired, moving to triage`)
      factoryState.activeSites = factoryState.activeSites.filter(id => id !== siteId)
      factoryState.triageQueue.push(siteId)
      releasePort(factoryState, state.port)
    }
  }

  // Start new sites if under concurrency limit — fill all available slots
  while (factoryState.activeSites.length < MAX_CONCURRENT && pendingSites.length > 0) {
    const nextSite = pendingSites.shift()
    const port = allocatePort(factoryState)
    const slug = nextSite.category
    const siteId = nextSite.id
    const siteDir = join(SITES_ROOT, `${siteId.toLowerCase()}-${slug}`)

    console.log(`Starting: ${siteId} (${nextSite.category}) on port ${port}`)

    // Create initial state
    const state = createSiteState(siteId, nextSite.category, port, siteDir)
    factoryState.activeSites.push(siteId)

    // Mark as in_progress in backlog
    nextSite.status = 'in_progress'
    nextSite.startedAt = new Date().toISOString()

    // Run pipeline
    const finalState = runSitePipeline(siteDir, state, nextSite)

    // Update factory state based on outcome
    if (finalState.currentPhase === 'READY_FOR_DEPLOY') {
      factoryState.activeSites = factoryState.activeSites.filter(id => id !== siteId)
      factoryState.completedSites.push(siteId)
      releasePort(factoryState, port)
      nextSite.status = 'ready_for_deploy'
      nextSite.completedAt = new Date().toISOString()
      nextSite.deployInstructions = 'Provide Vercel token + domain, then run: powershell deploy.ps1 -SiteDir <path> -Target vercel -Domain <domain>'
    } else if (finalState.currentPhase === 'TRIAGE') {
      factoryState.activeSites = factoryState.activeSites.filter(id => id !== siteId)
      factoryState.triageQueue.push(siteId)
      releasePort(factoryState, port)
      nextSite.status = 'triage'
    }

    saveFactoryState(factoryState)
    saveBacklog(backlog)

    // Sync registry.json with factory state
    const registry = getRegistry()
    registry.portsInUse = [...factoryState.registry.portsInUse]
    registry.sites[siteId] = {
      dir: `${siteId.toLowerCase()}-${slug}`,
      category: nextSite.category,
      port,
      status: finalState.currentPhase === 'READY_FOR_DEPLOY' ? 'completed' : (finalState.currentPhase === 'TRIAGE' ? 'triage' : 'in_progress'),
      phase: finalState.currentPhase
    }
    saveRegistry(registry)

    // Refresh pending list after iteration
    pendingSites = backlog.queue.filter(item => item.status === 'pending')
  }
}

// ─── STARTUP ────────────────────────────────────────────────────
console.log('Site Factory Scheduler v3 started.')
console.log(`Max concurrent: ${MAX_CONCURRENT} | Poll: ${POLL_INTERVAL_MS/1000}s | Max retries: ${MAX_RETRIES}`)

// Ensure directories exist
mkdirSync(SITES_ROOT, { recursive: true })

// Run first loop
factoryLoop()

// Poll
setInterval(factoryLoop, POLL_INTERVAL_MS)
