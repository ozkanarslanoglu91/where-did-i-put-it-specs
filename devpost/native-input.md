# Normal touch acceptance in SPECS 27

Lens Studio 5.25.1 loaded the competition scene in its interactive **Preview 1**. The native touch test used the ordinary `TouchStartEvent` and `TouchEndEvent` handlers. The test aimed the camera at a measured world-space target, then sent one touch start and one touch end at the exact center of the rendered view. The app handled both gestures through its production Preview input path.

| Action | Observed in the live runtime |
| --- | --- |
| Tap the left side of the tabletop | One ring appeared at approximately (−13.000, −27.780, −88.000) cm, together with **Last marked here** and **Found it**. |
| Turn until the mark leaves the view | The ring and button were hidden and the edge cue became visible. |
| Return to the original target | The cue disappeared. The ring returned to the same world coordinates at the reported precision (0.001 cm). |
| Aim at the live **Found it** control and tap it | The ring, button, and direction cue were all disabled. |

The earlier 20 cm sidestep and independent key-removal tests are documented in [the diagnostic preview measurements](native-preview.md). The interaction was tested in Lens Studio’s SPECS simulator.
