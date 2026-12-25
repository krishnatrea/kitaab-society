# Putting Kitaab Society online

The site runs on one small [Fly.io](https://fly.io) machine in Singapore, with a 1 GB disk for new books, voices and the spending log. `fly.toml` holds the settings and `Dockerfile` builds the image. `.dockerignore` lets in only the files named there, so `.env` and private books stay on your computer.

Run everything from this folder.

## First time

1. Install Fly's tool and make an account. Fly may ask for a card.

   ```bash
   brew install flyctl
   ```

   ```bash
   fly auth signup
   ```

2. Reserve the name. If it is taken, choose another and change `app` in `fly.toml` to match.

   ```bash
   fly apps create kitaab-society
   ```

3. Make a judge code. It is saved in `.env`, next to your Sarvam key.

   ```bash
   printf '\nKITAAB_JUDGE=%s\n' "$(openssl rand -hex 12)" >> .env
   ```

4. Send both secrets to Fly. They are not shown on the screen.

   ```bash
   fly secrets import --stage < .env
   ```

5. Go online. **From here the site is public.** `--ha=false` keeps it to one machine, because the disk and the spending log belong to one machine.

   ```bash
   fly deploy --ha=false
   ```

The site is then at `https://kitaab-society.fly.dev`.

## The judge link

`https://kitaab-society.fly.dev/#/judge/CODE`, with the `KITAAB_JUDGE` value from `.env` as `CODE`. The page remembers the code and removes it from the address bar.

- The live site has no daily credit limit. If you set one, `KITAAB_JUDGE_KEEP` of those credits a day are only for people with this link.
- Judges get five times the usual hourly limits, and do not wait behind a visitor's new book.
- Share it only with judges. If it leaks, change the code and repeat step 4 without `--stage`.

## Afterwards

| To | Do |
| --- | --- |
| Put up a new version | `fly deploy --ha=false`. Not while a book is being made: that book would be lost |
| See errors | `fly logs`. What people say and their addresses are never logged |
| Set a daily credit limit | `KITAAB_DAILY` in `fly.toml` is `inf` (no limit). Write a number instead, then deploy |
| Stop spending at once | `fly secrets unset SARVAM_API_KEY`. Recorded books still play |
| Take it all down | `fly apps destroy kitaab-society`. This deletes the site and its books for good |

Never run `fly scale count 2`: a second machine would have its own disk and its own daily limit.

## Try the image on your computer

This needs Docker and spends nothing: without a key, only the recorded books play.

```bash
docker build -t kitaab . && docker run --rm -p 8140:8080 -e HOST=0.0.0.0 -e PORT=8080 kitaab
```
