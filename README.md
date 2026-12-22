# Campus Food League

A responsive static prototype for a campus food competition. Students form squads of 4–10, join a food challenge and contribute to a shared 100-student milestone.

## Run locally

Keep `index.html`, `league.js`, `app.js` and `campus-food-league-hero.png` together. Open `index.html` in a modern browser. For a consistent browser storage origin, you can also run `python3 -m http.server 8000` from this folder and visit `http://localhost:8000`.

## Demo walkthrough

1. Open Overview. The seeded campus starts with 68 students across 12 squads.
2. Open Squads and join Chai Circle, or create one with 4–10 starting members and a captain name. Chai Circle starts with the featured challenge available.
3. Return to Overview to see the updated student count and milestone.
4. Open Challenges, join Lunch Rush League and mark the demo activity complete. The squad gains 50 points once and the leaderboard updates.
5. Reload to confirm the profile, roster and challenge state persist. Use Reset demo data in the footer to restore the starting campus.

The demo supports one local profile and one squad membership per browser origin. Creating a squad records the selected number as a simulated roster. Joining adds one student. There is no account system or shared database. Other devices and browsers have independent data. Older versions' local data is kept separate because their membership records cannot be reliably reconstructed. Browser storage may be unavailable or cleared by the browser.

## GitHub Pages deployment

1. Open the [repository](https://github.com/kritee-hub/campus-food-league). Upload the contents of this folder to the repository root on the intended branch. Keep the filenames and image together. Include this README and the presentation guide if useful.
2. Commit the upload through GitHub. If a file already exists, review the replacement before committing.
3. Open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select the branch containing these files and **/(root)**, then select **Save**.
4. Wait for the Pages deployment to finish. GitHub says publishing can take up to 10 minutes. Open the URL shown in Pages settings. The expected project URL is `https://kritee-hub.github.io/campus-food-league/` if the repository name and account remain unchanged.
5. Verify the hero image loads, create or join a squad, complete the challenge and reload. Check the Pages deployment run in Actions if the site fails to publish.

GitHub Pages availability depends on repository visibility and plan. See [GitHub's publishing-source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## What is simulated

The seeded squads, group-order figure, reward pool and reward values are illustrative. Roster totals, challenge enrollment, squad points and milestone progress are calculated from the saved demo state. Challenge completion is self-reported. No Swiggy API, payment, order verification, invitations or reward issuance is implemented.

The proposed acquisition, repeat engagement, group ordering and word-of-mouth effects are hypotheses for a future pilot. A production version would need partner approval, consent and identity handling, a shared service, verified eligibility and an agreed reward budget.

## Presentation

See [PITCH.md](PITCH.md) for a short pitch, live demo sequence and judge questions.

## Food journey demo

Open **Food journey** to select a Dorm Explorer, Regular Orderer or League Captain profile. Choose a sample hostel and floor, browse fictional menus, build a solo or squad basket, and review a simulated order. Advance the delivery timeline to settle 20 demo league points for a squad order.

The food journey and its missions are browser-local simulations. No live Swiggy connection, payment, campus verification or real order occurs. See [DEMO-GUIDE.md](DEMO-GUIDE.md) for the walkthrough.
