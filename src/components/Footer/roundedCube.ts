type Vector = [number, number, number]
type Point = [number, number]
type Patch = { points: Vector[]; normal: Vector }

const radius = 0.2
const core = 0.5 - radius
const subdivisions = 9
const nearEdge = Array.from({ length: subdivisions + 1 }, (_, i) => -0.5 + radius * i / subdivisions)
const samples = [...nearEdge, ...nearEdge.toReversed().map((n) => -n)]
const elevation = -35.264 * Math.PI / 180
const cosElevation = Math.cos(elevation)
const sinElevation = Math.sin(elevation)

function roundedVertex(point: Vector) {
  const inner = point.map((n) => Math.max(-core, Math.min(core, n)))
  const delta = point.map((n, axis) => n - inner[axis])
  const length = Math.hypot(...delta)
  const normal = delta.map((n) => n / length) as Vector
  const position = normal.map((n, axis) => inner[axis] + n * radius) as Vector
  return { position, normal }
}

// Project the sides of a box onto a rounded solid. Shared edges are sampled at
// the same positions, and the normals blend continuously into each flat face.
function buildMesh(): Patch[] {
  const mesh: Patch[] = []
  for (const axis of [0, 1, 2]) {
    for (const side of [-0.5, 0.5]) {
      function facePoint(u: number, v: number): Vector {
        const point: Vector = [0, 0, 0]
        point[axis] = side
        point[(axis + 1) % 3] = u
        point[(axis + 2) % 3] = v
        return point
      }

      for (let u = 1; u < samples.length; u += 1) {
        for (let v = 1; v < samples.length; v += 1) {
          const u0 = samples[u - 1]
          const u1 = samples[u]
          const v0 = samples[v - 1]
          const v1 = samples[v]
          mesh.push({
            points: [
              facePoint(u0, v0), facePoint(u1, v0),
              facePoint(u1, v1), facePoint(u0, v1),
            ].map((point) => roundedVertex(point).position),
            normal: roundedVertex(facePoint((u0 + u1) / 2, (v0 + v1) / 2)).normal,
          })
        }
      }
    }
  }
  return mesh
}

let mesh: Patch[] | undefined
const materialColors: Record<'light' | 'dark', Vector> = {
  light: [251, 250, 247],
  dark: [78, 83, 89],
}

export function paintRoundedCube(ctx: CanvasRenderingContext2D, yaw: number, theme: 'light' | 'dark', mark?: HTMLImageElement) {
  const size = ctx.canvas.width
  const scale = size / 1.8
  const center = size / 2
  const angle = (45 + yaw) * Math.PI / 180
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)

  function project([x, y, z]: Vector): Point {
    const depth = z * cos - x * sin
    return [center + (x * cos + z * sin) * scale, center + (y * cosElevation - depth * sinElevation) * scale]
  }

  ctx.clearRect(0, 0, size, size)
  const paths = new Map<number, Path2D>()
  mesh ??= buildMesh()

  for (const { points, normal: [x, y, z] } of mesh) {
    const depth = z * cos - x * sin
    const nz = y * sinElevation + depth * cosElevation
    if (nz <= 0) continue

    const nx = x * cos + z * sin
    const ny = y * cosElevation - depth * sinElevation
    const diffuse = Math.max(0, -0.35 * nx - 0.74 * ny + 0.58 * nz)
    const rim = (1 - nz) ** 2
    const shade = Math.round((0.72 + 0.26 * diffuse + 0.105 * rim) * 120)
    let path = paths.get(shade)
    if (!path) {
      path = new Path2D()
      paths.set(shade, path)
    }
    const [first, ...rest] = points.map(project)
    path.moveTo(...first)
    for (const point of rest) path.lineTo(...point)
    path.closePath()
  }

  ctx.lineWidth = Math.max(0.75, size / 350)
  ctx.lineJoin = 'round'
  for (const [shade, path] of paths) {
    const color = `rgb(${materialColors[theme].map((channel) => Math.round(channel * shade / 120)).join(' ')})`
    ctx.fillStyle = color
    ctx.strokeStyle = color
    ctx.fill(path)
    ctx.stroke(path)
  }

  // Draw the original SVG onto the flat portion of the top face using the same
  // projection as the mesh, so the mark and the solid share the same pose.
  if (!mark) return
  const halfMark = 0.27
  const [ox, oy] = project([-halfMark, -0.5, -halfMark])
  const [ux, uy] = project([halfMark, -0.5, -halfMark])
  const [vx, vy] = project([-halfMark, -0.5, halfMark])
  ctx.save()
  ctx.setTransform(ux - ox, uy - oy, vx - ox, vy - oy, ox, oy)
  ctx.drawImage(mark, 0, 0, 1, 1)
  ctx.restore()
}

let brandMarks: Promise<Record<'light' | 'dark', HTMLImageElement>> | undefined

function centeredMarkViewBox(svg: SVGSVGElement, mark: SVGGElement) {
  const { width, height } = svg.viewBox.baseVal
  const size = Math.max(width, height)
  const host = document.createElement('div')
  host.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none'
  host.setAttribute('aria-hidden', 'true')
  host.append(svg)
  document.body.append(host)
  try {
    const ink = mark.getBBox()
    // Center the painted paths and retain the original scale on the cube.
    return `${ink.x + (ink.width - size) / 2} ${ink.y + (ink.height - size) / 2} ${size} ${size}`
  } finally {
    host.remove()
  }
}

export function loadBrandMarks(href: string) {
  brandMarks ??= fetch(href).then(async (response) => {
    if (!response.ok) throw new Error('Could not load the brand mark')
    const asset = new DOMParser().parseFromString(await response.text(), 'image/svg+xml')
    const source = asset.querySelector<SVGSVGElement>('svg')
    if (!source) throw new Error('Could not read the brand SVG')
    const svg = document.importNode(source, true)
    const mark = svg.querySelector<SVGGElement>('#brand-mark')
    if (!mark) throw new Error('Could not find the original brand paths')
    svg.querySelector('style')?.remove()
    svg.setAttribute('viewBox', centeredMarkViewBox(svg, mark))
    svg.setAttribute('width', '256')
    svg.setAttribute('height', '256')

    async function paintMark(color: string) {
      svg.setAttribute('color', color)
      const image = new Image()
      image.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`
      await image.decode()
      return image
    }

    const [light, dark] = await Promise.all([paintMark('#070A0F'), paintMark('#FFFFFF')])
    return { light, dark }
  }).catch((error) => {
    brandMarks = undefined
    throw error
  })
  return brandMarks
}
