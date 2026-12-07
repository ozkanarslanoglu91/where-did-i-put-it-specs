---
status: approved
---

# Nereye koydum? · Where Did I Put It?

## The one spatial moment

Leave keys on a table. Pinch the spot beside them once. Look away, then follow a quiet cue back to the same spot. Pick up the keys and select **Found it**. Open the demo with this uninterrupted 15-second sequence.

## Why it belongs on glasses

The wearer can look around and use both hands while retrieving the keys. The mark stays at a point in the room as the wearer moves. A coffee timer can run on a phone without losing its primary function. The location reminder loses its central interaction on a flat screen.

## Product or overlay

One manual reminder in the current session. The user marks where they last left an item. The Lens never needs to identify the keys or know whether someone has moved them. In Preview, a tabletop and a simple key silhouette illustrate the task. Any visible point on the tabletop can be marked independently of the key prop.

## Where things live

The open ring is about 6 cm wide at desk distance and leaves the item visible. Place the short label **Last marked here** beside it. Keep both anchored to the selected tabletop point. The separate **Found it** action sits beside the label with generous spacing. Looking at or touching the ring itself keeps the reminder intact.

## Hands and input

Aim at the table and pinch once. In Interactive Preview a click stands in for the pinch. While a reminder is active, other placement inputs, gaze and incidental hand proximity leave it intact. Only selecting **Found it** clears it and allows another placement.

## When things show

Start with **Mark a spot**. After placement, remove the prompt. With the marker outside the view, show one small directional cue inset from the nearest edge. When the marker returns, hide the cue immediately. Keep the cue clear of the center and controls. Use shape and contrast in addition to color.

## Done criteria

1. Mark either side of the tabletop. Display one ring at the selected point. A second placement attempt or a tap on the ring cannot replace or delete it.
2. Record the marker's world position. Turn at least 45 degrees until it leaves view, then return to the saved camera pose. The cue appears only while the marker is off-screen. The ring returns to within 1 cm of its original world position.
3. Translate the camera 20 cm sideways. The ring stays fixed on the tabletop and the viewpoint changes.
4. Select **Found it**. The ring, label, action and cue disappear. Mark the opposite side. Only the new reminder appears.
5. In the demo, move or remove the key prop independently of the mark. The label still accurately describes the last marked place. Do not claim live tracking, cross-room relocalization or retention after a restart.

## Out of scope

Object recognition, automatic removal, saved markers across sessions, multiple items, accounts, and recording the user.

## Design decision and evidence

The entrant delegated the interaction decision to the design team. Both Gemini and Microsoft Copilot recommended the spatial reminder and a peripheral direction cue. Gemini highlighted the risk of an empty table if another person moves the keys. Its suggested proximity dismissal could erase the only reminder when the user merely reaches across the table. We chose Copilot's explicit **Found it** action. We also chose **Last marked here** because the system knows which spot the wearer marked. A clock time adds no information needed for this one-session prototype.

The principal judging risk is a generic pin. The demo must show recovery after looking away, including the cue disappearing exactly when the ring returns. Demonstrate the action and its effect in the same shot. Anchoring can be checked in Preview. Hand comfort, tracking on a real table and real-device usability require hardware. Record observed results separately from these acceptance criteria.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 3 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources
