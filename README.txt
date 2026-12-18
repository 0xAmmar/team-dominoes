TEAM DOMINOES
=============

Play on your own:   open index.html in any browser (keep the css/ and js/ folders next to it).

Play online with friends (no accounts needed):
The game has to be on a website so friends can open it. Free and easy options:

  * Netlify Drop  - go to https://app.netlify.com/drop and drag this whole folder onto the page.
                    You get a link like https://something.netlify.app straight away.
  * GitHub Pages  - create a repository, upload index.html with the css/ and js/ folders, then Settings > Pages >
                    Deploy from branch "main". Link: https://YOURNAME.github.io/REPO/

Then:
  1. Open the game, tap "Play with friends", enter your name, "Create a table".
  2. In the lobby tap WhatsApp, Share or Copy link and send it to your friends.
  3. They tap the link, enter their name and tap "Join table" (or join with the 4-letter code).
  4. Pick seats (partners sit opposite), choose a mode, tap "Start game".
     Empty seats are played by the computer.

Notes
  * The game runs on the phone that created the table - keep it open and the screen on.
  * Phones connect directly to each other (PeerJS, included in js/vendor). It needs internet;
    a few strict mobile or work networks may block the connection - try Wi-Fi if one fails.
  * If someone drops out, a bot plays for them; rejoining with the same code gives the seat back.

Project structure
  index.html              page layout; loads the files below in this order
  css/style.css           all styles, incl. each skin's colours
  js/vendor/peerjs.min.js PeerJS 1.5.4 (MIT) - phone-to-phone connections
  js/core.js              shared helpers, tile values, tile drawing
  js/engine.js            game rules: deal, play, give rule, scoring, marathon, bots, turn driver
  js/maralayout.js        marathon board: lays every round on one growing table (gap, one screen per round, two ways out)
  js/snake.js             ordinary rounds: where each tile goes on the table (one frame per round, so tiles never move once placed)
  js/skins.js             skins: the tile colours and boards a player can pick (their colours are in css/style.css), and the picker
  js/effects.js           comic pop-ups (NO MOVE!, ROUND OVER!)
  js/sound.js             sound effects, made with Web Audio (no sound files), and when each one plays
  js/render.js            drawing the table, hands, board (incl. the marathon view and map) and round-end screen
  js/online.js            online tables: host/guest logic, seats, reconnects
  js/transport.js         PeerJS connection layer (incl. TURN relay settings)
  js/menus.js             in-game menu, rules, lobby, connection messages
  js/home.js              home screen, settings, invite links (?t=CODE) and sharing
  js/main.js              start-up
  The scripts share one global scope, so their order in index.html matters.
