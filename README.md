# FlatLedger mobile app

Built with Expo (React Native) and TypeScript. Expenses, the report and the committee still show sample data. Everything else uses the FlatLedger API.

## Open it on your phone

1. Install Node.js 22 on the computer and Expo Go on the phone.
2. Open this folder in VS Code. In the terminal, run `npm install`, then `npm start`.
3. Scan the QR code: Android with Expo Go, iPhone with the Camera app. The phone and computer must be on the same Wi-Fi.

If the phone cannot connect, stop it and run `npm start -- --tunnel`.

## Test it without a computer (Android)

Each push to `develop` builds an app. Download `FlatLedger-test.apk` on the phone from [the test app page](https://github.com/knowledge-konnect/flatledger-mobile/releases/tag/test-app). It is for testing only, not for the Play Store.

## Where things go

| Folder or file | What it holds |
|---|---|
| `src/app` | Screens. Each file is one screen. |
| `src/setup` | The six setup steps |
| `src/components` | Parts used by the screens |
| `src/api` | The only place that gets or saves data. Each function names its API address. |
| `src/sample` | Sample data, deleted when the API is connected |
| `src/en.ts` | All words shown in the app |
| `src/theme.ts` | Colours, spacing and fonts |

## The API

`src/api/client.ts` sends every call. It keeps the person logged in, and waits when the server is asleep.
The app uses `https://flatledger-api.onrender.com`. For another server, start it with `EXPO_PUBLIC_API_URL=http://192.168.1.5:5080 npm start`.

To connect the rest, change only the functions in `src/api` that still use `src/sample`. Then delete `src/sample`.

## Rules

- Totals and balances come from the API. Screens only show them.
- One screen does one job.
- New words go in `src/en.ts`, not in a screen.

People in the pictures: Open Peeps by Pablo Stanley (CC0). Icons: Phosphor (MIT). Font: Inter (OFL).
