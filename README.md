# SteadyLink public stats

This is a daily copy of the numbers shown on [steadylink.io](https://steadylink.io). It lives here so you can check that an old number never changed.

[`days.json`](days.json) has one line for every finished day in US Eastern time.

| Field | What it is |
| --- | --- |
| `downloads` | Successful file requests, including the ones answered from Cloudflare’s cache |
| `bytes` | Data sent for those requests |
| `updates` | Files replaced with a new version while keeping the same link |
| `seal` | A SHA-256 of the day’s numbers and the seal of the day before |

Our own test accounts aren’t counted.

## Check it yourself

You need Node 18 or newer, and there’s nothing to install.

```
node verify.mjs
```

You can also do one day by hand. The seal is the SHA-256 of `previousSeal|day|downloads|bytes|updates`, and the first day uses 64 zeros as its previous seal. The live version of any day is at `https://api.steadylink.io/api/stats/2026-12-25`.

## What this proves

Each seal includes the one before it, so changing an old day breaks that day and every day after it. A GitHub Action runs each morning, compares the live numbers with this copy, and fails if a published day changed. The commit history shows when each day was added.

It doesn’t prove that a day was counted correctly in the first place. Days before this repo was created were sealed together on its first day. Counts from Cloudflare’s cache come from its analytics, which can be sampled, and they start on October 8, 2026.
