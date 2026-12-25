# Slimes Want Cake

A one-finger arcade game. Slimes want your cake. Draw a ring of icing around them before they reach it.

**Play:** https://pphill00.github.io/slimes-want-cake/
**Download:** https://pphill00.github.io/slimes-want-cake/slimes-want-cake.zip (unzip it and open `index.html`)

- Mouse or finger: draw a line and close it into a ring. Every slime inside pops.
- After each wave, pick a treat. A slime king comes every fifth wave.
- At the end, send a friend a link to play the same slimes and beat your score.
- `P` pauses. `M` turns the sound off.

The game is one HTML file with no libraries and no outside files. The pictures and the music come from its own code.

Made with Claude Code (Anthropic), which wrote the code, the drawings, the music and the tests.

## Tests

`node test.mjs 1 1280x720 mid` plays the game with a test player. `python test_page.py` checks the page in Microsoft Edge (needs Playwright).
