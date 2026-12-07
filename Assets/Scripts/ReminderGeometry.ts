export class ReminderGeometry {
  private vertices: number[] = []
  private indices: number[] = []

  quad(a: vec3, b: vec3, c: vec3, d: vec3): void {
    const first = this.vertices.length / 3
    for (const point of [a, b, c, d]) this.vertices.push(point.x, point.y, point.z)
    this.indices.push(first, first + 1, first + 2, first, first + 2, first + 3)
  }

  box(x: number, y: number, z: number, width: number, height: number, depth: number): void {
    const left = x - width / 2
    const right = x + width / 2
    const bottom = y - height / 2
    const top = y + height / 2
    const back = z - depth / 2
    const front = z + depth / 2
    const a = new vec3(left, bottom, back)
    const b = new vec3(right, bottom, back)
    const c = new vec3(right, top, back)
    const d = new vec3(left, top, back)
    const e = new vec3(left, bottom, front)
    const f = new vec3(right, bottom, front)
    const g = new vec3(right, top, front)
    const h = new vec3(left, top, front)
    this.quad(b, a, d, c)
    this.quad(e, f, g, h)
    this.quad(a, e, h, d)
    this.quad(f, b, c, g)
    this.quad(d, h, g, c)
    this.quad(a, b, f, e)
  }

  ring(outer: number, inner: number, span = Math.PI * 2): void {
    const segments = 56
    const start = (Math.PI * 2 - span) / 2 + Math.PI / 4
    const point = (r: number, theta: number) => new vec3(r * Math.cos(theta), 0, -r * Math.sin(theta))
    for (let index = 0; index < segments; index++) {
      const a = start + index * span / segments
      const b = a + span / segments
      this.quad(point(inner, a), point(outer, a), point(outer, b), point(inner, b))
    }
  }

  render(object: SceneObject, source: Material, color: vec4): void {
    const builder = new MeshBuilder([{name: "position", components: 3}])
    builder.topology = MeshTopology.Triangles
    builder.indexType = MeshIndexType.UInt16
    builder.appendVerticesInterleaved(this.vertices)
    builder.appendIndices(this.indices)
    builder.updateMesh()

    const material = source.clone()
    material.mainPass.baseColor = color
    const visual = object.createComponent("Component.RenderMeshVisual")
    visual.mesh = builder.getMesh()
    visual.mainMaterial = material
  }
}

