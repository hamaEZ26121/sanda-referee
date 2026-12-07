# Sanda Referee – public server

Zero dependencies. Needs Node 18+.

## Run on your computer (test)
    node server.js
Open http://localhost:3000  (other devices on the same Wi-Fi: http://YOUR-PC-IP:3000)

## Put it online for free (Render.com)
1. Create a GitHub repository and upload these files (server.js, package.json, public/).
2. On render.com: New > Web Service > connect the repository.
3. Runtime: Node. Build command: (empty). Start command: `node server.js`. Plan: Free.
4. Render gives you a public https link. Open it on every device.
Railway.app, Fly.io, or any VPS with Node work the same way (`node server.js`, port from the PORT variable).

## How judges connect
- Chief referee: "Create ring", gets a 4-letter code.
- Everyone else: enter the code and their name, then pick their seat.
- Keep the chief referee's device open during the bout (it counts the points).

Notes: scores live in server memory, so a server restart clears the ring (the chief device restores it automatically when it reconnects). Free hosts may sleep after inactivity; open the link once before the event to wake it.

## Saving the result as a file
On the chief referee screen, press **Save result file**. It downloads one stand-alone `.html` file with the full score sheet
(both fighters, every round, each judge's score, recorder points, penalties, winner, event log).
- It needs no server and no internet: open it on any phone or computer, e-mail it, or upload it to any file host / Drive / WhatsApp.
- It has a Print / Save as PDF button.
- The raw data is embedded in the file (`<script id="sanda-data">`) if you ever want to re-import it.
Save after each bout, because the server only keeps scores in memory.

## Roles (v2)
- **Recorder** starts and stops the clock (big button at the top of the recorder screen). The chief screen has no clock button.
- **Corner judges**: tap = 1 point, double tap = 2 points, **swipe down on a side = erase that judge's last point** for that fighter (works while the clock is paused).
- **Chief** can correct each judge's points with the - / + buttons in the judges table.
- **Display screen** shows only the fighters, the round and clock, and five judge circles (they light up when a judge scores, without showing the score). When the chief picks the round winner, the circles turn red / blue / grey to show each judge's vote and the winner is announced.
- **Players from Excel**: on the chief screen press *Import players* and choose an `.xlsx` or `.csv` file with columns Name, Association, Weight, Category (press *Template* for an example). Then choose the red and blue fighters from the two drop-down lists. The list is kept on the chief's device.
- **Corner screen**: blue is on the left, red on the right. A judge who scores a round equal shows as a half red / half blue circle on the display.
- The old manual fighter fields (category, name, association, weight) are gone; fighters come from the imported list, and only the photo upload stays.

## Serverless (free) version
See `README_FIREBASE.md`: host the `public` folder anywhere and use a free Firebase Realtime Database instead of `server.js`.
