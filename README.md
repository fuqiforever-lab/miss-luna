# Miss Luna — AI English Tutor for Children

A playful, mobile-friendly English learning prototype for preschool children.

## Current prototype
- Animated CSS character for Miss Luna.
- Four short beginner English phrases with Chinese meanings.
- English audio playback using the browser's built-in speech synthesis.
- Slower playback toggle.
- Tap-the-picture vocabulary game with spoken praise and feedback.
- Responsive layout for phones, tablets, and desktops.

## Run locally
Open `index.html` in a modern browser. For best speech support, use Chrome or Safari and allow audio playback after tapping a button.

## Publish with GitHub Pages
1. Open the repository's **Settings**.
2. Select **Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch **main** and folder **/(root)**, then save.
5. Wait for GitHub Pages to provide the website address.

## Voice integration note
The selected ElevenLabs voice ID is `vGQNBgLaiM3EdZtxIiuY`. This static prototype currently uses browser speech synthesis so that audio works without exposing a secret API key in the browser. To use the selected ElevenLabs voice, a secure server-side API endpoint and an ElevenLabs API key are still required. Never put the API key in frontend files or commit it to this repository.

## Next development steps
- Connect ElevenLabs through a secure backend.
- Replace the CSS character with the approved 3D character asset and add synchronized mouth animation.
- Add more themed lessons, progress tracking, and parent controls.
