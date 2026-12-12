import sharp from 'sharp'
for (const size of [192, 512]) {
  const mark = await sharp('public/crab.svg', { density: 900 })
    .resize(Math.round(size * 0.72))
    .png()
    .toBuffer()
  await sharp({ create: { width: size, height: size, channels: 3, background: '#fff2d9' } })
    .composite([{ input: mark }])
    .png()
    .toFile('public/icon-' + size + '.png')
}
