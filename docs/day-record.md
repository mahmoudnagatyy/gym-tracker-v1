# Day record and coach packets

Everything a coach sees is built from one shape, `axis.day/1`, made by `Data.day(date)` in `core.js`. Screens never read or write storage for it, so a server can replace the "send it yourself" step later without changing them.

## `axis.day/1`

| Field | Meaning |
| --- | --- |
| `schema`, `date` | Version, and the local day as `YYYY-MM-DD` |
| `person` | `{ id, name }`. The id is made once per person and never changes |
| `coachId` | The coach this person joined, or `null` |
| `bodyweightKg`, `waterGlasses`, `supplements` | `null` when not logged, or when the person chose not to send it |
| `proteinG`, `sleepHours`, `otherSupplements[]`, `goals` | Protein, sleep, own supplements by name, and the water and protein goal of the person. Left out when not logged or not sent |
| `cardio[]` | `type` (walk, run, bike, stairs, row, swim, other), `minutes`, `km` or `null`. Sent with the daily numbers |
| `measurementsCm` | `{ Waist: 84, … }`. Sent only with body weight. Progress photos are never sent |
| `workouts[]` | `id`, `name`, `startedAt`, `minutes`, `volumeKg`, `exercises[]` |
| `exercises[]` | `name`, `muscle`, `superset` (same value means done together), `notes`, `sets[]`, `previous[]` (last time's sets) |
| `sets[]` | `round` (which round of a superset) and `whole` (the weight was given as a whole, so it is shown as one), when known, `rpe`, `gapSec` (seconds between two logged sets), `restSec` (that less the set itself, an estimate, none before the first set), `at`, `steps[]` |
| `steps[]` | `kg`, `reps` (or `null`), `holdSec`, `side` (`one`, `both` or `null`), `slow`, and `barKg` when it was entered by one side: `kg` is always the whole weight, so one side is `(kg - barKg) / 2`. A normal set has one step. A drop set has one per drop |
| `coachNotes[]` | Notes that came back for that day |

## Kept on the phone only

`kinetic_supps[day]` also holds `e` (what was eaten from the meal plan, in grams of protein that are already in the day's protein), `hr` (resting heart rate), `hv` (HRV, ms) and `z` (which numbers came from a strap). With the strap link on (`cloud.js`), sleep, `hr` and `hv` also pass through the person's own private database, and nothing else does. None of these are in the day record, so a coach sees the protein and the sleep but not the menu or the heart numbers.

## Packets (`share.js`)

`{ v: 1, from: { id, name }, to, days | notes, names }`, compressed and written into a link or a line of text. Kinds: `d` days, `n` notes, `i` invite, `s` starting numbers, `e` meal plan (`plan.js`). `names` (days only) maps an exercise's old name to its new one, so a rename follows on the coach's side, days and notes alike. Incoming packets are rebuilt field by field before anything is saved.

## Storage keys

| Key | Holds |
| --- | --- |
| `kinetic_sessions`, `kinetic_custom_templates`, `kinetic_pr_records`, `kinetic_supps`, `kinetic_vitD_last`, `kinetic_webhook_url` | As in the first version. Old data opens as it is |
| `kinetic_axis_profile` | Who this phone belongs to |
| `kinetic_axis_clients` | A coach's clients and the notes written for them. Separate from the coach's own workouts |
| `kinetic_axis_coach_notes` | Notes a person got from their coach |
| `kinetic_axis_draft` | The workout in progress, saved on every tap |
| `kinetic_axis_settings` | Rest timer, sound, palette, the order of the workouts, renamed exercises, the muscle a person gave one, `goals`, `lg` (goal per exercise), `supps` (own list), `meals`, `plan` (meal plan), `week` (a workout for each weekday), `easy` and `easyNo` (lighter week), `backedAt` |
| `kinetic_axis_vault` | Which version of each record this device last saw (`vault.js`) |
| IndexedDB `kinetic_axis_media` | Technique photos, videos and links. They leave only one at a time by the person's tap, or in a full backup (.zip) |

## The second copy (`vault.js`)

Inside Claude the same records are also kept in the page's private store, one document per workout and per setting: `{ v, t }`, or `{ gone, t }` when deleted. The newer time wins. On the open web nothing of this runs and everything stays on the phone.

## By itself (`link.js`)

One invite, opened once within 7 days, joins a person and a coach through a private database. Each phone makes its own secret. The person's adds days and reads notes, the coach's reads days and adds notes. The database stores only a SHA-256 of each, has no way to list links, and gives the public key nothing without one of them.

- **What goes:** the workouts and the notes on them, as `axis.day/1`. Body weight, sleep, protein and the rest only after the person turns that on; the database cuts them out as well while it is off. Photos and videos never.
- **When:** each day is compared with a fingerprint of what the coach already has. So an edit, a delete, an undo or a rename follows by itself, and what was finished with no signal goes later. A phone that lost its data deletes nothing on the coach's side.
- **At the coach:** days are keyed by date and notes by id, so what was sent by hand before never doubles.
- **Stopping:** either side can. The database deletes the days and notes at once and gives nothing for either secret from then on. What already reached the coach's phone stays there, unless the person asks for it back.
- **Many clients:** one link each, kept apart. A coach whose first client is linked can invite the others from the app.
- **Not in a backup:** the secrets (`axis_coach_link`, `axis_client_links`) stay in this browser. On a new phone, connect again.

## Left for you (`extra.js`)

Something asked for can be put in one finished workout without a tap: sets that weren't logged, or a correction of the order and the superset. It waits as one row in the private database, for one box or one link, and only a phone that holds that secret is told. The phone counts what is there already, changes that one workout, says so on the home screen with Undo, and marks the row as taken. No such workout: nothing changes and it waits.

## One plan, two people (`follow.js`)

With the link on, a person's plan travels beside their days, in the place of a day that never was (`2000-01-02`): `{ workouts: [{ id, name, exercises: [{ name, muscle, sets, superset, was[] }] }], week }`. Workouts, exercises, order, number of sets, supersets and the week, and no weights. It is compared like a day, so a later change follows by itself.

- **At the coach:** the client's plan or their own, one switch on home (`settings.follow = { id, on }`). The first plan from a coach's only client is on by itself; with more clients the coach picks. Nothing on the coach's side can change the client's plan.
- **What the coach logs** is a workout of their own (`type` is `F-<client>-<workout>`), kept with their own history and sent to nobody.
- **A change while the coach trains** waits: a running workout holds its own copy. Home says afterwards what changed.
- **Stopping:** the last plan stays on the coach's phone, unless the person asks for everything back.
