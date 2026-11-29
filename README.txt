CityShake (self-hosted)

1. Install Node.js (version 18 or newer) from https://nodejs.org
2. Open a terminal in this folder and run:
     npm install
     npm start
3. Open http://localhost:3000 in your browser.

Play with friends
- Same Wi-Fi: find your computer's local IP (for example 192.168.1.20) and have friends open http://192.168.1.20:3000
- Over the internet, option A (quick test): run a tunnel such as
     npx localtunnel --port 3000
  and share the https link it prints.
- Over the internet, option B (always on): deploy this folder to a host that supports Node.js and WebSockets
  (Render, Railway, Fly.io). Build command: npm install. Start command: npm start.

How to start a game
- The host enters a name and presses "Create room", then shares the room code.
- Friends enter a name and the code and press "Join room".
- The host presses "Start game" once everyone is in the lobby (2 to 4 players).
