# 🐴 Horse Girl Receipt 2026

Your horse texts you a few questions, then prints your year as a receipt, with a brass stable-door nameplate, dotted line items, a torn paper edge and a rank rosette. You can download it as a 1080×1920 PNG for Stories and TikTok.

- Plain HTML/CSS/JS. No build step, no backend, no login, no API keys.
- Mobile-first. Uploaded photos stay in the browser and are never sent anywhere.
- Two question paths: **Rider** and **Horse lover from afar**, each with its own ranks.
- 5 card themes, draggable and pinchable stickers, a "Surprise me" button and confetti.

```
index.html   page structure (start → chat → result)
style.css    styling, including the receipt card
config.js    ← everything you'd want to change
app.js       chat flow, scoring, rendering, export
```

---

## 1. Fork it

1. Click **Fork** at the top right of this repo on GitHub.
2. Clone your fork (or edit straight on GitHub in the browser):
   ```bash
   git clone https://github.com/<you>/horse-girl-receipt.git
   cd horse-girl-receipt
   ```

## 2. Customise it (one file: `config.js`)

### Your handle
```js
handle: "@yourhandle",
```
This is printed at the bottom of every receipt.

### Questions
Each path (`rider`, `afar`) has a `questions` array. There are three question types:

```js
// tap buttons
{ id: "gait", type: "choice", receipt: "FAVOURITE GAIT", ask: "favourite gait?",
  options: [
    { label: "Trot", receipt: "TROT", points: 10 },
    { label: "Sideways (spook)", receipt: "SIDEWAYS", points: 25, reply: "my favourite too 😈" }
  ] }

// number input, scored as value × per, capped at max
{ id: "carrots", type: "number", receipt: "CARROTS GIVEN", unit: "🥕",
  ask: "how many carrots did you give {horseName}?", points: { per: 0.2, max: 40 },
  reply: (n) => n > 100 ? "carrot queen 👑" : "that number is a crime" }

// free text
{ id: "horseName", role: "horseName", type: "text", showNameButton: true,
  ask: "what's my name again?", placeholder: "e.g. Biscuit" }
```

| field | what it does |
|---|---|
| `ask` | The horse's text. `{someId}` inserts an earlier answer. |
| `receipt` | Line-item label on the receipt. Leave it out to keep the answer off the receipt. |
| `reply` | Optional reaction from the horse: a string, or `(value) => string`. |
| `role` | `"horseName"` goes on the nameplate and `"riderName"` goes under it. Keep one of each per path. |
| `showNameButton` | Adds the **🎲 Generate a show name** button. |

`extraLines` adds fixed joke lines to the receipt, e.g. `{ label: "HAY IN HAIR", value: "PRICELESS" }`. The paper has room for about 8 line items in total.

### Ranks
```js
ranks: [
  { min: 0,   title: "Pony Club Probation", color: "#5f9e4a" },
  { min: 170, title: "Certified Horse Girl", color: "#2c5aa8" },
]
```
Your rank is the one with the highest `min` that your total score reaches. `color` (6-digit hex) sets the rosette colour. If you change the points, keep the thresholds in line with the maximum score, which is noted in a comment above each `ranks` list.

### Number quick-picks
Add `quick: [0, 1, 3, 5, 10]` to a `number` question to show tap-to-answer chips above the input. People can still type their own number.

### Themes
`themes` is a list of card colour schemes, and the first one is the default. Each has a `name`, a `swatch` (CSS background for the picker dot) and `vars`: CSS values for the card background, door planks, nameplate metal, paper and ink. Copy one and change the colours to make your own.

### Stickers
`stickers.emoji` and `stickers.text` set what's in the sticker tray. `textColors` cycles through the label colours. People tap to add a sticker, drag to move it, pinch to resize and rotate it, or use the ➖ ➕ ↺ ↻ 🗑️ buttons. On desktop, Delete removes the selected sticker.

### Footers and show names
`footers` is a list of jokes, and one is picked at random for each receipt. Keep each one under about 80 characters so it fits on two lines. `showNames` builds a name from `first + middle + last`.

### Preview while editing
Open `index.html?demo=rider` or `index.html?demo=afar` to skip straight to a receipt filled with random answers.

## 3. Run locally

Opening `index.html` directly mostly works. A local server is closer to how the live site behaves:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## 4. Deploy to GitHub Pages

1. Commit and push your changes:
   ```bash
   git add . && git commit -m "Customise receipt" && git push
   ```
2. On GitHub, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**, set **Branch** to `main` and the folder to `/ (root)`, then click **Save**.
4. After a minute your site is live at `https://<you>.github.io/horse-girl-receipt/`.

The repo includes a `.nojekyll` file so GitHub serves the files as they are.

**After you change a file**, bump the `?v=` number on the `style.css`, `config.js` and `app.js` links in `index.html` (e.g. `?v=4` → `?v=5`). GitHub Pages lets browsers cache files for 10 minutes. Without the bump, visitors can get a new `index.html` mixed with an old cached script.

---

## Notes

- **Export:** [html2canvas](https://html2canvas.hertzen.com/) 1.4.1 is loaded from cdnjs. The card is laid out at 360×640 and rendered at 3×, which gives 1080×1920. html2canvas doesn't support CSS `filter`, `clip-path` or `object-fit`, so the torn edge, rosette and blurred photo are drawn to `<canvas>` first. Keep that in mind if you restyle the card.
- **Photos** are blurred and cropped to 9:16 in the browser and never uploaded.
- On phones that support it, a **Share** button also appears. It opens the share sheet, which is the easiest way to save the image to Photos on iOS.
- Fonts: Playfair Display, Courier Prime and Nunito, loaded from Google Fonts.
