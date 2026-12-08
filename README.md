# Hybrid: fitness, diet and gut health app

Your personal app for fat loss, a hybrid athlete build, and a calmer gut. It runs from GitHub Pages and installs on your iPhone home screen like a normal app. It works offline.

## Put it on GitHub (about 10 minutes, all in the browser)

1. Go to github.com, sign in, tap **+** (top right) then **New repository**.
2. Name it `hybrid`. Pick **Public** (GitHub Pages on a free account needs public. Your logs are NOT uploaded; they stay on your phone). Tap **Create repository**.
3. On the new repo page, tap **uploading an existing file**.
4. Drag in every file from this folder: `index.html`, `style.css`, `app.js`, `data.js`, `manifest.json`, `sw.js`, `README.md`, and the `icons` folder (drag the whole folder in). Tap **Commit changes**.
5. Go to **Settings** > **Pages**. Under "Build and deployment", set Source to **Deploy from a branch**, Branch to **main** and folder **/ (root)**. Tap **Save**.
6. Wait 1-2 minutes. Your app is at `https://YOUR-USERNAME.github.io/hybrid/`.

## Install on your iPhone

1. Open that link in **Safari** (not Chrome).
2. Tap the **Share** button, then **Add to Home Screen**, then **Add**.
3. Open it from the home screen icon. Always use the icon, because Safari tabs and the home screen app keep separate data.

## Back up

Your data is saved only on your phone. Every week or two: **Setup > Back up > Save to Files > iCloud Drive**. To move to a new phone, install the app and use **Restore from file**.

## Change things yourself

You can edit any file right on github.com: open the file, tap the pencil icon, change it, tap **Commit changes**. The app picks up the change the next time you open it with internet (sometimes you need to close and reopen it twice).

- **Add or change a recipe:** `data.js`, in the `RECIPES` list. Copy a whole `{ ... },` block, paste it below, and change the details. Give it a new `id`. Ingredient amounts are for the whole batch.
- **Add an exercise:** `data.js`, in `EXERCISES`. Then pick it in the app under Train > Edit workouts.
- **Change colours:** the top of `style.css`.
- **Calorie targets:** in `app.js`, search for `ACTIVITY` (activity per day type) and `- 450` (the daily deficit).

If something breaks after an edit, it's almost always a missing comma or quote in `data.js`. Use the repo's **History** to see your last change.

## Adding your schedule (no code needed)

- **Plan tab:** open any date in the next 2 or 6 weeks. Set the day type, gym and classes, puck drop, bus time, wake and bed, and add your own events (exam, team meeting). "Preview this day" shows the whole day.
- **Add a road trip:** pick leave and back dates and the bus time. Each day becomes an away game or travel day with classes off.
- **Weekly timetable:** add each class once, by weekday. Meals that land in a class get a "pack it" note.
- **Setup:** your normal week and usual times, used for any day you haven't changed.

## What's in it

- **Today:** pick the day type (practice, home game, away game, travel, rest) and toggle gym or classes. The day builds itself: meals, pre-game timing, walks, mobility, kitchen-closed time for reflux. Tick things off. Enter your Whoop recovery, sleep and strain for training advice.
- **Meals:** a week plan built around Sunday slow-cooker prep. Swap any meal. Shows calories, protein and fibre against your target for each day type.
- **Groceries:** made from the meal plan, merged and grouped by Superstore department, with a Find link per item and Copy list.
- **Train:** Lift A and Lift B (strength, power, single-leg, core for hockey), mobility flush and zone 2. Log weight and reps, see last time's numbers and your progress. Body weight log.
- **Gut:** daily check-in (bloating, gas, reflux, stool, water, late eating), plants-per-week count, patterns against sleep, recovery and game days, and habits that help.

General guidance, not medical advice. With bloating, gas, irregularity and reflux together, a check-up with a doctor is a good idea.
