# Instavalue SMS — Deploy to Vercel

## The one thing that was guaranteed to break

Every page shipped with `apiKey: "YOUR_API_KEY"`. Firebase initialises fine
with fake values, then every read and write fails **silently** — so the
dashboard shows "No enquiries yet" forever and nobody can tell why.

That config now lives in **one file**: `firebase-config.js`.

---

## Step 1 — Firebase project

1. <https://console.firebase.google.com> → **Add project**.
2. Inside the project → **Build → Firestore Database → Create database**.
   Pick **Production mode**, region `asia-south1` (Mumbai).
3. Project settings (gear icon) → **Your apps** → web icon `</>` → register
   an app → copy the `firebaseConfig` object it shows you.

## Step 2 — Paste the config

Open `firebase-config.js`, replace all six placeholder values. Nothing else
in the project needs editing.

> The web API key is **not** a secret — it is designed to sit in public
> client code. Firestore is protected by security rules, not by hiding the key.

## Step 3 — Security rules

Firestore → **Rules** tab → paste the contents of `firestore.rules` → Publish.

The file ships with **Option A** active (public read). That gets you live
today, but see the security note at the bottom before leaving it that way.

## Step 4 — Deploy

**Important:** the zip nests everything inside a folder. The folder you
deploy must be the one that contains `index.html` directly. If Vercel's root
is one level too high you get a 404 on `/`.

Option A — drag and drop:
<https://vercel.com/new> → drag this folder in.

Option B — CLI:
```bash
cd <this folder>
npx vercel --prod
```

Option C — GitHub: push this folder as the repo root, import it on Vercel.
Framework preset: **Other**. Build command: leave empty. Output directory:
leave empty.

## Step 5 — Check it works

| URL | What you should see |
|---|---|
| `/` | Homepage |
| `/contact.html` | Contact form |
| `/digital_marketing.html` | Digital marketing page |
| `/admin` | Admin login |
| `/admin/dashboard.html` | Dashboard (redirects to login if not signed in) |

Default login: `admin` / `instavalue@2026`

Submit a test enquiry from `/contact.html`, then open the dashboard — it
should appear within about a second, no refresh needed.

If it does not appear, the dashboard now shows a **red banner with the actual
reason** instead of a blank list. Open the browser console (F12) for detail.

## Step 6 — Local testing

Do **not** open the files by double-clicking them. `firebase-config.js` is
loaded from `/`, which only resolves over http. Run:

```bash
npx serve .
```

---

## What was fixed

| # | Problem | Effect |
|---|---|---|
| 1 | Firebase config was placeholder text on all 5 pages | Nothing saved, nothing displayed |
| 2 | `loadEnquiries()` was called 3× but never defined | ReferenceError on page load, on Refresh, on Clear All, and every 2.5s |
| 3 | `updateStatus` / `deleteEnquiry` each declared **twice** — the later localStorage version silently overrode the Firestore version | Status changes and deletes never reached the database and got reverted on the next sync |
| 4 | `orderBy('timestamp')` on the read query | Any document without a `timestamp` field was **silently excluded** from the dashboard |
| 5 | `getFiltered()` called `.reverse()` on already-sorted data | Oldest enquiries shown first |
| 6 | `isToday()` expected `"03 Aug, 2026"`, forms wrote `"3 Aug 2026, 2:30 pm"` | "Today" counter permanently stuck at 0 |
| 7 | Clear All emptied a local array only | Appeared to work, then everything came back |
| 8 | **`digital_marketing.html` read `fname`/`lname`/`company` — fields that do not exist on that page** | **Every Digital Marketing enquiry was thrown away before reaching the database** |
| 9 | Failures were silent | Dashboard now shows a red banner naming the actual cause |
| 10 | `admin/dashboard1.html` was a leftover localStorage dashboard | Deleted — it would always have shown zero and was publicly reachable |

Also added: `createdAtMs` on every write (so ordering is correct instantly,
before the server timestamp comes back), CSV export with a proper UTF-8 BOM,
`vercel.json`, and `/admin` as a shortcut to the login page.

---

## Security — read this before you hand it to the client

Two real problems remain. Neither blocks launch, both should be fixed soon.

**1. The admin login is decorative.** Username and password sit in
`localStorage` in plain text, and the "guard" is client-side JavaScript.
Anyone can open the dashboard by setting one localStorage key from the
console. It stops a casual visitor, nothing more.

**2. With Option A rules, your enquiries database is world-readable.**
Anyone who views source, reads the project ID, and queries the REST API can
download every customer name, email and phone number you have collected. For
an Indian business handling customer PII that is a genuine liability, not a
theoretical one.

**The fix (about 20 minutes):**

1. Firebase Console → **Authentication → Get started → Email/Password → Enable**.
2. **Users → Add user** — create one admin account.
3. In `firestore.rules`, comment out the Option A line and uncomment Option B
   (`allow read, update, delete: if request.auth != null;`). Publish.
4. Add the Auth SDK to `admin/index1.html` and `admin/dashboard.html`:
   ```html
   <script src="https://www.gstatic.com/firebasejs/10.8.0/firebase-auth-compat.js"></script>
   ```
5. Login page: replace the localStorage password check with
   `firebase.auth().signInWithEmailAndPassword(email, password)`.
6. Dashboard: replace the localStorage session guard with
   `firebase.auth().onAuthStateChanged(u => { if (!u) location.href = 'index1.html'; })`.
7. Logout button: `firebase.auth().signOut()`.

Ask me when you're ready and I'll write those two files out.

**Also worth doing:** add basic spam protection on the public forms
(hCaptcha or Cloudflare Turnstile). Right now anyone can script thousands of
fake enquiries straight into your database, and Firestore writes cost money.
