// PDF text extraction in the browser with pdf.js. The file never leaves the device.
// Lazy import keeps the pdf.js worker out of the main bundle. Scanned PDFs have
// no text layer — callers detect that and offer the paste-text fallback.
export async function extractPdfText(file, maxPages = 60) {
  const pdfjs = await import('pdfjs-dist')
  const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl
  const buf = await file.arrayBuffer()
  const pdf = await pdfjs.getDocument({ data: buf }).promise
  const pages = Math.min(pdf.numPages, maxPages)
  let text = ''
  for (let i = 1; i <= pages; i++) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    text += content.items.map((it) => it.str || '').join(' ') + '\n'
  }
  return { text: text.trim(), pages: pdf.numPages, usedPages: pages, scanned: text.trim().length < 50 }
}
