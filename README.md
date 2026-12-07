# Where Did I Put It?

A one-session spatial reminder for someone who sets down their keys while their hands are full. Mark a spot beside the item, turn away, and follow the edge cue back to the marked spot. Select **Found it** to clear the reminder. The ring remembers a place even if someone moves the keys.

## Open the project

Install Git, Git LFS, Node.js and Lens Studio 5.25.1. Clone this repository and run:

```sh
node prepare-specs.mjs ../where-did-i-put-it
```

Open `BaseTemplate.esproj` in the generated folder. The setup restores Snap’s pinned SPECS template and verifies the large assets. It overlays the authored scene, materials and scripts, and includes the Devpost planning workflow. Choose the SPECS 27 Interactive Preview.

## Design and measured behavior

[Read the design brief](devpost/design-brief.md) and [see the native preview measurements and captures](devpost/native-preview.md). A 55° simulated turn showed the return cue. After the camera returned and after a 20 cm sidestep, the mark remained at the same world position to the reported precision of 0.001 cm. Those measurements used diagnostic placement and dismissal. A separate run verified placement and dismissal through actual touch events in the same native preview. [Read the normal-input results](devpost/native-input.md). Physical glasses and hand comfort have not been tested.

Built for [Learn AR with SPECS](https://learn-specs.devpost.com/) using the Devpost Learn planner, Snap CLAD, Lens Studio, Interaction Kit, and UI Kit.

Snap’s template and the Devpost planning workflow retain their [SPECS sample notice](notices/SPECS-samples.md) and [Devpost Learn license](notices/Devpost-Learn.txt).
