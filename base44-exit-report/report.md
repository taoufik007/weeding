# base44-app: what still depends on Base44

Scanned on 2026-12-11 at 23:26 UTC by base44-exit 0.1.1. Everything in this report was read from the exported code: counts and names, never a record.

## Summary

| Part of the app | How many | Size |
| --- | ---: | --- |
| Entities | 3 | 40 fields |
| Backend functions | 0 |  |
| Automations | 0 |  |
| Agents | 0 |  |
| Pages | 0 |  |
| Components | 104 | 8,422 lines |

The entity list was read from the entity files. The app uses version `^0.8.65` of the Base44 SDK.

## What still runs on Base44

| Service | Where it is used today | What replaces it | Guide |
| --- | --- | --- | --- |
| Database (entities) | 3 entities; 24 calls in 11 files | Postgres tables on Supabase, with row-level security in place of the access rules | [How to move it](https://github.com/FilippoT19/base44-exit/blob/main/docs/replacement-map.md#database) |
| Sign-in and users | 15 calls in 6 files | Supabase Auth: one account per user with the same email; passwords cannot be exported, so people set a new one | [How to move it](https://github.com/FilippoT19/base44-exit/blob/main/docs/replacement-map.md#auth) |
| Connectors and other integrations | UploadPublicFile: 1 call in 1 file | Each service's own API or OAuth app, with the keys kept in your function secrets | [How to move it](https://github.com/FilippoT19/base44-exit/blob/main/docs/replacement-map.md#connectors) |
| Hosting and the app address | the app is served by Base44; 3 Base44 addresses written into the code | Vercel or another host deploying from your GitHub repository, on your own domain | [How to move it](https://github.com/FilippoT19/base44-exit/blob/main/docs/replacement-map.md#hosting) |

## What to watch

- **Check first.** 2 entities limit who can read them. An access token only sees the rows its user may read, so counts and copies taken that way come out short. The door reads as the service role and sees every row.
  - `Guest`, `Wedding`

## Next steps

1. `base44-exit init` writes base44-exit.config.json and .env.example in this folder.
2. `base44-exit door .` writes the read-only export function for the 3 entities found here.
3. `base44-exit pull` copies every record and user into ./base44-export, once the door is switched on.

## Entities

| Entity | Fields | Access rules | Who can read | Used by |
| --- | ---: | --- | --- | --- |
| `Guest` | 15 | rules | a rule decides | 7 frontend files |
| `User` | 1 | built-in | Base44's own rules | nothing in the code |
| `Wedding` | 24 | rules | a rule decides | 6 frontend files |

## Pages

The app also has 104 components (8,422 lines). 7 of them call the Base44 SDK: `CreateWeddingDialog`, `ForgotPasswordPage`, `RegisterPage`, `ResetPasswordPage`, `GuestDialog`, `RemindDialog`, `PostalSettings`.

What the pages and components call on the Base44 SDK:

- Entity methods: `count`, `create`, `delete`, `filter`, `get`, `update`
- Sign-in and user calls: `hasToken`, `loginWithProvider`, `logout`, `me`, `redirectToLogin`, `register`, `resendOtp`, `resetPassword`, `resetPasswordRequest`, `setToken`, `verifyOtp`
- Built-in integrations: `UploadPublicFile`

## Base44 addresses in the code

Each of these has to point at an address of your own once the app has moved.

| Host | Times in the code |
| --- | ---: |
| `media.base44.com` | 3 |

---

Made by [base44-exit](https://github.com/FilippoT19/base44-exit) 0.1.1, an open-source tool that is not affiliated with Base44. The counts come from the exported code, so check anything that matters against your Base44 dashboard.
