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
