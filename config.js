/* =====================================================================
   Horse Girl Receipt 2026: EDIT THIS FILE
   Everything you'd want to customise lives here: your @handle, the
   questions, scoring, ranks, footers and show-name generator.

   Question types
   ---------------
   text    free text input.   Optional: placeholder, maxLength, showNameButton
   number  whole-number input. Score with points: { per, max }
           Optional quick: [0, 5, 10] adds tap-to-answer chips above the input
   choice  tap buttons.        Each option: { label, receipt, points, reply }

   Common fields
   -------------
   id       unique key (any string)
   ask      what the horse texts you. "{horseName}" etc. inserts an earlier answer by id
   receipt  line-item label on the receipt. Leave it out to keep the answer off the receipt
   unit     (number) printed after the value, e.g. "HRS"
   reply    horse's reaction: a string, or a function (value) => string
   role     "horseName" goes on the brass nameplate, "riderName" under it

   Ranks: pick the highest `min` that is <= the total score.
   Colours must be 6-digit hex (#rrggbb).
   ===================================================================== */

window.RECEIPT_CONFIG = {
  handle: "@ragallops",             // printed at the bottom of every receipt
  title: "Horse Girl Receipt",
  year: 2026,
  sender: "Your Horse 🐴",           // chat header name
  senderStatus: "online · chewing something",
  startQuestion: "Rider or horse lover from afar?",
  cashier: "YOUR HORSE 🐴",

  paths: {
    /* ------------------------------------------------------------- */
    rider: {
      emoji: "🏇",
      label: "Rider",
      blurb: "I have a horse (or borrow one, or lease one, or…)",
      plateRiderLabel: "RIDER",
      intro: [
        "hi it's me. your horse 🐴",
        "i need to do our 2026 receipt before the farrier comes",
        "answer honestly. i can smell lies (and polos)"
      ],
      questions: [
        {
          id: "horseName", role: "horseName", type: "text", showNameButton: true,
          ask: "first, what's my name again? 🥺",
          placeholder: "e.g. Biscuit", maxLength: 28,
          reply: "correct. a beautiful name for a beautiful animal (me)"
        },
        {
          id: "barnHours", type: "number", receipt: "BARN HRS/WEEK", unit: "HRS",
          ask: "how many hours a week are you at the barn?",
          placeholder: "or type hours", points: { per: 2, max: 80 }, quick: [2, 5, 10, 20, 40],
          reply: (n) => n >= 20 ? "so you live here. noted." : n >= 8 ? "respectable. you may stay." : "i get lonely you know 😔"
        },
        {
          id: "carrots", type: "choice", receipt: "CARROTS GIVEN",
          ask: "how many carrots have you given {horseName} this year? be honest",
          options: [
            { label: "Under 50 🥲", receipt: "<50 🥕", points: 5, reply: "that number is a crime" },
            { label: "50–200", receipt: "50-200 🥕", points: 15, reply: "acceptable. barely." },
            { label: "200–500", receipt: "200-500 🥕", points: 30, reply: "carrot queen behaviour 👑" },
            { label: "I AM the carrot supplier", receipt: "ALL OF THEM", points: 40, reply: "marry me (platonically)" }
          ]
        },
        {
          id: "photos", type: "choice", receipt: "PHOTOS OF ME",
          ask: "how many photos of me are on your phone?",
          options: [
            { label: "100", receipt: "100", points: 20, reply: "only 100?? i'm very photogenic" },
            { label: "1,000", receipt: "1,000", points: 45, reply: "respectable. my good side, i hope" },
            { label: "My storage is full", receipt: "STORAGE FULL", points: 70, reply: "as it should be 📸" }
          ]
        },
        {
          id: "scratchySpot", type: "choice", receipt: "SCRATCHY SPOT",
          ask: "where's my favourite scratchy spot?",
          options: [
            { label: "Withers", receipt: "WITHERS", points: 10, reply: "correct 😌 lip wiggle activated" },
            { label: "Behind the ears", receipt: "BEHIND EARS", points: 8, reply: "acceptable. keep going" },
            { label: "Under the mane", receipt: "UNDER MANE", points: 8, reply: "ooh yes. there. THERE." },
            { label: "Chest", receipt: "CHEST", points: 6, reply: "fine. a little to the left" },
            { label: "I don't know 😳", receipt: "UNKNOWN 😳", points: 0, reply: "after everything we've been through??" }
          ]
        },
        {
          id: "drama", type: "choice", receipt: "MOST DRAMATIC",
          ask: "my most dramatic moment this year?",
          options: [
            { label: "Spooked at a leaf 🍃", receipt: "LEAF SPOOK", points: 10, reply: "it moved. you didn't see it. i did." },
            { label: "Refused a puddle", receipt: "PUDDLE REFUSAL", points: 10, reply: "it could have been a portal" },
            { label: "Ignored you on purpose", receipt: "IGNORED YOU", points: 15, reply: "i was busy. eating." },
            { label: "I'm always perfect", receipt: "ALWAYS PERFECT", points: 5, reply: "finally someone says it 💅" }
          ]
        },
        {
          id: "saddlePads", type: "choice", receipt: "SADDLE PADS",
          ask: "how many saddle pads do you own?",
          options: [
            { label: "Just 1", receipt: "1 (LIAR)", points: 0, reply: "i've seen the tack room. liar." },
            { label: "2–5", receipt: "2-5", points: 15 },
            { label: "6–15", receipt: "6-15", points: 30 },
            { label: "16+ (they match my hat)", receipt: "16+ MATCHING", points: 50, reply: "coordinated. iconic. broke." }
          ]
        },
        {
          id: "vetBills", type: "choice", receipt: "VET BILLS",
          ask: "and my vet bills this year cost you…",
          options: [
            { label: "A kidney 🫘", receipt: "1 KIDNEY", points: 40 },
            { label: "My car (sold it)", receipt: "1 CAR", points: 50 },
            { label: "Don't ask 🫠", receipt: "DON'T ASK", points: 30 },
            { label: "Weirdly only £20", receipt: "£20 (MIRACLE)", points: 5, reply: "give it time." }
          ]
        },
        {
          id: "gait", type: "choice", receipt: "FAVOURITE GAIT",
          ask: "favourite gait?",
          options: [
            { label: "Walk 🐢", receipt: "WALK", points: 5 },
            { label: "Trot", receipt: "TROT", points: 10 },
            { label: "Canter", receipt: "CANTER", points: 15 },
            { label: "Gallop 🏎️", receipt: "GALLOP", points: 20 },
            { label: "Sideways (spook)", receipt: "SIDEWAYS", points: 25, reply: "that one's my favourite too 😈" }
          ]
        },
        {
          id: "riderName", role: "riderName", type: "text",
          ask: "last thing. what's YOUR name? it's going on my stable door",
          placeholder: "your name", maxLength: 20
        }
      ],
      extraLines: [],
      outro: ["ok printing your receipt now 🧾", "don't look at the total. actually do"],
      // max score ≈ 340
      ranks: [
        { min: 0,   title: "Pony Club Probation",  color: "#5f9e4a" },
        { min: 50,  title: "Weekend Warrior",      color: "#e0ba3a" },
        { min: 110, title: "Certified Barn Rat",   color: "#c8433f" },
        { min: 170, title: "Certified Horse Girl", color: "#2c5aa8" },
        { min: 240, title: "Grand Prix Menace",    color: "#7a3d9e" }
      ]
    },

    /* ------------------------------------------------------------- */
    afar: {
      emoji: "🔭",
      label: "Horse lover from afar",
      blurb: "No horse (yet). Many horse videos.",
      plateRiderLabel: "FUTURE OWNER",
      intro: [
        "hi. it's me. the horse you don't have yet 🐴",
        "i've seen your search history. we need to talk",
        "let's do your 2026 receipt"
      ],
      questions: [
        {
          id: "horseName", role: "horseName", type: "text", showNameButton: true,
          ask: "if i were your dream horse, what would my name be?",
          placeholder: "e.g. Moonbeam", maxLength: 28,
          reply: "i love it. i'm already responding to it"
        },
        {
          id: "videos", type: "choice", receipt: "HORSE VIDEOS",
          ask: "how many horse videos did you watch this year?",
          options: [
            { label: "Under 100", receipt: "<100", points: 10 },
            { label: "100–1,000", receipt: "100-1,000", points: 30 },
            { label: "1,000+", receipt: "1,000+", points: 50 },
            { label: "I AM the algorithm", receipt: "THE ALGORITHM", points: 70, reply: "the algorithm fears you" }
          ]
        },
        {
          id: "saidWant", type: "number", receipt: "SAID \"I WANT A HORSE\"", unit: "X",
          ask: "how many times did you say \"i want a horse\" this year?",
          placeholder: "or type a number", points: { per: 1, max: 80 }, quick: [1, 10, 50, 100, 365],
          reply: (n) => n >= 100 ? "the universe heard you. probably." : n >= 20 ? "manifesting era 🕯️" : "say it more. louder."
        },
        {
          id: "touched", type: "choice", receipt: "TOUCHED A HORSE",
          ask: "have you ever actually touched a horse?",
          options: [
            { label: "Yes! 🥹", receipt: "YES", points: 10 },
            { label: "Once, at a petting zoo", receipt: "ONCE (ZOO)", points: 20 },
            { label: "Through a fence 🥲", receipt: "VIA FENCE", points: 30 },
            { label: "Not yet (manifesting)", receipt: "NOT YET", points: 40, reply: "soon. i believe in you" }
          ]
        },
        {
          id: "coat", type: "choice", receipt: "DREAM COAT",
          ask: "dream coat colour?",
          options: [
            { label: "Bay", receipt: "BAY", points: 10 },
            { label: "Chestnut", receipt: "CHESTNUT", points: 10 },
            { label: "Dapple grey", receipt: "DAPPLE GREY", points: 10 },
            { label: "Palomino", receipt: "PALOMINO", points: 10 },
            { label: "Black", receipt: "BLACK", points: 10 },
            { label: "Appaloosa", receipt: "APPALOOSA", points: 15, reply: "spots. excellent taste." }
          ]
        },
        {
          id: "riderName", role: "riderName", type: "text",
          ask: "last thing. what's your name? for my (imaginary) stable door",
          placeholder: "your name", maxLength: 20
        }
      ],
      extraLines: [
        { label: "HORSES OWNED", value: "0 (FOR NOW)" },
        { label: "PAID WITH", value: "PURE YEARNING" }
      ],
      outro: ["printing your receipt 🧾", "it's a lot of yearning tbh"],
      // max score ≈ 205
      ranks: [
        { min: 0,   title: "Casual Admirer",            color: "#5f9e4a" },
        { min: 40,  title: "Horse Girl In Training",    color: "#e0ba3a" },
        { min: 80,  title: "Professional Horse Watcher", color: "#c8433f" },
        { min: 125, title: "Fence-Line Legend",         color: "#2c5aa8" },
        { min: 165, title: "Spiritually Owns A Horse",  color: "#7a3d9e" }
      ]
    }
  },

  // Receipt card themes (first one is the default). Each var is a CSS value.
  themes: [
    {
      id: "barn", name: "Classic Barn", swatch: "linear-gradient(135deg,#8d5c36 50%,#f3d98a 50%)",
      vars: {
        "--card-bg": "linear-gradient(165deg,#f7d3da 0%,#f6e5cd 55%,#e8d0b2 100%)",
        "--plank": "linear-gradient(90deg,#4a2c18 0%,#7a4c2c 7%,#8d5c36 50%,#74472a 93%,#4a2c18 100%)",
        "--sill": "#2e1b0f",
        "--plate": "linear-gradient(160deg,#8f6c1e 0%,#f3d98a 22%,#c79b3a 45%,#f6e3a1 62%,#a57b25 82%,#7a5814 100%)",
        "--plate-edge": "#6b4e12", "--plate-ink": "#3b2905",
        "--paper": "#fffdf5", "--ink": "#2b1d0e", "--faint": "#a08b75", "--handle": "#3b2416"
      }
    },
    {
      id: "pink", name: "Pink Pony Club", swatch: "linear-gradient(135deg,#f191b5 50%,#f7cfc2 50%)",
      vars: {
        "--card-bg": "linear-gradient(165deg,#ffd1e3 0%,#ffe9f2 50%,#f9c3d9 100%)",
        "--plank": "linear-gradient(90deg,#c9527f 0%,#e77fa6 7%,#f191b5 50%,#e27aa1 93%,#c9527f 100%)",
        "--sill": "#a63d66",
        "--plate": "linear-gradient(160deg,#a8665a 0%,#f7cfc2 22%,#c98a7a 45%,#fbe1d8 62%,#b5766a 82%,#8a4d42 100%)",
        "--plate-edge": "#7a4038", "--plate-ink": "#4a1f1a",
        "--paper": "#fff7fa", "--ink": "#5a1f3a", "--faint": "#d79ab5", "--handle": "#8a2c55"
      }
    },
    {
      id: "midnight", name: "Midnight Show", swatch: "linear-gradient(135deg,#1b2340 50%,#e6e9ee 50%)",
      vars: {
        "--card-bg": "linear-gradient(165deg,#1b2340 0%,#2a3563 55%,#121831 100%)",
        "--plank": "linear-gradient(90deg,#0d1226 0%,#1d2647 7%,#263159 50%,#1b2444 93%,#0d1226 100%)",
        "--sill": "#070a17",
        "--plate": "linear-gradient(160deg,#7d838c 0%,#f2f4f7 22%,#a9b0ba 45%,#ffffff 62%,#8c939d 82%,#5f656e 100%)",
        "--plate-edge": "#4a4f57", "--plate-ink": "#1f2329",
        "--paper": "#fbf8ef", "--ink": "#1b2340", "--faint": "#8e93a8", "--handle": "#f3d98a"
      }
    },
    {
      id: "hunt", name: "Hunt Club", swatch: "linear-gradient(135deg,#2d5a3a 50%,#f3d98a 50%)",
      vars: {
        "--card-bg": "linear-gradient(165deg,#d9e3cf 0%,#eee6cf 55%,#c9d4b8 100%)",
        "--plank": "linear-gradient(90deg,#16301f 0%,#24492f 7%,#2d5a3a 50%,#22452c 93%,#16301f 100%)",
        "--sill": "#0d1d12",
        "--plate": "linear-gradient(160deg,#8f6c1e 0%,#f3d98a 22%,#c79b3a 45%,#f6e3a1 62%,#a57b25 82%,#7a5814 100%)",
        "--plate-edge": "#6b4e12", "--plate-ink": "#3b2905",
        "--paper": "#fffdf5", "--ink": "#1d2e22", "--faint": "#93a08f", "--handle": "#1d3a26"
      }
    },
    {
      id: "holo", name: "Holo Pony", swatch: "linear-gradient(135deg,#c7b8ff,#ffd6f5,#b9f3ff)",
      vars: {
        "--card-bg": "linear-gradient(165deg,#c7b8ff 0%,#ffd6f5 40%,#b9f3ff 75%,#e5d4ff 100%)",
        "--plank": "linear-gradient(90deg,#8e7cc3 0%,#b7a6f0 7%,#c8b9ff 50%,#ad9be8 93%,#8e7cc3 100%)",
        "--sill": "#6c5aa8",
        "--plate": "linear-gradient(135deg,#ffd6f5 0%,#c7f0ff 25%,#e8d4ff 50%,#fff3c4 75%,#ffc9e8 100%)",
        "--plate-edge": "#9d86d9", "--plate-ink": "#3d2a78",
        "--paper": "#fffcff", "--ink": "#3d2a78", "--faint": "#b6a5e6", "--handle": "#4b2f99"
      }
    }
  ],

  // Tap-to-add stickers on the receipt card
  stickers: {
    emoji: ["🐴", "🦄", "🥕", "🍎", "🏆", "🥇", "🎀", "💖", "✨", "🌸", "🌈", "⭐", "🍀", "👢", "💩", "🫶"],
    text: ["BEST IN SHOW", "HAY QUEEN", "NO REFUNDS", "MUD SEASON", "SPOOKED", "10/10 NEIGH", "BARN RAT", "CARROT TAX"],
    textColors: ["#d4577f", "#2c5aa8", "#5f9e4a", "#e0a020", "#7a3d9e", "#c8433f"]
  },

  // 🎲 show name = first + middle + last
  showNames: {
    first: ["Midnight", "Sir", "Lady", "Duchess", "Captain", "Velvet", "Thunder", "Moonlit", "Sweet",
      "Royal", "Chaotic", "Little", "Golden", "Dapper", "Princess", "Silent", "Major", "Miss", "Lord", "Starlight"],
    middle: ["Carrot", "Hay", "Sugar Cube", "Mud", "Apple", "Puddle", "Biscuit", "Oat", "Clover",
      "Bucket", "Polo", "Haynet", "Treat", "Fly Spray", "Hoof Pick"],
    last: ["Thief", "Bandit", "Enthusiast", "Princess", "Menace", "Dream", "Gremlin", "Supreme",
      "Express", "Disaster", "Connoisseur", "Smuggler", "Royale", "Of Destiny", "Goblin"]
  },

  // one is picked at random for the receipt footer (keep them under ~80 chars)
  footers: [
    "No refunds. Hay is non-returnable.",
    "Thank you for shopping at the barn. See you at 6am.",
    "All sales final. Horse may spook at this receipt.",
    "Points not redeemable for an actual horse. Sorry.",
    "Your horse would like to speak to the manager (you).",
    "Paid in full. Emotionally: still paying.",
    "Keep this receipt for your farrier.",
    "Customer was seen hugging a horse for 11 minutes.",
    "This receipt smells faintly of fly spray.",
    "Mane: brushed. Tail: brushed. Your hair: hay.",
    "Contains mud you will find again in March.",
    "Every horse girl gets a receipt. Few get a rosette.",
    "Batteries not included. Horse not included.",
    "Your car has been reclassified as a tack room.",
    "Have a neigh-ce day 🐴",
    "Spotted: you, telling a horse about your feelings.",
    "Retain for tax purposes. Carrots are not deductible.",
    "Horse girl status: permanent. No cancellations.",
    "Next appointment: forever. See you at the barn.",
    "We accept carrots, apples and polos. No cards.",
    "Your horse rated this year ★★★★☆ (needed more treats)."
  ]
};
