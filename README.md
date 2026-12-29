# FlatLedger mobile app

Built with Expo (React Native) and TypeScript. It runs on sample data until the FlatLedger API is connected.

## Open it on your phone

1. Install Node.js 22 on the computer and Expo Go on the phone.
2. Open this folder in VS Code. In the terminal, run `npm install`, then `npm start`.
3. Scan the QR code: Android with Expo Go, iPhone with the Camera app. The phone and computer must be on the same Wi-Fi.

If the phone cannot connect, stop it and run `npm start -- --tunnel`.

## Where things go

| Folder or file | What it holds |
|---|---|
| `src/app` | Screens. Each file is one screen. |
| `src/setup` | The five setup steps |
| `src/components` | Parts used by the screens |
| `src/api` | The only place that gets or saves data. Each function names its API address. |
| `src/sample` | Sample data, deleted when the API is connected |
| `src/en.ts` | All words shown in the app |
| `src/theme.ts` | Colours, spacing and fonts |

## Connect the API

Change only the functions in `src/api`. The screens stay the same. Then delete `src/sample`.

## Rules

- Totals and balances come from the API. Screens only show them.
- One screen does one job.
- New words go in `src/en.ts`, not in a screen.

People in the pictures: Open Peeps by Pablo Stanley (CC0). Icons: Phosphor (MIT). Font: Inter (OFL).
