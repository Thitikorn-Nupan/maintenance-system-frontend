const SIZE = 512

/** The middle of a picture as a small square JPEG. It also leaves out what a camera adds, such as the place. Fails for a file that is no picture */
export async function squarePhoto(file: File): Promise<Blob> {
  const picture = await createImageBitmap(file)
  const side = Math.min(picture.width, picture.height)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const context = canvas.getContext('2d')!
  context.fillStyle = '#fff' // a JPEG has no transparency
  context.fillRect(0, 0, SIZE, SIZE)
  context.imageSmoothingQuality = 'high'
  context.drawImage(picture, (picture.width - side) / 2, (picture.height - side) / 2, side, side, 0, 0, SIZE, SIZE)
  picture.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('No picture')), 'image/jpeg', .88))
}
