import sharp from 'sharp'
import { mkdirSync } from 'node:fs'
import { basename } from 'node:path'

const [file, outDir = '_audit/slice', sliceH = '1400'] = process.argv.slice(2)
const h = Number(sliceH)
mkdirSync(outDir, { recursive: true })
const img = sharp(file)
const { width, height } = await img.metadata()
const name = basename(file, '.png')
let i = 0
for (let y = 0; y < height; y += h) {
  const hh = Math.min(h, height - y)
  await sharp(file)
    .extract({ left: 0, top: y, width, height: hh })
    .resize({ width: 1100 })
    .toFile(`${outDir}/${name}-${String(++i).padStart(2, '0')}.png`)
}
console.log(name, i, 'slices', width + 'x' + height)
