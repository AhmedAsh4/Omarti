<div align="center">

<img src="www/icon-192.png" width="88" alt="">

# Omarti · عمارتي

**The money book for a small apartment building.**
Track shared expenses, monthly dues and who owes what, then send it all to residents on WhatsApp.
Offline, private, Arabic-first, and built to be readable with weak eyesight.

[**⬇ Download the Android APK**](https://github.com/AhmedAsh4/Omarti/releases/latest/download/Omarti.apk)
&nbsp;·&nbsp;
[**Try the demo in your browser**](https://ahmedash4.github.io/Omarti/?demo)
&nbsp;·&nbsp;
[العربية](#بالعربي)

</div>

<p align="center">
  <img src="docs/screenshots/home.jpg" width="200" alt="Home: cash in the fund, total owed by residents, and this month's summary">
  <img src="docs/screenshots/flats.jpg" width="200" alt="Ledger of flats with each balance">
  <img src="docs/screenshots/expense-split.jpg" width="200" alt="New expense split equally across the open flats">
  <img src="docs/screenshots/statement.jpg" width="200" alt="One flat's statement with quick pay, WhatsApp reminder and PDF export">
</p>

## What it's for

In many buildings one volunteer, often an older resident, keeps the owners' association's money in a paper notebook.
They collect a monthly fee from each flat, pay the doorman, the stair lights and the elevator repair, and every month
someone asks "how much is left?" Omarti replaces that notebook, and the follow-up messages.

It has no accounts, no server and no subscription. Everything stays on the phone, with automatic daily backups.

## Features

**Bookkeeping**
- A ledger of flats showing who owes, who's paid up and who's closed (vacant flats are skipped when dues are billed).
- **Expenses** come out of the fund, or are split across flats: equally, a fixed amount per flat, or a custom amount for each. Equal shares are rounded up to whole pounds, and the few extra pounds stay in the fund.
- **Collect before paying**: ask the flats for their share of a big job first. The fund grows as they pay, and the job is recorded as an expense when it is paid.
- **Other income**, such as a roof antenna or a shop's rent, goes to the fund and to no flat.
- **Monthly dues**: set a fee per flat, then bill everyone with one tap each month. A missed month, or a flat added late, can be billed afterwards. One screen sets the same fee for every flat.
- **Waive or add** an amount on one flat, with the reason in its statement.
- **Who owes, and since when.** Payments settle the oldest debt first, so each flat shows how many months it is behind.
- Recurring fixed expenses (the doorman's salary, for example) are repeated into a new month, with the same split between flats. You tick which ones.
- **Quick collection** records a flat's payment in one press. Anything just recorded or deleted can be undone for 30 seconds, and later from the log, one step at a time.
- Each payment is marked cash, InstaPay or bank transfer, and gets a receipt number.
- Amounts can be typed as `1250`, `1,250` or `12,50`. `1.500` can mean two things, so the app asks.
- Opening balances for the fund and for each flat, so you can start mid-year.
- Photograph the invoice and attach it to the expense.
- Search the log by flat, name, word or amount.

**Sharing on WhatsApp**
- After each payment, send the resident a ready-made receipt as text or an image.
- Send each resident their share of a new expense, or a summary to the building group.
- Remind everyone who owes, one tap per flat. The message is pre-written and WhatsApp opens on it.
- Export a monthly report or a flat's statement as a **PDF** or **PNG**, laid out for the phone screen and for print. Invoice photos can go at the end of the monthly PDF.
- A **year summary** for the owners' meeting: collected, spent by category, and who still owes.
- A rented flat can have an owner and a tenant, and you choose who gets the messages.

**Accessibility** (the app was designed around a low-vision user)
- Four text sizes, up to very large, and controls that stay big at every size.
- Three themes: black on white, white on black, and high-contrast yellow on black.
- Every screen can be **read aloud**, and every save is confirmed by voice as well as on screen.
- Haptic feedback, Arabic or Latin digits, and full keyboard and screen-reader support.

<p align="center">
  <img src="docs/screenshots/settings-high-contrast.jpg" width="200" alt="Settings in the high-contrast yellow-on-black theme, showing currency, country code and expense categories">
  <img src="docs/screenshots/desktop.jpg" width="520" alt="The same app on a wide screen, with the fund summary beside the ledger of flats">
</p>

**Your data**
- Stored on the device only (IndexedDB). Nothing is sent anywhere.
- An automatic daily backup is kept for 30 days in `Documents/3amarti-backups` on Android. Invoice photos are stored once beside it, in `photos`.
- The daily backup is lost if the phone is. Send a backup file to yourself on WhatsApp or Drive now and then, and restore it on any device. The file you send includes the photos.
- **Excel file** with every flat, every movement and every account, for whoever takes over the books.
- Optional **PIN lock**, off by default. It keeps people who pick up the phone out of the app, but it does not encrypt the data or the backup files. If the PIN is forgotten, the lock takes itself off 24 hours after you ask.
- Restoring keeps a copy of what was there before, under **النسخ اليومية** (daily backups), for 30 days.

## Use it for your building

Nothing is tied to one building. On first launch you enter the building's name, your name (it signs the messages) and the number of flats. Then open each flat to add the resident, their WhatsApp number and the monthly fee.

In **Settings → Building details** you can also change:

| Setting | Default | Example |
|---|---|---|
| Currency | جنيه (EGP) | ريال، درهم، دينار |
| Country code for phone numbers | 20 (Egypt) | 966 Saudi Arabia, 971 UAE, 962 Jordan |
| Expense categories, one per line | Stair lights, water, cleaning, doorman, elevator, water pump, maintenance, other | anything your building pays for |

Local numbers that start with `0` are turned into international WhatsApp links with the country code you set.

> The interface is in Egyptian Arabic, because that is who it was made for. Translations are welcome (see [Contributing](#contributing)).

### Try it with sample data

Open **[the demo](https://ahmedash4.github.io/Omarti/?demo)**: a made-up 8-flat building with three months of history, held in memory only, so nothing you try is saved.

The same building is in [`demo/demo-backup.json`](demo/demo-backup.json). To load it into the Android app, tap **استرجاع نسخة** (restore a backup) on the first screen and pick the file.

## Install

### Android (recommended)
1. Download [**Omarti.apk**](https://github.com/AhmedAsh4/Omarti/releases/latest/download/Omarti.apk) on the phone (Android 8 or newer).
2. Open it. If Android asks, allow your browser or file manager to *install unknown apps*.
3. Open **عمارتي** from the home screen.

The Android app adds native voice, haptics, file sharing straight into WhatsApp, and daily backup files you can see in the phone's file manager.

### Any phone or computer (web app)
Open **https://ahmedash4.github.io/Omarti/** and use *Add to Home screen*. It installs as an offline app (PWA). Data stays in that browser on that device.

## Build from source

The whole app is one HTML file, [`www/index.html`](www/index.html), plain JavaScript with no framework and no build step. [Capacitor](https://capacitorjs.com) wraps it for Android.

```bash
npm install
npm run serve          # web version at http://localhost:8080
npm run sync           # copy www/ into the Android project
npm test               # checks on amounts, months, accounts, saving and restoring
```

Build the APK (needs JDK 21 and the Android SDK):

```bash
cd android
./gradlew assembleDebug      # android/app/build/outputs/apk/debug/app-debug.apk
./gradlew assembleRelease    # signed if android/keystore.properties exists
```

To sign release builds, create a key once, then add `android/keystore.properties` (it is gitignored):

```properties
storeFile=omarti-release.jks
storePassword=…
keyAlias=omarti
keyPassword=…
```

When you change anything in `www/`, bump `VERSION` in [`www/sw.js`](www/sw.js) so installed web copies update. The version shown in settings is `VER` in `www/index.html`; keep it the same as `package.json` and `android/app/build.gradle`.

### Project layout

```
www/                 the app (HTML, service worker, manifest, icons, Readex Pro font)
android/             Capacitor Android project
demo/                sample building to restore
test/                tests, run with Node and no extra packages
docs/screenshots/    images for this README
```

## Contributing

Issues and pull requests are welcome, especially:
- an English (or other language) interface
- a sample backup for a larger building

Please keep the accessibility rules: large controls, voice confirmation, and no information shown by color alone.

## Credits

- Typeface: [Readex Pro](https://fonts.google.com/specimen/Readex+Pro), SIL Open Font License ([OFL.txt](www/fonts/OFL.txt)). Arabic digits are from [Noto Sans Arabic](https://fonts.google.com/noto/specimen/Noto+Sans+Arabic), cut down to the digits and with a larger zero ([OFL-digits.txt](www/fonts/OFL-digits.txt)).
- Design direction uses *unslop* by Damir Sokolovsky ([@heydamir](https://github.com/heydamir)), CC BY 4.0.
- Licensed under [ISC](LICENSE).

---

<div dir="rtl" align="right">

## بالعربي

**عمارتي** هو دفتر حسابات اتحاد ملاك العمارة على الموبايل. بتسجل فيه المصروفات والاشتراك الشهري لكل شقة والدفعات، وبيقولك المتبقي في الصندوق ومين عليه فلوس، وتبعت لكل ساكن نصيبه أو إيصاله أو تذكير على واتساب برسالة جاهزة.

- من غير إنترنت ومن غير حساب. كل البيانات على الموبايل بس، ونسخة احتياطية يومية تلقائي.
- كلام كبير، وتلات ألوان منهم أصفر على أسود، والبرنامج بيقرا الشاشة بصوت عالي.
- كشف حساب لكل شقة وتقرير شهري وملخص للسنة، PDF أو صورة، وكل الحسابات في ملف Excel.
- تجمع لمشروع كبير قبل ما تدفع، وتسجل إيرادات تانية زي إيجار السطح، وتعرف مين متأخر وبقاله قد إيه.
- تقدر تغير العملة وكود الدولة وبنود المصروفات من الإعدادات، فينفع لأي عمارة في أي بلد.

**[حمّل البرنامج للأندرويد](https://github.com/AhmedAsh4/Omarti/releases/latest/download/Omarti.apk)** أو **[جرّب عمارة تجريبية في المتصفح](https://ahmedash4.github.io/Omarti/?demo)**.

</div>
