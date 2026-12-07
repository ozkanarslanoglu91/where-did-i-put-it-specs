import {IK} from "InteractionKit.lspkg/IK"
import {Interactable} from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
import {InteractorInputType, InteractorTriggerType} from "InteractionKit.lspkg/Core/Interactor/Interactor"
import {ReminderGeometry} from "./ReminderGeometry"
import {createFoundAction, createReminderLabel, FOUND_BUTTON_SIZE} from "./ReminderUI"

const TABLE_WIDTH = 52
const TABLE_DEPTH = 35
const TABLE_TOP = 1
const PREVIEW_TAP_SLOP = 0.025
const MARKER_RADIUS = 3
const CYAN = new vec4(0.20, 0.98, 0.83, 1)
const WHITE = new vec4(0.91, 1, 0.98, 1)

@component
export class WhereDidIPutIt extends BaseScriptComponent {
  @input cameraObject: SceneObject
  @input flatMaterial: Material
  @input tabletop: SceneObject
  @input keyProp: SceneObject
  @input prompt: SceneObject
  @input marker: SceneObject
  @input label: SceneObject
  @input found: SceneObject
  @input cue: SceneObject

  private camera: Camera
  private markedPoint: vec3 | null = null
  private worldQuery: HitTestSession | null = null
  private waitingForSurface = false
  private lastPreviewState = ""
  private lastPreviewCameraPosition: vec3 | null = null

  onAwake(): void {
    const camera = this.cameraObject.getComponent("Component.Camera")
    if (!camera) throw new Error("Where Did I Put It requires a tracking camera.")
    this.camera = camera
    createReminderLabel(this.prompt, "Mark a spot", 20, 76)
    createReminderLabel(this.label, "Last marked here", 17, 58)
    createFoundAction(this.found, () => this.clearMark())

    const ring = new ReminderGeometry()
    ring.ring(MARKER_RADIUS, 2.56, Math.PI * 1.86)
    ring.render(this.marker, this.flatMaterial, CYAN)
    this.buildCue()
    this.clearMark()

    this.createEvent("OnStartEvent").bind(() => this.startInput())
    this.createEvent("LateUpdateEvent").bind(() => this.updateVisibility())
    this.createEvent("OnDestroyEvent").bind(() => this.worldQuery?.stop())
  }

  private startInput(): void {
    if (global.deviceInfoSystem.isEditor()) {
      this.buildPreviewProps()
      this.bindTableHalf("Left tabletop", -TABLE_WIDTH / 4)
      this.bindTableHalf("Right tabletop", TABLE_WIDTH / 4)
      this.bindPreviewTap()
      return
    }

    this.tabletop.enabled = false
    this.keyProp.enabled = false
    const worldQuery = require("LensStudio:WorldQueryModule") as WorldQueryModule
    this.worldQuery = worldQuery.createHitTestSession()
    this.worldQuery.start()
    this.createEvent("UpdateEvent").bind(() => this.handlePhysicalPlacement())
  }

  private bindTableHalf(name: string, x: number): void {
    const zone = global.scene.createSceneObject(name)
    zone.setParent(this.tabletop)
    zone.layer = this.tabletop.layer
    zone.getTransform().setLocalPosition(new vec3(x, 0, 0))
    const collider = zone.createComponent("Physics.ColliderComponent")
    const shape = Shape.createBoxShape()
    shape.size = new vec3(TABLE_WIDTH / 2, 2, TABLE_DEPTH)
    collider.shape = shape
    const target = zone.createComponent(Interactable.getTypeName()) as Interactable
    target.onTriggerStart.add(({interactor}) => {
      const point = interactor.targetHitPosition
      if (!point) return
      const tableHeight = this.tabletop.getTransform().getWorldPosition().y + TABLE_TOP
      this.placeMark(new vec3(point.x, tableHeight, point.z))
    })
  }

  private bindPreviewTap(): void {
    let touch: {id: number, position: vec2} | null = null
    this.createEvent("TouchStartEvent").bind((event) => {
      touch = {id: event.getTouchId(), position: event.getTouchPosition()}
    })
    this.createEvent("TouchEndEvent").bind((event) => {
      if (!touch || touch.id !== event.getTouchId()) return
      const start = touch.position
      touch = null
      if (event.isCancelled()) return
      const end = event.getTouchPosition()
      const dx = end.x - start.x
      const dy = end.y - start.y
      if (dx * dx + dy * dy > PREVIEW_TAP_SLOP * PREVIEW_TAP_SLOP) return
      this.handlePreviewTap(end)
    })
  }

  private handlePreviewTap(position: vec2): void {
    const near = this.camera.screenSpaceToWorldSpace(position, 1)
    const far = this.camera.screenSpaceToWorldSpace(position, 100)
    if (this.markedPoint) {
      if (!this.found.enabled) return
      const hit = this.intersectPreviewPlane(this.found, near, far, "z", FOUND_BUTTON_SIZE.depth / 2)
      if (!hit) return
      const radius = FOUND_BUTTON_SIZE.height / 2
      const capOffset = Math.max(0, Math.abs(hit.x) - (FOUND_BUTTON_SIZE.width / 2 - radius))
      if (capOffset * capOffset + hit.y * hit.y <= radius * radius) this.clearMark()
      return
    }

    if (!this.tabletop.enabled) return
    const hit = this.intersectPreviewPlane(this.tabletop, near, far, "y", TABLE_TOP)
    if (hit && Math.abs(hit.x) <= TABLE_WIDTH / 2 && Math.abs(hit.z) <= TABLE_DEPTH / 2) {
      this.placeMark(this.tabletop.getTransform().getWorldTransform().multiplyPoint(hit))
    }
  }

  private intersectPreviewPlane(object: SceneObject, near: vec3, far: vec3, axis: "y" | "z", offset: number): vec3 | null {
    const inverse = object.getTransform().getInvertedWorldTransform()
    const origin = inverse.multiplyPoint(near)
    const direction = inverse.multiplyPoint(far).sub(origin)
    // Both surfaces face their positive local axis. Ignore rays from under or behind them.
    if (direction[axis] >= -0.0001) return null
    const distance = (offset - origin[axis]) / direction[axis]
    return distance >= 0 ? origin.add(direction.uniformScale(distance)) : null
  }

  private handlePhysicalPlacement(): void {
    if (this.markedPoint || this.waitingForSurface) return
    const hand = IK.InteractionManager.getInteractorsByType(InteractorInputType.BothHands).find((interactor) =>
      interactor.isActive() && interactor.currentTrigger === InteractorTriggerType.Pinch &&
      interactor.previousTrigger !== InteractorTriggerType.Pinch && !!interactor.startPoint && !!interactor.direction)
    if (!hand || !hand.startPoint || !hand.direction || !this.worldQuery) return

    const start = hand.startPoint
    this.waitingForSurface = true
    this.worldQuery.hitTest(start, start.add(hand.direction.uniformScale(250)), (hit) => {
      this.waitingForSurface = false
      if (hit && hit.normal.y > 0.85) this.placeMark(hit.position)
    })
  }

  private placeMark(point: vec3): void {
    if (this.markedPoint) return
    this.markedPoint = point.add(new vec3(0, 0.22, 0))
    this.marker.getTransform().setWorldPosition(this.markedPoint)

    const cameraTransform = this.cameraObject.getTransform()
    const cameraPosition = cameraTransform.getWorldPosition()
    const cameraRight = cameraTransform.getWorldRotation().multiplyVec3(new vec3(1, 0, 0))
    const horizontalRight = new vec3(cameraRight.x, 0, cameraRight.z).normalize()
    const inward = point.sub(cameraPosition).dot(horizontalRight) > 0 ? -1 : 1
    const towardCamera = new vec3(cameraPosition.x - point.x, 0, cameraPosition.z - point.z).normalize()
    const labelPosition = point.add(horizontalRight.uniformScale(8.5 * inward)).add(new vec3(0, 4.3, 0))
    const foundPosition = labelPosition.add(new vec3(0, 6.2, 0)).add(towardCamera.uniformScale(0.3))
    const facing = quat.lookAt(towardCamera, vec3.up())
    this.label.getTransform().setWorldPosition(labelPosition)
    this.label.getTransform().setWorldRotation(facing)
    this.found.getTransform().setWorldPosition(foundPosition)
    this.found.getTransform().setWorldRotation(facing)
    this.prompt.enabled = false
    this.updateVisibility()
  }

  private clearMark(): void {
    this.markedPoint = null
    this.marker.enabled = false
    this.label.enabled = false
    this.found.enabled = false
    this.cue.enabled = false
    this.prompt.enabled = true
    this.logPreviewState("ready")
  }

  private updateVisibility(): void {
    if (!this.markedPoint) {
      const anchor = this.camera.screenSpaceToWorldSpace(new vec2(0.5, 0.38), 88)
      this.prompt.getTransform().setWorldPosition(anchor)
      this.prompt.getTransform().setWorldRotation(this.cameraObject.getTransform().getWorldRotation())
      return
    }

    const transform = this.cameraObject.getTransform()
    const rotation = transform.getWorldRotation()
    const delta = this.markedPoint.sub(transform.getWorldPosition())
    const right = rotation.multiplyVec3(new vec3(1, 0, 0))
    const up = rotation.multiplyVec3(vec3.up())
    const forward = rotation.multiplyVec3(new vec3(0, 0, -1))
    const projection = this.camera.worldSpaceToScreenSpace(this.markedPoint)
    const front = delta.dot(forward) > 0
    const visible = front && projection.x >= 0 && projection.x <= 1 && projection.y >= 0 && projection.y <= 1

    this.marker.enabled = visible
    this.label.enabled = visible
    this.found.enabled = visible
    this.cue.enabled = !visible
    this.logPreviewState(visible ? "marked" : "offscreen")
    if (visible) return

    const center = this.camera.screenSpaceToWorldSpace(new vec2(0.5, 0.5), 70)
    const halfWidth = this.camera.screenSpaceToWorldSpace(new vec2(1, 0.5), 70).distance(center)
    const halfHeight = this.camera.screenSpaceToWorldSpace(new vec2(0.5, 0), 70).distance(center)
    let x = delta.dot(right)
    const y = delta.dot(up)
    if (Math.abs(x) + Math.abs(y) < 0.001) x = 1
    const edge = Math.max(Math.abs(x) / halfWidth, Math.abs(y) / halfHeight)
    const screen = new vec2(0.5 + 0.42 * x / (edge * halfWidth), 0.5 - 0.39 * y / (edge * halfHeight))
    this.cue.getTransform().setWorldPosition(this.camera.screenSpaceToWorldSpace(screen, 70))
    this.cue.getTransform().setWorldRotation(rotation.multiply(quat.angleAxis(Math.atan2(y, x), new vec3(0, 0, 1))))
  }

  private logPreviewState(state: string): void {
    if (!global.deviceInfoSystem.isEditor()) return
    const cameraPosition = this.cameraObject.getTransform().getWorldPosition()
    if (state === this.lastPreviewState && this.lastPreviewCameraPosition &&
      this.lastPreviewCameraPosition.distance(cameraPosition) < 5) return

    this.lastPreviewState = state
    this.lastPreviewCameraPosition = cameraPosition
    const position = (point: vec3) => [point.x, point.y, point.z].map(value => Number(value.toFixed(3)))
    const markerPosition = this.markedPoint ? position(this.marker.getTransform().getWorldPosition()) : null
    print(`[WhereDidIPutIt] ${JSON.stringify({
      state, markerPosition, cameraPosition: position(cameraPosition),
      prompt: this.prompt.enabled, marker: this.marker.enabled, label: this.label.enabled,
      found: this.found.enabled, cue: this.cue.enabled
    })}`)
  }

  private buildCue(): void {
    const chevron = new ReminderGeometry()
    chevron.quad(new vec3(-0.75, 0.91, 0), new vec3(-0.75, 0.52, 0),
      new vec3(0.25, -0.18, 0), new vec3(0.69, 0, 0))
    chevron.quad(new vec3(-0.75, -0.52, 0), new vec3(-0.75, -0.91, 0),
      new vec3(0.69, 0, 0), new vec3(0.25, 0.18, 0))
    chevron.render(this.cue, this.flatMaterial, WHITE)
  }

  private buildPreviewProps(): void {
    const top = new ReminderGeometry()
    top.box(0, 0, 0, TABLE_WIDTH, 2, TABLE_DEPTH)
    top.render(this.tabletop, this.flatMaterial, new vec4(0.24, 0.37, 0.43, 1))

    const frame = new ReminderGeometry()
    frame.box(0, -1.5, 0, TABLE_WIDTH - 1, 1.2, TABLE_DEPTH - 1)
    for (const x of [-22, 22]) {
      for (const z of [-14, 14]) frame.box(x, -28, z, 2, 54, 2)
    }
    const frameObject = global.scene.createSceneObject("Table frame")
    frameObject.setParent(this.tabletop)
    frameObject.layer = this.tabletop.layer
    frame.render(frameObject, this.flatMaterial, new vec4(0.14, 0.25, 0.32, 1))

    const key = new ReminderGeometry()
    key.ring(1.42, 0.80)
    key.box(2.58, 0.02, 0, 3.9, 0.14, 0.76)
    key.box(3.32, 0.02, 0.52, 0.52, 0.14, 0.63)
    key.box(4.18, 0.02, 0.54, 0.53, 0.14, 0.67)
    key.render(this.keyProp, this.flatMaterial, new vec4(1, 0.78, 0.36, 1))
  }
}
