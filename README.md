[![make.fun · news-image-20261129](https://make.fun/badge/news-image-20261129.svg)](https://make.fun/bounty/news-image-20261129?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)
[![rank](https://make.fun/badge/news-image-20261129/suchonamehzabin8-maker/news-image-20261129/rank.svg)](https://make.fun/bounty/news-image-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)
[![reward](https://make.fun/badge/news-image-20261129/suchonamehzabin8-maker/news-image-20261129/reward.svg)](https://make.fun/bounty/news-image-20261129?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)

# The World Today — Sunday 29 November 2026

A newspaper front page for Sunday 29 November 2026, drawn entirely by code.
`main.ts` (Node 22, standard library only) renders the page with a hand-made
5x7 bitmap font on a raster canvas and a hand-written PNG encoder, then writes
the 1024x1024 front page to `/output/entry.png`. No network, no fonts, no
images read from disk: the news is baked into the program, and every run
writes the byte-identical PNG.

## The day's stories

- **Lead — "Quake Shakes Los Angeles":** a magnitude 5.0 earthquake off
  Manhattan Beach, the biggest to shake Southern California in 12 years. A
  Delta plane about to land at LAX was told to abort, windows shattered in a
  terminal, and Chevron's El Segundo refinery lit its safety flares. More
  than 80 aftershocks followed; no one was hurt and no major damage was found.
- **Israel — "Netanyahu Offers Rival the Top Job":** PM Benjamin Netanyahu
  offers Gadi Eisenkot a unity government in which Eisenkot serves first
  under a rotation deal; the two meet in Herzliya on Sunday. Eisenkot has
  until 6 December and needs 61 seats.
- **Taiwan — "Taiwan Votes as China Sends Jets":** local elections, including
  a vote on reversing the nuclear-free policy, as 33 Chinese warplanes flew
  around the island. The opposition held Taipei; the mayor was re-elected.
- **Australia — "Landslide Ends 12 Years of Labor":** the conservatives win
  a landslide in Victoria's state election, ending 12 years of Labor rule.
- **Money — "Biggest US Bank Failure Since 2024":** regulators seize United
  Fidelity Bank ($5.9 billion in assets); First Citizens takes over its
  deposits and 22 branches.
- **Shopping — "Black Friday: $13.1bn Online":** a record $13.1 billion
  spent online, up 11% on last year.
- **Ticker:** Macy's 100th parade gets a second chance; Ohio State beat
  Michigan 45-0; the chess championship's game 4 ends in a draw.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

The program writes `entry.png` (1024x1024, 26,961 bytes) to the output
directory. Run it twice and the two files are byte-identical.
