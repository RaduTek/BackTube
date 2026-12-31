# Layout screenshots

The version switchers show screenshots from `static/site_assets/backtube/versions/`. The
quick layout switcher picks the one for the type of page it is opened on, and falls back
to the home page's if a layout has none. The settings page always shows the home page's.

| Page | File | Address |
| --- | --- | --- |
| Home | `<year>.jpg` | `/` |
| Watch | `<year>-watch.jpg` | [`/watch?v=jNQXAC9IVRw`](https://www.youtube.com/watch?v=jNQXAC9IVRw) ("Me at the zoo" by jawed) |
| Playlist | `<year>-playlist.jpg` | [`/playlist?list=PLXKAG8g1Ls_Ax-SU7rCgyiGWjylB5NHL-`](https://www.youtube.com/playlist?list=PLXKAG8g1Ls_Ax-SU7rCgyiGWjylB5NHL-) ("important videos" by Tim) |
| Channel | `<year>-channel.jpg` | [`/user/nigahiga`](https://www.youtube.com/user/nigahiga) |

nigahiga was one of the most subscribed channels of the era. Its newest uploads are about
six years old, so the page doesn't look as modern as those of channels that are still active.

## Taking them

The watch, playlist and channel screenshots were taken on 31 December 2026 with
[Playwright](https://playwright.dev/python/) and headless Chromium:

1. Run a separate BackTube with its own database and cache, so that the visits don't count
   in the statistics of the real one. Drop the database afterwards.

   ```sh
   BACKTUBE_MONGO_DB=backtube_shots BACKTUBE_CACHE_DIR=/tmp/backtube-shots \
     flask --app app run --port 5077 --with-threads
   ```

2. Start Chromium with these arguments. The second lets the video play by itself, and the
   third gives the server a neutral name, as the pages of 2009 and 2010 show their own address.

   ```
   --mute-audio
   --autoplay-policy=no-user-gesture-required
   --host-resolver-rules=MAP backtube 127.0.0.1:5077
   ```

3. For each layout, open the page on `http://backtube` in a new browser context, with the
   cookie `backtube_preferred_version` set to the year. The window is 1000x700, or 1070x749
   for 2013, whose page is wider. Both have the proportions of the final image.
4. Wait for the page to load, and then:
   - on the watch page, until the video's `currentTime` is at least 5.1 seconds, when Jawed
     faces the camera. It keeps playing, so that the player shows its controls as in use.
   - on the others, 1.5 seconds more for the images and the player.
5. Capture the window as a PNG, not the full page, and scale it down with ImageMagick:

   ```sh
   magick watch-2012.png -filter Lanczos -resize '460x322!' -strip -quality 88 \
     static/site_assets/backtube/versions/2012-watch.jpg
   ```

The pages show today's view counts, related videos and uploads, so new screenshots will
differ from these. Retake a page's screenshots for all layouts together to keep them alike.

## Adding a layout or a page type

A new layout needs at least `<year>.jpg`. For another type of page, add its endpoints to
`PAGE_TYPES` in `pages/backtube.py`, and its screenshots as `<year>-<type>.jpg`.
