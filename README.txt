TEAM DOMINOES
=============

Play on your own:   open index.html in any browser.

Play online with friends (no accounts needed):
The game has to be on a website so friends can open it. Free and easy options:

  * Netlify Drop  - go to https://app.netlify.com/drop and drag this whole folder onto the page.
                    You get a link like https://something.netlify.app straight away.
  * GitHub Pages  - create a repository, upload index.html, then Settings > Pages >
                    Deploy from branch "main". Link: https://YOURNAME.github.io/REPO/

Then:
  1. You open the link, tap "Play online", enter your name, "Create a table".
  2. Send friends the link and the 4-letter code.
  3. They tap "Play online" > "Join table" and enter the code.
  4. Pick seats (partners sit opposite), choose a mode, tap "Start game".
     Empty seats are played by the computer.

Notes
  * The game runs on the phone that created the table - keep it open and the screen on.
  * Phones connect directly to each other (PeerJS, built into the file). It needs internet;
    a few strict mobile or work networks may block the connection - try Wi-Fi if one fails.
  * If someone drops out, a bot plays for them; rejoining with the same code gives the seat back.
