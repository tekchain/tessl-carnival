# Hook a Duck

Rubber ducks float round the stream in a loop. Some are silly, some have gone
quite crazy, and a couple are distinctly spooky. Hook them as they float by.

## How to play

- Move the mouse to aim the hook. The dashed ring shows where it will land.
- Click to cast: the hook drops down the line and catches the duck under it the
  moment it reaches the water. Aim a little ahead of a moving duck.
- You have 10 casts. The round ends when the last cast is back up.
- Click again on the game over screen to play another round.

## Scoring

Each duck has a number on its base, and a hooked duck scores that number. The
look of a duck hints at what is underneath:

| Duck   | Looks like                                 | Points   |
| ------ | ------------------------------------------ | -------- |
| Silly  | Yellow, with googly eyes                   | 5 or 10  |
| Crazy  | Pink with a blue head, spinning eyes       | 10 or 20 |
| Spooky | Pale and flickering, with glowing red eyes | 50       |

A hooked duck is off the stream for 2 seconds, then floats back. A cast that
lands in empty water scores nothing.

Your final score is saved to the carnival's score board when the round ends.

## Files

- `game.ts`: the game logic (`createState`, `aim`, `cast`, `step`, `duckAt`,
  `duckPosition`) and the `hookADuck` entry, the default export the midway finds.
- `game.test.ts`: tests for the game logic.
