import {Button} from "UIKit.lspkg/Scripts/Components/Button/Button"
import {addContentToElement} from "UIKit.lspkg/Scripts/Components/Content/ElementContentFactory"

export const FOUND_BUTTON_SIZE = {width: 10, height: 3.8, depth: 0.6}

export function createReminderLabel(object: SceneObject, text: string, width: number, textSize: number): void {
  const content = addContentToElement(object, {
    text, textSize, sizeOverride: new vec2(width, 4), autoResize: false
  })
  content.useTextColorOverride = true
  content.textColorOverride = new vec4(0.89, 1, 0.99, 1)
}

export function createFoundAction(object: SceneObject, onFound: () => void): void {
  const button = object.createComponent(Button.getTypeName()) as Button
  button.setVariant({theme: "System3", shape: "Capsule", style: "Primary"})
  button.size = new vec3(FOUND_BUTTON_SIZE.width, FOUND_BUTTON_SIZE.height, FOUND_BUTTON_SIZE.depth)
  button.initialize()
  addContentToElement(object, {text: "Found it", textSize: 58})
  button.onTriggerUp.add(onFound)
}

