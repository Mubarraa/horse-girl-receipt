/* =====================================================================
   Horse Girl Receipt 2026: EDIT THIS FILE
   Everything you'd want to customise lives here: your @handle, the
   questions, scoring, ranks, footers and show-name generator.

   Question types
   ---------------
   text    free text input.   Optional: placeholder, maxLength, showNameButton
   number  whole-number input. Score with points: { per, max }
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
  storeLine: "THE BARN · EST. FOREVER",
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
          placeholder: "hours per week", points: { per: 2, max: 80 },
          reply: (n) => n >= 20 ? "so you live here. noted." : n >= 8 ? "respectable. you may stay." : "i get lonely you know 😔"
        },
        {
          id: "carrots", type: "number", receipt: "CARROTS GIVEN", unit: "🥕",
          ask: "how many carrots have you given {horseName} this year? be honest",
          placeholder: "carrots", points: { per: 0.2, max: 40 },
          reply: (n) => n >= 200 ? "carrot queen behaviour 👑" : n >= 50 ? "acceptable. barely." : "that number is a crime"
        },
        {
          id: "falls", type: "number", receipt: "TIMES FELL OFF",
          ask: "how many times did you fall off this year? i won't tell anyone",
          placeholder: "falls", points: { per: 8, max: 80 },
          reply: (n) => n === 0 ? "liar. or very boring." : n >= 5 ? "gravity: " + n + ", you: 0 🫡" : "character building ✨"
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
      extraLines: [
        { label: "HAY IN HAIR", value: "PRICELESS" }
      ],
      outro: ["ok printing your receipt now 🧾", "don't look at the total. actually do"],
      // max score ≈ 325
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
          placeholder: "times", points: { per: 1, max: 80 },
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
