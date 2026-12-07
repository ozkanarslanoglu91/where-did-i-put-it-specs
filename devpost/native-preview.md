# Where Did I Put It? Native Preview

The isolated Specs project was saved in Lens Studio 5.25.1. Preview 1 ran in Interactive mode on the SPECS 27 simulation with the built-in Plane environment. The scene startup and spatial reminder behavior were verified in the live runtime. Normal click and pinch acceptance is still open.

## Saved scene

The editor read back all nine assigned inputs on the `WhereDidIPutIt` component.

| Script input | Saved reference |
| --- | --- |
| `cameraObject` | Camera Object |
| `flatMaterial` | Reminder Flat, created from Lens Studio’s Unlit Material preset |
| `tabletop` | Tabletop |
| `keyProp` | Key prop |
| `prompt` | Mark a spot |
| `marker` | Reminder ring |
| `label` | Last marked here |
| `found` | Found it |
| `cue` | Directional cue |

Lens Studio reported a successful TypeScript compile and project save. The final refresh ran the ready state with the prompt enabled and the ring, label, button, and cue disabled. Preview 1 reported two UIKit warnings for the deprecated `capitilizationOverride` API during text measurement. The startup log contained no runtime errors.

## Observed in Preview 1

A temporary diagnostic called the same placement and clear methods used by the interaction callbacks. The script was removed and the final project was recompiled. Lens Studio MCP drove the actual preview camera and captured the panel. The results below use the ring SceneObject’s runtime world position, reported to 0.001 cm, and the live enabled states of the visible objects.

| Check | Observation | Preview 1 capture |
| --- | --- | --- |
| Ready | `Mark a spot` appeared above the tabletop. | [Ready](preview-evidence/01-ready.png) |
| Place and keep one mark | A ring appeared beside the key at `(-14, -27.780, -88)` cm. A second placement request for the right side left that position unchanged. | [Marked](preview-evidence/02-diagnostic-marked.png) |
| Turn 55° | MCP reported a 55° yaw from the level pose. The ring, label, and button were hidden. The left edge showed one chevron. | [Offscreen](preview-evidence/03-diagnostic-offscreen.png) |
| Return to the initial pose | The camera returned to position `(0, 0, 0)` cm and rotation `(0, 0, 0)` degrees. The ring returned at `(-14, -27.780, -88)` cm with 0.000 cm measured drift. The cue was hidden. | [Return](preview-evidence/04-diagnostic-return.png) |
| Sidestep 20 cm | The camera moved to `(-20, 0, 0)` cm at the same rotation. The ring stayed visible at `(-14, -27.780, -88)` cm with 0.000 cm measured drift. The tabletop and key shifted across the frame with the viewpoint. | [Sidestep](preview-evidence/05-diagnostic-sidestep.png) |
| Hide the key separately | The key was disabled in the live runtime. The ring and `Last marked here` stayed visible. | [Key hidden](preview-evidence/06-diagnostic-key-hidden.png) |
| Dismiss and mark the opposite side | The clear callback removed the active point and hid the ring, label, button, and cue. The prompt returned. A subsequent placement produced one ring at `(11, -27.780, -88)` cm. | [Cleared](preview-evidence/07-diagnostic-cleared.png), [Marked again](preview-evidence/08-diagnostic-remark.png) |

## Remaining acceptance

- This project’s MCP did not enumerate `PreviewInteractTool` or `InjectPreviewGesture`. The documented Editor UI test dispatched mouse events, but Preview 1 never recorded a placement from them. The tabletop click, click on the ring, and `Found it` button press still need a normal input pass in Preview 1.
- Eight still captures document this diagnostic run. The public submission video will be verified separately.
- Hardware tracking and hand comfort remain untested. This run used the existing InteractionKit and UIKit packages and did not run LEAF.

## Files

- `BaseTemplate.esproj` and `Assets/Scene.scene` were saved through the native editor.
- `Assets/Materials/Reminder Flat.mat`, `Assets/Materials/unlit.graphShader`, and their two `.meta` files were created by the Unlit Material preset.
- `Assets/Scripts/WhereDidIPutIt.ts` contains the larger labels and Preview-only state logging. `Assets/Scripts/ReminderUI.ts` contains the larger button text.
- `devpost/native-preview.md` and `devpost/preview-evidence/` contain this verification report and the panel captures.
