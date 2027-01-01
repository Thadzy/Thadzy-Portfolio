const files = import.meta.glob<string>('../media/*.{png,jpg,jpeg,webp,avif,gif,mp4,webm}', {
  eager: true,
  query: '?url',
  import: 'default',
})

// src/media/hexapod-locomotion-1.mp4 becomes the first picture of the project "hexapod-locomotion".
export function findMedia(slug: string, number: number) {
  const path = Object.keys(files).find((file) => {
    const name = file.split('/').pop()!
    return name.slice(0, name.lastIndexOf('.')) === `${slug}-${number}`
  })
  if (!path) return undefined
  return { url: files[path], isVideo: /\.(mp4|webm)$/.test(path) }
}
