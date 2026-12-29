# BackTube

**One server, many versions of the old YouTube.** BackTube is a self-hosted YouTube front end that serves today's YouTube content through the YouTube websites of the past. Pick the version you want, and switch whenever you like.

![Browsing the BackTube version switcher from 2009 to 2013, then switching to the 2012 layout and landing on its home page](docs/screenshots/version-switcher.gif)

## Choose your YouTube

| Version | What you get |
| --- | --- |
| **2013** | The white design of May 2013: the guide beside every page, the watch page with its tabs, and channels with a large banner |
| **2012** | The 2012 home page with the channel guide, search results, watch pages, comments, channels and playlists |
| **2011** | The same pages in the style of mid-2011, including the old channel design and home page |
| **2010** | The pages of late 2010, with the playlist bar at the bottom of the watch page |
| **2009** | The pages of December 2009: star ratings, and playlists in a panel beside the video |

- **Switch in the browser**: open `/backtube`, browse the screenshots and pick a
  version. There is nothing to restart or configure on the server.
- **Choose on the first visit**: the home page opens the switcher until a version is
  chosen. Set `BACKTUBE_LAYOUT` to start everyone on a specific version instead.
- **Switch with a link**: `/?version=2009` (or `2010` to `2013`) saves that
  version and opens its home page, which is handy for bookmarks.
- **Everyone gets their own**: the choice is saved in that browser's cookies, so
  people sharing a server can each use a different version.
- **Made for old browsers too**: the switcher is written with era appropriate browsers in
  mind, and falls back to a plain form without JavaScript.
- **Built to grow**: each version is a separate set of templates on top of shared
  data code, so more can be easily added.

## What it does

- **Period web interface**: every version is rendered with templates and assets
  from its era. Data comes from YouTube's InnerTube API.
- **Historical front page**: each hour, the home page shows the youtube.com
  front page that the Wayback Machine archived on the same date and hour in
  the year of your chosen version. When no capture is usable, it samples videos
  from a fallback playlist.
- **Video playback**: videos play in the HTML5 player while they are still being
  fetched from YouTube, and are cached on disk. yt-dlp finds the streams.
- **Original Flash player** (optional): the watch page can use YouTube's own
  player SWF from 2009 to 2013 instead, in Flash Player or [Ruffle](https://ruffle.rs).
- **Sharing and embedding**: the Share panel offers links and embed code, and the
  [embedded player](#embedding-videos) works on other sites, in the version you pick.
- **Legacy GData v2 API**: Atom XML feeds under `/feeds/api/...` (videos,
  search, related, comments, standard feeds, playlists, channels and user
  uploads) for old apps and devices. A GData-style YouTube Music API lives under
  `/feeds/api/music/...`.
- **Dashboard**: besides the version switcher, `/backtube` has local view counts,
  the popularity of each version, the most-watched videos and the videos cached
  on disk.

## Running with Docker

The included `docker-compose.yml` starts BackTube and a MongoDB instance:

```sh
docker compose up -d --build
```

Then open <http://localhost:5000>.

Downloaded media is kept in the `cache` volume and the database in the
`mongo_data` volume. To use a different host port, number of workers or default
layout (`BACKTUBE_LAYOUT`), set them in the environment or in a `.env` file next to `docker-compose.yml`:

```sh
BACKTUBE_PORT=8080 BACKTUBE_WORKERS=4 docker compose up -d
```

## Running standalone

You need:

- Python 3.14 or newer
- MongoDB, reachable at `mongodb://localhost:27017` by default
- [Deno](https://deno.com), which yt-dlp uses to solve YouTube's JavaScript
  challenges
- [ffmpeg](https://ffmpeg.org), which makes ordinary MP4s of the separate video and
  audio streams once they are complete, and FLV copies of those for the Flash player

If you don't have MongoDB installed, you can start it in a container:

```sh
docker run -d --name backtube-mongo -p 27017:27017 mongo:7
```

Install the dependencies:

```sh
python -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
```

Start the development server:

```sh
flask --app app run --host 0.0.0.0
```

Or run it with gunicorn, as the Docker image does:

```sh
gunicorn --bind 0.0.0.0:5000 --workers 2 --worker-class gthread --threads 32 app:app
```

The threads matter: a video that is playing can occupy one for its whole length.

Then open <http://localhost:5000>. Cached media is stored in `./cache` unless
`BACKTUBE_CACHE_DIR` says otherwise.

## Configuration

BackTube is configured through environment variables (see `config.py`). The
Flask CLI also reads them from a `.env` file.

| Variable | Default | Description |
| --- | --- | --- |
| `BACKTUBE_MONGO_URI` | `mongodb://localhost:27017` | MongoDB connection string |
| `BACKTUBE_MONGO_DB` | `backtube` | MongoDB database name |
| `BACKTUBE_CACHE_DIR` | `cache` | Directory for downloaded media and cached files |
| `BACKTUBE_LAYOUT` | `selector` | Layout for visitors who haven't chosen one: `2009` to `2013`, or `selector` to send them from the home page to the version switcher |
| `BACKTUBE_PLAYER` | `html5` | Default video player: `html5`, `flash`, or a specific version such as `flash-2010` |
| `BACKTUBE_GDATA_STREAMING` | `True` | Play videos in GData clients while they are fetched; `False` makes those clients wait for the complete file, see [Playback](#playback) |
| `BACKTUBE_STORE_TTL` | `30` | Minutes before cached YouTube data is refreshed |
| `BACKTUBE_ENABLE_PROXY` | `True` | Enable the image and asset proxy |
| `BACKTUBE_ALLOWED_PROXY_HOSTS` | `youtube.com,ytimg.com,yt3.googleusercontent.com,yt3.ggpht.com` | Hosts the proxy may fetch from |
| `BACKTUBE_FRONTPAGE_SCRAPE` | `True` | Show archived front pages (from the year of the layout in use) from the Wayback Machine |
| `BACKTUBE_FRONTPAGE_PLAYLIST` | `PLF5K1Hl3ddFE` | Fallback playlist for the front page; empty disables it |
| `BACKTUBE_FRONTPAGE_API_PLAYLIST` | `True` | Serve the API `recently_featured` feed from the fallback playlist only |
| `BACKTUBE_FRONTPAGE_WINDOW_HOURS` | `12` | Hours either side of the target time to search for a capture |
| `BACKTUBE_FRONTPAGE_TIMEOUT` | `8` | Seconds to wait for a first-time front page fetch before using the fallback |
| `BACKTUBE_INNERTUBE_WEB_VERSION` | `2.20260911.01.00` | InnerTube client version for www.youtube.com |
| `BACKTUBE_INNERTUBE_MUSIC_VERSION` | `1.20261206.14.00` | InnerTube client version for music.youtube.com |
| `BACKTUBE_MEDIA_RETENTION_DAYS` | `30` | Days after its last view (or download) that a cached video is deleted; `0` disables media cleanup |
| `BACKTUBE_PROXY_RETENTION_DAYS` | `30` | Days after it was fetched that a proxied response is deleted; `0` disables proxy cleanup |
| `BACKTUBE_CLEANUP_INTERVAL_HOURS` | `6` | Hours between background cache cleanups; `0` disables the background run |
| `BACKTUBE_CLEANUP_GRACE_HOURS` | `6` | Minimum age of a file the database doesn't know about before cleanup deletes it |
| `BACKTUBE_VIDEO_TOKEN_SECRET` | empty | Secret that signs video URLs, see [Signed video URLs](#signed-video-urls); empty turns signing off |
| `BACKTUBE_VIDEO_TOKEN_TTL_HOURS` | `12` | Hours a signed video URL works for |
| `BACKTUBE_VIEW_COOLDOWN_MINUTES` | `30` | Minutes before a visitor's next view of a video counts, if the video's length isn't known (only with signed video URLs) |
| `BACKTUBE_LOG_LEVEL` | `DEBUG`, in Docker `INFO` | Least important messages to log: `DEBUG`, `INFO`, `WARNING` or `ERROR`. `DEBUG` includes everything fetched from YouTube while a video plays |
| `BACKTUBE_DEBUG_DUMP_RESPONSES` | `False` | Save raw API responses as JSON under `<cache>/debug_dump` |

The Docker image also reads `BACKTUBE_BIND`, `BACKTUBE_PORT`, `BACKTUBE_WORKERS` and
`BACKTUBE_THREADS` (per worker, `32` by default) for gunicorn.

### Playback

YouTube has separate video and audio streams. BackTube combines them while it fetches
them, so a video starts before it is downloaded, and seeking ahead skips what is between.
A new video still takes a few seconds: YouTube makes every new viewer wait about 5.

| Client | What it gets | Fetched from YouTube |
| --- | --- | --- |
| HTML5 player in modern browsers (Chrome, Edge, Firefox, Opera) | Fragmented MP4 | As fast as the browser reads |
| HTML5 player in other browsers, Safari and all on iOS included | Ordinary MP4 | The same as for Flash |
| Flash player | FLV | 20 seconds, then at 1.5 times the speed it plays at |
| GData and other clients | Ordinary MP4 | The same as for Flash |

Once a video has been fetched completely, it is saved as an ordinary MP4, which later plays
use. What was fetched of a partly watched one is used again until cleanup deletes it.
The audio stream is kept as well, and shared by all qualities that have the same audio and
by the audio-only streams of the music API.

An ordinary MP4 starts with a list of all its frames. For a new video of an hour, putting it
together can take a minute, so BackTube starts when a client requests the video's own
or related feed, or opens its watch page in one of those other browsers, in the quality that
was last played. If a GData client can't play videos that are still being fetched,
`BACKTUBE_GDATA_STREAMING=False` makes it wait for the complete file.

GData clients that can play fragmented MP4s can add `delivery=live` to a feed's URL, such as
`/feeds/api/videos?q=test&delivery=live`. The video URLs in it then start as fast as in a
modern browser, whatever `BACKTUBE_GDATA_STREAMING` is. Videos that are already saved are still
ordinary MP4s, so these clients must play both.

### Embedding videos

Copy the embed code from a watch page (under Share, or beside the video in 2009), or
write it yourself:

```html
<iframe width="560" height="315" src="http://localhost:5000/embed/VIDEO_ID?version=2010" frameborder="0" allowfullscreen></iframe>
```

| Parameter | Description |
| --- | --- |
| `version` | Whose player to show, `2009` to `2013`. Without it, the visitor's or the server's layout is used |
| `start` | Where to start, in seconds or like `1m30s` |
| `autoplay` | `1` plays the video right away, if the browser allows it |
| `rel` | `0` hides the suggested videos at the end |
| `player` | `html5`, `flash` or `flash-2010`, as on the [watch page](#flash-player) |

Pages on HTTPS can only embed a server on HTTPS. If yours is behind an HTTPS proxy, check
"Use HTTPS" in the Share panel. Watch pages accept a start time too, as `&t=1m30s`.

### Signed video URLs

Set `BACKTUBE_VIDEO_TOKEN_SECRET` to a long random string, such as the output of
`openssl rand -hex 32`, to play videos only from URLs that BackTube has issued, in its
pages or its API. `/get_video` and `/media` then answer 403 to URLs that are made up,
changed or expired. All workers need the same secret, and changing it invalidates every
URL issued before.

This doesn't restrict who can open a page or a feed, and an issued URL works for anyone
until it expires. API clients have to use the URLs from the feeds as they are, and add
any parameters of their own at the end.

Views are then counted per visitor instead of per IP address, using the random ID that
every visitor gets in the `backtube_visitor` cookie. A page load counts once at most, even
if the video is replayed or changes quality. Reloading the page counts again only once the
length of the video (at least a minute) has passed since the visitor's last counted view.

### Cache cleanup

One worker cleans the cache every `BACKTUBE_CLEANUP_INTERVAL_HOURS`. Downloaded
media expires `BACKTUBE_MEDIA_RETENTION_DAYS` after the video was last viewed, unless
its `media` document has `keep: true`; the document itself stays, so view counts
and format data survive. Files the database doesn't list (leftover partial
downloads, folders with no document) and proxied responses older than
`BACKTUBE_PROXY_RETENTION_DAYS` are deleted too. To run it by hand:

```sh
python -m helpers.cleanup --dry-run   # report only
python -m helpers.cleanup
```

### Flash player

Choose Flash under "Advanced settings" on the settings page (`/backtube`) to use
the layout's Flash player in that browser. The browser needs the Ruffle extension
or a Flash Player plugin. The Auto setting uses the server's default, which
`BACKTUBE_PLAYER=flash` changes for everyone. Adding `&player=flash` or
`&player=html5` to a watch page URL overrides both for a single page.

The "Flash player version" setting, also under "Advanced settings", picks another
year's Flash player. Default uses the one that matches the layout. In the URL and in
`BACKTUBE_PLAYER`, `flash-2009`, `flash-2010`, `flash-2011`, `flash-2012` and
`flash-2013` pick a specific version of the Flash player.

With the HTML5 player selected, browsers that can't play H.264 MP4 video, such as
IE8, get the Flash player automatically.

The player gets FLV, made while the video is fetched. Playing a video that is saved
already makes an FLV copy next to its MP4 instead. Neither transcodes. The 144p quality isn't offered, and captions and the
suggestions shown after a video don't work, because YouTube no longer hosts the
SWFs they need.

The `static/site_assets/<year>/watch_as3-*-backtube.swf` files are YouTube's SWFs of
the same name, patched to accept streams from the server that hosts them, to send
no statistics to YouTube, and to seek correctly in Ruffle. To rebuild one, install
Java and [JPEXS](https://github.com/jindrapetrik/jpexs-decompiler), then run:

```sh
FFDEC="java -jar /path/to/ffdec.jar" tools/flash_player/build.sh 2012
```

[docs/flash-player-patches.md](docs/flash-player-patches.md) explains each patch and
how to patch other player versions.

### YouTube's page script

The layouts up to 2012 use a readable copy of YouTube's 2012 core script,
`static/site_assets/2012/js_src/www-core-vflWYkZkj.js`, with a few changes. The 2013
layout has YouTube's scripts of May 2013; the two that are changed are in
`static/site_assets/2013/js_src/`, and the others load from YouTube.
[docs/core-script-patches.md](docs/core-script-patches.md) lists them.

## Tests

```sh
pip install pytest
pytest
```
