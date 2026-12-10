# Publish Kundli Maker on the Chrome Web Store

The extension is ready to upload. Chrome will only accept the upload from a Google account you control. The developer registration is a one-time fee of US$5, and the account needs 2-step verification. This repository cannot sign in, pay the fee, or press Submit for you.

## 1. Host the privacy policy

Chrome requires a public `https://` page. Upload `store/privacy-policy.html` anywhere you can publish a page, such as GitHub Pages, Netlify, or a Google Site, and copy that URL. The page must stay online after the extension is published.

## 2. Register

1. Open https://chrome.google.com/webstore/devconsole while signed in to the Google account that should own the listing.
2. Accept the developer agreement.
3. Pay the one-time registration fee.
4. Turn on 2-step verification if it is not already on.
5. Finish the account contact details and the trader or non-trader question with your real status.

## 3. Upload

1. In the developer dashboard, choose **New item**.
2. Upload `store/kundli-maker-1.0.0.zip`. The zip has `manifest.json` at its root.
3. If you change the extension later, raise `version` in `src/manifest.json`, run `npm run build`, and upload the new zip.

## 4. Store listing

- **Name:** Kundli Maker
- **Summary:** Private Vedic kundli from birth date, time, and place. The chart stays on your device.
- **Category:** Lifestyle
- **Language:** English
- **Icon:** taken from the package (128 px)
- **Screenshots:** upload the 1280×800 images in `store/screenshots/`

### Description

Kundli Maker draws a Vedic birth chart from a name, birth date, birth time, and place.

The chart is calculated in the browser. Birth details are not sent to a server. You can save a chart on this device, print it, or copy a short summary.

You get:

- North Indian and South Indian rashi charts
- Navamsa (D9)
- Lagna, grahas, nakshatra, pada, and houses
- Birth panchang: vara, tithi, yoga, and karana
- Vimshottari mahadasha and antardasha

Calculations use Lahiri ayanamsa, whole-sign houses, and the mean lunar node. If the birth time is unknown, the chart uses noon and says that the lagna is not reliable.

This is a study aid. It is not a prediction and it is not medical, legal, or financial advice.

## 5. Privacy tab

**Single purpose**

Generates a Vedic birth chart on the device from the birth date, time, and place the person enters.

**Permission: storage**

Saves a chart only when the person presses “Save on this device”. The chart stays in chrome.storage.local on that browser profile. It is not uploaded.

**Remote code**

No, I am not using remote code.

**Data use**

The extension handles a name, gender, birth date, birth time, and birthplace that the person types. If they save a chart, those details stay in local storage. They are not transmitted, sold, or used for advertising, credit, or anything other than the chart.

Tick the dashboard boxes that match that description. Do not tick web history, website content, authentication, or financial information. Those are not collected.

Then certify the Limited Use statements. They match this extension: data is not sold, not used for an unrelated purpose, and not used to decide creditworthiness.

**Privacy policy**

Paste the public URL from step 1.

## 6. Submit

Choose a public listing and submit for review. Google reviews the item before it appears in the store. You will get email on that Google account if they ask for a change.

After it is approved, the toolbar icon opens the chart in a tab. There is no popup, so pin Kundli Maker if the icon is hidden in the extensions menu.
