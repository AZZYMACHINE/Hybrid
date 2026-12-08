/* =====================================================================
   DATA FILE: recipes, exercises and foods.
   This is the easiest file to edit. Copy an entry, change it, save.
   ===================================================================== */

// Link used for each grocery item. The item name is added to the end.
// If Superstore changes its website and links stop working, update this line.
const STORE_SEARCH_URL = "https://www.realcanadiansuperstore.ca/en/search?search-bar=";

// Store departments, in the order you walk (or scroll) them.
const AISLES = [
  "Fruits & vegetables",
  "Meat & seafood",
  "Dairy & eggs",
  "Bakery",
  "Pantry",
  "Canned & jarred",
  "Frozen",
  "Staples (check you have)"
];

/* ---------------------------------------------------------------------
   RECIPES
   slot:     "breakfast", "main" (lunch or dinner), "snack", "pregame", "recovery"
   serves:   how many portions one batch makes (prep batches on Sunday)
   prep:     "sunday" = batch cook ahead, "fresh" = make on the day
   per portion: kcal, protein (p), carbs (c), fat (f), fibre (fib) in grams
   plants:   each different plant counts toward your 30-a-week goal
   tags:     "fermented" (live cultures), "slowcooker", "reflux-friendly", "portable"
   ing:      [name, amount, unit, aisle number from AISLES above (0 = first)]
             amounts are for the WHOLE batch
   --------------------------------------------------------------------- */
const RECIPES = [
  // ---------- BREAKFASTS ----------
  {
    id: "oats", name: "Protein overnight oats", slot: "breakfast", serves: 4, prep: "sunday",
    kcal: 660, p: 45, c: 82, f: 17, fib: 14,
    plants: ["oats", "chia", "flax", "blueberries", "raspberries", "walnuts"],
    tags: ["fermented", "portable", "reflux-friendly"],
    ing: [["Large flake oats", 320, "g", 4], ["Plain Greek yogurt (0-2%)", 1000, "g", 2],
          ["Milk", 800, "ml", 2], ["Vanilla protein powder", 4, "scoops", 4],
          ["Chia seeds", 60, "g", 4], ["Ground flaxseed", 40, "g", 4],
          ["Frozen mixed berries", 600, "g", 6], ["Walnuts", 60, "g", 4]],
    how: "In 4 jars, split the oats, chia, flax, protein, yogurt and milk. Stir, top with frozen berries and lid. Keeps 4 days in the fridge. Add walnuts in the morning."
  },
  {
    id: "eggcups", name: "Egg muffin cups + sourdough + orange", slot: "breakfast", serves: 4, prep: "sunday",
    kcal: 640, p: 40, c: 60, f: 26, fib: 8,
    plants: ["peppers", "mushrooms", "onion", "wheat", "orange"],
    tags: ["portable"],
    ing: [["Eggs", 18, "", 2], ["Bell peppers", 2, "", 0], ["Mushrooms", 227, "g", 0],
          ["Green onions", 1, "bunch", 0], ["Shredded cheddar", 120, "g", 2],
          ["Sourdough bread", 1, "loaf", 3], ["Oranges", 4, "", 0]],
    how: "Whisk eggs, stir in diced peppers, mushrooms, green onion and cheese. Pour into a greased 12-cup muffin tin and bake at 375°F for 20 min. 3 cups per breakfast, with 2 slices of toast and an orange."
  },
  {
    id: "yogbowl", name: "Greek yogurt power bowl", slot: "breakfast", serves: 1, prep: "fresh",
    kcal: 610, p: 42, c: 74, f: 16, fib: 11,
    plants: ["banana", "strawberries", "oats", "almonds", "chia"],
    tags: ["fermented", "reflux-friendly"],
    ing: [["Plain Greek yogurt (0-2%)", 250, "g", 2], ["Bananas", 1, "", 0], ["Strawberries", 100, "g", 0],
          ["Large flake oats", 40, "g", 4], ["Almonds", 20, "g", 4], ["Chia seeds", 10, "g", 4]],
    how: "Yogurt in a bowl, sliced banana and strawberries on top, then oats, almonds and chia."
  },
  {
    id: "smoothie", name: "Recovery smoothie + PB toast", slot: "breakfast", serves: 1, prep: "fresh",
    kcal: 690, p: 46, c: 86, f: 18, fib: 11,
    plants: ["banana", "blueberries", "oats", "flax", "peanuts", "wheat"],
    tags: ["fermented"],
    ing: [["Milk", 350, "ml", 2], ["Plain Greek yogurt (0-2%)", 100, "g", 2], ["Bananas", 1, "", 0],
          ["Frozen blueberries", 100, "g", 6], ["Vanilla protein powder", 1, "scoops", 4],
          ["Large flake oats", 30, "g", 4], ["Ground flaxseed", 10, "g", 4],
          ["Whole wheat bread", 2, "slices", 3], ["Natural peanut butter", 1, "tbsp", 4]],
    how: "Blend everything except the bread and peanut butter. Toast the bread and spread the peanut butter."
  },

  // ---------- MAINS (lunch and dinner) ----------
  {
    id: "burrito", name: "Slow cooker chicken burrito bowls", slot: "main", serves: 4, prep: "sunday",
    kcal: 760, p: 56, c: 86, f: 20, fib: 16,
    plants: ["black beans", "corn", "tomatoes", "onion", "peppers", "brown rice", "avocado", "lime"],
    tags: ["slowcooker", "portable"],
    ing: [["Boneless skinless chicken thighs", 900, "g", 1], ["Black beans (540 ml can)", 2, "cans", 5],
          ["Corn kernels (341 ml can)", 1, "cans", 5], ["Mild salsa", 1, "jar", 5],
          ["Onions", 1, "", 0], ["Bell peppers", 2, "", 0], ["Brown rice", 360, "g", 4],
          ["Avocados", 2, "", 0], ["Limes", 2, "", 0], ["Plain Greek yogurt (0-2%)", 200, "g", 2],
          ["Taco seasoning (low sodium)", 1, "packet", 7]],
    how: "Slow cooker: chicken, salsa, beans, corn, onion, peppers and seasoning. Low 6 h or high 3.5 h. Shred. Cook rice. Portion into 4 containers. Add half an avocado, lime and Greek yogurt (as sour cream) when eating."
  },
  {
    id: "chili", name: "Slow cooker beef & bean chili", slot: "main", serves: 4, prep: "sunday",
    kcal: 720, p: 52, c: 70, f: 22, fib: 18,
    plants: ["kidney beans", "tomatoes", "onion", "peppers", "carrots", "garlic", "potatoes"],
    tags: ["slowcooker"],
    ing: [["Extra lean ground beef", 700, "g", 1], ["Red kidney beans (540 ml can)", 2, "cans", 5],
          ["Diced tomatoes (796 ml can)", 1, "cans", 5], ["Onions", 1, "", 0], ["Bell peppers", 2, "", 0],
          ["Carrots", 2, "", 0], ["Garlic", 3, "cloves", 0], ["Yellow potatoes", 1000, "g", 0],
          ["Chili powder + cumin", 1, "jar", 7]],
    how: "Brown the beef. Add everything except potatoes to the slow cooker, low 7 h. Bake or microwave potatoes and serve the chili over them. Keep the spice mild if reflux is acting up."
  },
  {
    id: "curry", name: "Slow cooker chicken & chickpea curry (mild)", slot: "main", serves: 4, prep: "sunday",
    kcal: 740, p: 55, c: 80, f: 19, fib: 14,
    plants: ["chickpeas", "tomatoes", "cauliflower", "onion", "garlic", "ginger", "coconut", "brown rice"],
    tags: ["slowcooker", "reflux-friendly"],
    ing: [["Boneless skinless chicken breasts", 900, "g", 1], ["Chickpeas (540 ml can)", 2, "cans", 5],
          ["Diced tomatoes (796 ml can)", 1, "cans", 5], ["Light coconut milk (400 ml)", 1, "cans", 5],
          ["Cauliflower", 1, "head", 0], ["Onions", 1, "", 0], ["Garlic", 3, "cloves", 0],
          ["Fresh ginger", 1, "piece", 0], ["Brown rice", 360, "g", 4], ["Mild curry powder", 1, "jar", 7]],
    how: "Everything except rice into the slow cooker, low 6 h. Break up chicken. Serve over brown rice."
  },
  {
    id: "lemonchicken", name: "Slow cooker lemon garlic chicken & potatoes", slot: "main", serves: 4, prep: "sunday",
    kcal: 700, p: 54, c: 66, f: 22, fib: 10,
    plants: ["potatoes", "green beans", "carrots", "lemon", "garlic", "oregano"],
    tags: ["slowcooker", "reflux-friendly"],
    ing: [["Boneless skinless chicken thighs", 900, "g", 1], ["Baby potatoes", 1200, "g", 0],
          ["Green beans", 400, "g", 0], ["Carrots", 4, "", 0], ["Lemons", 2, "", 0],
          ["Garlic", 4, "cloves", 0], ["Dried oregano", 1, "jar", 7], ["Olive oil", 2, "tbsp", 7]],
    how: "Potatoes and carrots on the bottom, chicken on top with garlic, lemon juice, oregano and oil. Low 6 h. Steam the green beans and add when portioning."
  },
  {
    id: "bolognese", name: "Slow cooker beef & lentil bolognese", slot: "main", serves: 4, prep: "sunday",
    kcal: 780, p: 52, c: 96, f: 18, fib: 17,
    plants: ["lentils", "tomatoes", "carrots", "celery", "onion", "zucchini", "mushrooms", "wheat"],
    tags: ["slowcooker"],
    ing: [["Extra lean ground beef", 500, "g", 1], ["Red lentils", 200, "g", 4],
          ["Crushed tomatoes (796 ml can)", 1, "cans", 5], ["Carrots", 2, "", 0], ["Celery", 2, "stalks", 0],
          ["Onions", 1, "", 0], ["Zucchini", 1, "", 0], ["Mushrooms", 227, "g", 0],
          ["Whole wheat spaghetti", 400, "g", 4], ["Parmesan", 60, "g", 2]],
    how: "Brown the beef. Into the slow cooker with lentils, tomatoes, diced veg and 250 ml water, low 7 h. Cook pasta fresh or portion it in. Parmesan on top."
  },
  {
    id: "salmon", name: "Sheet-pan salmon, sweet potato & broccoli", slot: "main", serves: 2, prep: "fresh",
    kcal: 710, p: 46, c: 58, f: 30, fib: 11,
    plants: ["sweet potato", "broccoli", "asparagus", "lemon"],
    tags: ["reflux-friendly"],
    ing: [["Salmon fillets", 2, "", 1], ["Sweet potatoes", 2, "", 0], ["Broccoli", 1, "head", 0],
          ["Asparagus", 1, "bunch", 0], ["Lemons", 1, "", 0], ["Olive oil", 1, "tbsp", 7]],
    how: "Sweet potato cubes at 425°F for 15 min. Add broccoli, asparagus and salmon, roast 12 more min. Lemon over everything. Makes 2 portions, so tomorrow's lunch is done."
  },
  {
    id: "tunawrap", name: "Tuna wraps + fruit (travel)", slot: "main", serves: 1, prep: "fresh",
    kcal: 680, p: 50, c: 70, f: 20, fib: 12,
    plants: ["wheat", "cucumber", "peppers", "lettuce", "apple"],
    tags: ["portable"],
    ing: [["Canned tuna (170 g)", 1.5, "cans", 5], ["Large whole wheat tortillas", 2, "", 3],
          ["Plain Greek yogurt (0-2%)", 60, "g", 2], ["Cucumber", 0.5, "", 0], ["Bell peppers", 0.5, "", 0],
          ["Romaine lettuce", 0.25, "head", 0], ["Apples", 1, "", 0]],
    how: "Mix tuna with Greek yogurt, salt and pepper. Fill tortillas with tuna, lettuce, cucumber and pepper. Wrap tight in foil for the bus. Apple on the side."
  },

  // ---------- SNACKS ----------
  {
    id: "yogberries", name: "Greek yogurt, berries & chia", slot: "snack", serves: 1, prep: "fresh",
    kcal: 300, p: 26, c: 30, f: 8, fib: 7,
    plants: ["raspberries", "chia"],
    tags: ["fermented", "reflux-friendly"],
    ing: [["Plain Greek yogurt (0-2%)", 200, "g", 2], ["Frozen mixed berries", 100, "g", 6], ["Chia seeds", 10, "g", 4]],
    how: "Thaw berries in the microwave for 30 s, stir into yogurt with chia."
  },
  {
    id: "applepb", name: "Apple + peanut butter + cheese", slot: "snack", serves: 1, prep: "fresh",
    kcal: 340, p: 13, c: 30, f: 20, fib: 6,
    plants: ["apple", "peanuts"],
    tags: ["portable"],
    ing: [["Apples", 1, "", 0], ["Natural peanut butter", 1.5, "tbsp", 4], ["Cheese strings", 1, "", 2]],
    how: "Slice the apple and dip."
  },
  {
    id: "hummus", name: "Hummus, veggies & pita", slot: "snack", serves: 1, prep: "fresh",
    kcal: 360, p: 13, c: 46, f: 14, fib: 10,
    plants: ["chickpeas", "carrots", "cucumber", "peppers", "wheat"],
    tags: ["portable"],
    ing: [["Hummus", 80, "g", 2], ["Baby carrots", 100, "g", 0], ["Cucumber", 0.5, "", 0],
          ["Bell peppers", 0.5, "", 0], ["Whole wheat pitas", 1, "", 3]],
    how: "Cut veggies on Sunday into a container so this is grab-and-go."
  },
  {
    id: "cottage", name: "Cottage cheese, kiwi & almonds", slot: "snack", serves: 1, prep: "fresh",
    kcal: 320, p: 30, c: 22, f: 12, fib: 5,
    plants: ["kiwi", "almonds"],
    tags: ["reflux-friendly"],
    ing: [["Cottage cheese (2%)", 200, "g", 2], ["Kiwis", 2, "", 0], ["Almonds", 20, "g", 4]],
    how: "Two kiwis a day is one of the better-studied foods for regularity."
  },
  {
    id: "trailmix", name: "Trail mix + banana", slot: "snack", serves: 1, prep: "fresh",
    kcal: 360, p: 9, c: 40, f: 20, fib: 6,
    plants: ["almonds", "walnuts", "cacao", "banana"],
    tags: ["portable"],
    ing: [["Almonds", 20, "g", 4], ["Walnuts", 15, "g", 4], ["Dark chocolate (70%+)", 15, "g", 4], ["Bananas", 1, "", 0]],
    how: "Bag a few portions on Sunday for travel days."
  },

  // ---------- GAME DAY ----------
  {
    id: "pregame", name: "Rice cakes, banana & honey", slot: "pregame", serves: 1, prep: "fresh",
    kcal: 300, p: 8, c: 58, f: 6, fib: 4,
    plants: ["banana", "rice", "peanuts"],
    tags: ["portable", "reflux-friendly"],
    ing: [["Rice cakes", 3, "", 4], ["Bananas", 1, "", 0], ["Honey", 1, "tbsp", 7], ["Natural peanut butter", 0.5, "tbsp", 4]],
    how: "60 to 90 min before warm-up. Low fibre and low fat on purpose so it sits light."
  },
  {
    id: "recovery", name: "Chocolate milk + chicken wrap", slot: "recovery", serves: 1, prep: "fresh",
    kcal: 640, p: 50, c: 74, f: 15, fib: 7,
    plants: ["wheat", "lettuce", "tomatoes"],
    tags: ["portable", "reflux-friendly"],
    ing: [["Chocolate milk (1%)", 500, "ml", 2], ["Large whole wheat tortillas", 1, "", 3],
          ["Cooked chicken breast strips", 120, "g", 1], ["Romaine lettuce", 0.25, "head", 0], ["Tomatoes", 1, "", 0]],
    how: "Drink the milk within 30 min of the final buzzer. Eat the wrap on the bus. Keep it mild if it's late."
  }
];

/* ---------------------------------------------------------------------
   EXERCISES
   group: what it trains. Used to suggest swaps.
   --------------------------------------------------------------------- */
const EXERCISES = {
  trapdl:   { name: "Trap bar deadlift",               group: "hinge",   cue: "Hips back, chest proud, drive the floor away." },
  rdl:      { name: "Romanian deadlift",               group: "hinge",   cue: "Soft knees, push hips back until hamstrings stretch." },
  hipthrust:{ name: "Barbell hip thrust",              group: "hinge",   cue: "Chin tucked, ribs down, squeeze at the top." },
  frontsq:  { name: "Front squat",                     group: "squat",   cue: "Elbows high, sit between your heels." },
  gobletsq: { name: "Goblet squat",                    group: "squat",   cue: "Hold the bell at chest, knees track over toes." },
  rfess:    { name: "Rear-foot elevated split squat",  group: "single",  cue: "Front shin slightly forward, control down." },
  latlunge: { name: "Lateral lunge",                   group: "single",  cue: "Sit into the hip, keep the other leg straight. Stride-specific." },
  stepup:   { name: "Dumbbell step-up",                group: "single",  cue: "Drive through the top foot, no push from the back." },
  dbbench:  { name: "Dumbbell bench press",            group: "push",    cue: "Shoulder blades pinned, elbows about 45°." },
  landmine: { name: "Half-kneeling landmine press",    group: "push",    cue: "Squeeze the down-knee glute, press up and forward." },
  pushup:   { name: "Weighted push-up",                group: "push",    cue: "Body in one line, chest to the floor." },
  pullup:   { name: "Pull-up",                         group: "pull",    cue: "Full hang to chin over bar. Add weight when 8 is easy." },
  csrow:    { name: "Chest-supported dumbbell row",    group: "pull",    cue: "Pull elbows to hips, pause at the top." },
  cablerow: { name: "Seated cable row",                group: "pull",    cue: "Tall chest, squeeze shoulder blades." },
  boxjump:  { name: "Box jump",                        group: "power",   cue: "Jump high, land soft and quiet. Step down." },
  bound:    { name: "Lateral bound (stick landing)",   group: "power",   cue: "Push sideways like a crossover, hold the landing 2 s." },
  mbthrow:  { name: "Med ball rotational throw",       group: "power",   cue: "Load the back hip, throw through the wall. Shot power." },
  copen:    { name: "Copenhagen plank",                group: "core",    cue: "Top leg on bench, hips high. Groin-strain insurance." },
  pallof:   { name: "Pallof press",                    group: "core",    cue: "Resist the twist, press out, hold 2 s." },
  deadbug:  { name: "Dead bug",                        group: "core",    cue: "Low back flat, move slow." },
  bikesprint:{ name: "Bike sprints",                   group: "cardio",  cue: "15 s all-out, 45 s easy. Builds your repeat-shift engine." },
  zone2:    { name: "Zone 2 bike or incline walk",     group: "cardio",  cue: "Easy enough to talk in full sentences." },
  hip9090:  { name: "90/90 hip switches",              group: "mobility",cue: "Sit tall, rotate knees side to side slowly." },
  couch:    { name: "Couch stretch",                   group: "mobility",cue: "Knee at the wall, squeeze glute. Opens hip flexors from skating." },
  adductor: { name: "Adductor rock-back",              group: "mobility",cue: "On all fours, one leg out wide, rock hips back." },
  tspine:   { name: "Open book (T-spine)",             group: "mobility",cue: "Lie on side, rotate top arm open, follow with eyes." },
  squathold:{ name: "Deep squat hold",                 group: "mobility",cue: "Hold something if needed, breathe low." },
  hang:     { name: "Dead hang",                       group: "mobility",cue: "Relax shoulders, decompress the spine." }
};

// Starting workouts. You can edit them in the app; this is only the first version.
const DEFAULT_WORKOUTS = [
  {
    id: "A", name: "Lift A: strength + push",
    items: [
      { ex: "trapdl",  sets: 4, reps: "5" },
      { ex: "rfess",   sets: 3, reps: "8 each" },
      { ex: "dbbench", sets: 3, reps: "8" },
      { ex: "csrow",   sets: 3, reps: "10" },
      { ex: "copen",   sets: 2, reps: "20 s each" },
      { ex: "bikesprint", sets: 6, reps: "15 s", finisher: true }
    ]
  },
  {
    id: "B", name: "Lift B: power + pull",
    items: [
      { ex: "bound",    sets: 3, reps: "4 each" },
      { ex: "frontsq",  sets: 4, reps: "5" },
      { ex: "pullup",   sets: 4, reps: "6-8" },
      { ex: "landmine", sets: 3, reps: "8 each" },
      { ex: "latlunge", sets: 3, reps: "8 each" },
      { ex: "pallof",   sets: 2, reps: "10 each" }
    ]
  },
  {
    id: "M", name: "Mobility flush (10 min)",
    items: [
      { ex: "hip9090",   sets: 1, reps: "10 each" },
      { ex: "couch",     sets: 1, reps: "60 s each" },
      { ex: "adductor",  sets: 1, reps: "10 each" },
      { ex: "tspine",    sets: 1, reps: "8 each" },
      { ex: "squathold", sets: 1, reps: "60 s" },
      { ex: "hang",      sets: 1, reps: "30 s" }
    ]
  },
  {
    id: "Z", name: "Zone 2 cardio",
    items: [{ ex: "zone2", sets: 1, reps: "30-40 min" }]
  }
];

/* ---------------------------------------------------------------------
   GUT TIPS shown in the Gut tab.
   --------------------------------------------------------------------- */
const GUT_TIPS = [
  ["Raise fibre slowly", "Add about 5 g a week toward your target. Jumping straight to high fibre is a common cause of extra gas and bloating."],
  ["Drink with the fibre", "Fibre needs water to work. Aim for pale yellow urine, more on game days."],
  ["Live yogurt daily", "Greek yogurt is your main fermented food. One serving a day is a good habit."],
  ["Eat 30 different plants a week", "Variety feeds a wider range of gut bacteria. Herbs, nuts, seeds and beans all count."],
  ["Reflux: space food and bed", "Finish big meals 3 hours before lying down. On late game nights, keep the post-game meal smaller and milder."],
  ["Reflux triggers to test", "Common ones are spicy food, coffee on an empty stomach, alcohol, big fatty meals and carbonated drinks. Log them and see."],
  ["Walk after meals", "10 minutes of walking after eating helps digestion and bloating."],
  ["Eat slower", "Gulping food and talking while eating swallows air, which adds to gas. Chew well."],
  ["Keep meal times regular", "Your gut likes a rhythm. Travel days throw it off, so pack food."],
  ["Sleep counts", "Poor sleep is linked with worse gut symptoms. The app compares the two once you have a week of logs."]
];

const RED_FLAGS = "See a doctor soon if you notice blood in your stool or black stools, unplanned weight loss, trouble swallowing, vomiting, pain that wakes you up, or symptoms that last more than a few weeks. Bloating, gas, irregularity and reflux together are worth a check-up anyway. This app is general guidance, not medical advice.";


/* ---------------------------------------------------------------------
   SCHEDULE UPDATES
   Claude adds your schedule here. The app loads each update once (by id)
   the next time it opens. After that, changes you make in the app win.
   --------------------------------------------------------------------- */
const SCHEDULE_UPDATES = [
  {
    id: "2026-12-finals",
    note: "Finals and practice schedule added",
    days: {
      "2026-12-07": {"type": "practice", "t": {"practice": "16:15", "practiceEnd": "17:15"}},
      "2026-12-08": {"type": "practice", "t": {"practice": "16:15", "practiceEnd": "17:15"}},
      "2026-12-09": {"type": "practice", "t": {"practice": "16:15", "practiceEnd": "17:15"}},
      "2026-12-10": {"type": "practice", "t": {"practice": "16:15", "practiceEnd": "17:15"}},
      "2026-12-11": {"type": "rest"},
      "2026-12-12": {"type": "rest", "classes": false, "events": [{"time": "09:00", "end": "11:00", "label": "Business 100 final", "note": "Solid breakfast 1-2 h before, bring water"}]},
      "2026-12-13": {"type": "rest", "classes": false},
      "2026-12-14": {"type": "practice", "t": {"practice": "16:15", "practiceEnd": "17:15"}, "classes": false},
      "2026-12-15": {"type": "practice", "t": {"practice": "16:15", "practiceEnd": "17:15"}, "classes": false, "events": [{"time": "19:00", "end": "22:00", "label": "Sociology 100 final", "note": "Eat dinner right after practice, bring water and a snack"}]},
      "2026-12-16": {"type": "practice", "t": {"practice": "16:15", "practiceEnd": "17:15"}, "classes": false},
      "2026-12-17": {"type": "practice", "t": {"practice": "16:15", "practiceEnd": "17:15"}, "classes": false},
      "2026-12-18": {"type": "rest", "classes": false},
      "2026-12-19": {"type": "rest", "classes": false, "events": [{"time": "14:00", "end": "17:00", "label": "English 100 final", "note": "Eat lunch 1-2 h before, bring water"}]},
      "2026-12-20": {"type": "rest", "classes": false},
      "2026-12-21": {"classes": false},
      "2026-12-22": {"classes": false},
      "2026-12-23": {"classes": false},
      "2026-12-24": {"classes": false},
      "2026-12-25": {"type": "rest", "classes": false},
      "2026-12-26": {"type": "rest", "classes": false},
      "2026-12-27": {"type": "rest", "classes": false},
      "2026-12-28": {"classes": false},
      "2026-12-29": {"classes": false},
      "2026-12-30": {"classes": false},
      "2026-12-31": {"classes": false}
    }
  }
];
