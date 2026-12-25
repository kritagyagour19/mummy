import { contains, detectRooms, type Label, type Region } from './plan'

export type Scan = {
  source: string
  regions: Region[]
  labels: Label[]
  state: 'reading' | 'ready' | 'manual' | 'failed'
}

function raster(image: HTMLImageElement, limit: number) {
  const scale = Math.min(2, limit / Math.max(image.naturalWidth, image.naturalHeight))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  return { ctx, canvas }
}

// Never send a floor plan or its recognised text to a service.
async function readLabels(canvas: HTMLCanvasElement, regions: Region[], signal: AbortSignal) {
  const { createWorker, PSM, OEM } = await import('tesseract.js')
  signal.throwIfAborted()
  const base = new URL('./ocr/', document.baseURI).href
  let fail: (reason: unknown) => void
  const failure = new Promise<never>((_, reject) => {
    fail = reject
  })
  const init = createWorker('eng+hin', OEM.LSTM_ONLY, {
    workerPath: base + 'worker.min.js',
    workerBlobURL: false,
    corePath: base + 'core.wasm.js',
    langPath: base,
    cacheMethod: 'none',
    errorHandler: (err: unknown) => fail(err),
  })
  const timer = window.setTimeout(() => fail(new Error('Label scan timed out')), 45000)
  const abort = () => fail(signal.reason)
  signal.addEventListener('abort', abort)
  try {
    const worker = await Promise.race([init, failure])
    await Promise.race([
      worker.setParameters({ tessedit_pageseg_mode: PSM.SPARSE_TEXT, user_defined_dpi: '150' }),
      failure,
    ])
    const { data } = await Promise.race([worker.recognize(canvas, {}, { blocks: true }), failure])
    const labels: Label[] = []
    for (const block of data.blocks ?? [])
      for (const paragraph of block.paragraphs)
        for (const line of paragraph.lines) {
          if (line.confidence < 40) continue
          const { x0, x1, y0, y1 } = line.bbox
          labels.push({
            text: line.text.trim(),
            at: { x: (x0 + x1) / 2 / canvas.width, y: (y0 + y1) / 2 / canvas.height },
          })
        }
    // Sparse text may miss a short label. Retry a bounded number of room
    // interiors as blocks, leaving unrecognised space for manual review.
    const missed = regions
      .filter((r) => !labels.some((l) => contains(r.outline, l.at)) && r.outline.length <= 16)
      .slice(0, 10)
    if (missed.length)
      await Promise.race([worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK }), failure])
    for (const room of missed) {
      const xs = room.outline.map((p) => p.x * canvas.width),
        ys = room.outline.map((p) => p.y * canvas.height)
      const left = Math.ceil(Math.min(...xs)) + 6,
        top = Math.ceil(Math.min(...ys)) + 6
      const width = Math.floor(Math.max(...xs)) - left - 6,
        height = Math.floor(Math.max(...ys)) - top - 6
      if (width < 40 || height < 25) continue
      const rectangle = { top, left, width, height }
      const { data } = await Promise.race([
        worker.recognize(canvas, { rectangle }, { blocks: true }),
        failure,
      ])
      for (const block of data.blocks ?? [])
        for (const paragraph of block.paragraphs)
          for (const line of paragraph.lines) {
            if (line.confidence < 55) continue
            const { x0, x1, y0, y1 } = line.bbox
            const at = { x: (x0 + x1) / 2 / canvas.width, y: (y0 + y1) / 2 / canvas.height }
            if (contains(room.outline, at)) labels.push({ at, text: line.text.trim() })
          }
    }
    return labels
  } finally {
    clearTimeout(timer)
    signal.removeEventListener('abort', abort)
    void init.then((worker) => worker.terminate()).catch(() => {})
  }
}

export async function scanPlan(source: string, signal: AbortSignal, update: (scan: Scan) => void) {
  const image = new Image()
  image.src = source
  let regions: Region[] = []
  try {
    await image.decode()
    if (signal.aborted) return
    const { ctx, canvas } = raster(image, 850)
    const { width, height } = canvas
    regions = detectRooms(ctx.getImageData(0, 0, width, height).data, width, height)
    if (signal.aborted) return
    update({ source, regions, labels: [], state: 'reading' })
    const labels = await readLabels(raster(image, 1800).canvas, regions, signal)
    if (!signal.aborted) update({ source, regions, labels, state: 'ready' })
  } catch {
    if (!signal.aborted) update({ source, regions, labels: [], state: regions.length ? 'manual' : 'failed' })
  }
}
