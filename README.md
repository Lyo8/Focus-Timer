# Focus Timer (Pomodoro)

A tiny, offline-friendly Pomodoro timer built with HTML, CSS, and JavaScript (no frameworks, no backend).

## Features
- 25:00 work + 5:00 break, auto-switch
- Circular progress ring with smooth updates
- Start / Pause / Reset controls
- Work/Break label and session counter
- LocalStorage state restore (even after reload)
- Light/Dark mode toggle (saved to LocalStorage)
- Offline notification beep via WebAudio
- About page with developer info

## Screenshots

Light mode

![Focus Timer — Light](assets/screenshots/focus-timer-light.svg)

Dark mode

![Focus Timer — Dark](assets/screenshots/focus-timer-dark.svg)

## Use
Just open `index.html` in a browser.

- Start: begins the countdown
- Pause: pauses without resetting
- Reset: resets the current session to full duration
- About: opens the `about.html` page
- Theme: toggle sun/moon button in the header

## Customize
Open `script.js` and edit these constants at the top:

```js
const WORK_DURATION = 25 * 60; // seconds
const BREAK_DURATION = 5 * 60;  // seconds
```

## Notes
- Fonts load from Google Fonts if online; otherwise, system fonts are used so the app still works fully offline.
- The beep uses WebAudio (no external files), so sound works offline. Some browsers require the first user interaction before playing audio.

## Credits
Created by Ahmed Ebrahim Awadh Hadhrami.
