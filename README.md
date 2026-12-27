# Swole mates

A private, phone-first gym tracker. Scan a machine or pick an exercise, learn how to use it, log sets, and get told when to go heavier and by how much.

- 93 Hammer Strength machines plus dumbbell, barbell, bodyweight and other exercises, with technique, animated demos and sore-joint tips
- "Which machine are you on?" finder that understands everyday names
- Season mode, honours, goals and a team sheet of your machines. Stopping when it hurts earns an honour; nothing rewards training through pain
- "Pick for me" builds a session from least-trained muscles, around sore joints
- Daily joint check-in that adjusts the day's targets, plus a joint history and a report for a physio
- Grip guide with a muscle map for each hand position, and a record of how each grip has felt
- Comeback mode, warm-up list, rep pacer, plate loading, rest timer, progress and backups
- Works offline. No server and no tracking: training data stays on the device

## Put it on an iPhone
1. In this repository, open Settings, then Pages. Set Source to "Deploy from a branch", choose `main` and `/ (root)`, then Save.
2. Open the address it gives you in Safari, tap Share, then Add to Home Screen.
3. Open it from the icon before logging anything. The icon has its own storage, separate from Safari.

On GitHub's free plan, Pages needs the repository to be public. The code contains no personal data.

## Files
`index.html` is the whole app. `node --test` checks the coaching rules. `sw.js` makes it work offline, and `manifest.webmanifest` and the icons are for the Home Screen. Fonts are Barlow and Barlow Condensed (SIL Open Font License, see `fonts/LICENSE.txt`).

Machine names come from the public Hammer Strength catalogue. The technique notes are general coaching, not the maker's instructions, so follow the placard on the machine if it differs. This project isn't affiliated with Life Fitness or Hammer Strength.

General training guidance, not medical advice.
