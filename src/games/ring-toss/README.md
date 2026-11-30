# Ring Toss

Land rings on the necks of the bottles at the back of the booth before you run out.

## How to play

- Move the mouse to aim. The cross shows where a ring thrown now would land.
- Your hand sways from side to side, so the cross drifts: time your throw.
- Click to toss a ring. You have 8 rings, and the round ends when the last one has landed.
- Click again on the game over screen to play another round.

## Scoring

A ring scores when it lands within 14 px of a bottle's neck. Each bottle holds one
ring, so a ring that lands on a bottle that already has one misses.

| Row    | Points |
| ------ | ------ |
| Back   | 30     |
| Middle | 20     |
| Front  | 10     |

Your final score is saved to the carnival's score board when the round ends.

## Files

- `game.ts`: the game logic (`createState`, `toss`, `step`, `sway`, `bottleAt`) and the
  `ringToss` entry, the default export the midway finds.
- `game.test.ts`: tests for the game logic.
