import { gunzipSync, gzipSync } from 'node:zlib'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import type { Plugin } from 'vite'

// The OCR worker expects fixed filenames. Serve the same closed list of
// assets during development and from the static build, including subpaths.
export function planAssets(): Plugin {
  const locate = createRequire(import.meta.url).resolve
  const files = new Map([
    ['worker.min.js', locate('tesseract.js/dist/worker.min.js')],
    ['worker.min.js.LICENSE.txt', locate('tesseract.js/dist/worker.min.js.LICENSE.txt')],
    ['core.wasm.js', locate('tesseract.js-core/tesseract-core-lstm.wasm.js')],
    ['core.LICENSE.txt', locate('tesseract.js-core/LICENSE')],
    ...['eng', 'hin'].map(
      (lang) =>
        [
          lang + '.traineddata.gz',
          locate('@tesseract.js-data/' + lang + '/4.0.0_best_int/' + lang + '.traineddata.gz'),
        ] as const,
    ),
  ])
  function asset(name: string, path: string) {
    const file = readFileSync(path)
    if (name !== 'hin.traineddata.gz') return file
    // Tesseract 7 removed two legacy switches in this pack's text header.
    // Comment those lines in the served copy without shifting binary offsets.
    const data = gunzipSync(file)
    const header = data.subarray(0, 1024)
    for (const line of ['classify_misfit_junk_penalty 0.125', 'merge_fragments_in_matrix F']) {
      const start = header.indexOf('\n' + line + '\n')
      if (start >= 0) header[start + 1] = 35
    }
    return gzipSync(data)
  }
  return {
    name: 'plan-ocr-assets',
    configureServer(server) {
      server.middlewares.use('/ocr', (req, res, next) => {
        const name = req.url?.slice(1).split('?')[0] ?? ''
        const file = files.get(name)
        if (!file) return next()
        res.setHeader(
          'Content-Type',
          name.endsWith('.js')
            ? 'text/javascript'
            : name.endsWith('.txt')
              ? 'text/plain'
              : 'application/gzip',
        )
        res.end(asset(name, file))
      })
    },
    generateBundle() {
      for (const [name, file] of files)
        this.emitFile({ type: 'asset', fileName: 'ocr/' + name, source: asset(name, file) })
    },
  }
}
