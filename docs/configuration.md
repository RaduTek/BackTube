# Configuration

BackTube is configured through environment variables (see `config.py`). The
Flask CLI also reads them from a `.env` file.

Admins can change those marked with \* on the [admin dashboard](accounts.md#admin-dashboard)
too, without a restart. A value saved there wins over the environment variable, until it
is reset there.

| Variable | Default | Description |
| --- | --- | --- |
| `BACKTUBE_MONGO_URI` | `mongodb://localhost:27017` | MongoDB connection string |
| `BACKTUBE_MONGO_DB` | `backtube` | MongoDB database name |
| `BACKTUBE_CACHE_DIR` | `cache` | Directory for downloaded media and cached files |
| `BACKTUBE_LAYOUT` \* | `selector` | Layout for visitors who haven't chosen one: `2009` to `2013`, or `selector` to send them from the home page to the version switcher |
| `BACKTUBE_PLAYER` \* | `html5` | Default video player: `html5`, `flash`, or a specific version such as `flash-2010` |
| `BACKTUBE_GDATA_STREAMING` \* | `True` | Play videos in GData clients while they are fetched; `False` makes those clients wait for the complete file, see [Playback](playback.md) |
| `BACKTUBE_STORE_TTL` \* | `30` | Minutes before cached YouTube data is refreshed |
| `BACKTUBE_ENABLE_PROXY` \* | `True` | Enable the image and asset proxy |
| `BACKTUBE_ALLOWED_PROXY_HOSTS` | `youtube.com,ytimg.com,yt3.googleusercontent.com,yt3.ggpht.com` | Hosts the proxy may fetch from |
| `BACKTUBE_FRONTPAGE_SCRAPE` \* | `False` | Show the front pages that the Wayback Machine archived instead of searching YouTube for videos of the time. Each takes several seconds to load the first time |
| `BACKTUBE_FRONTPAGE_PLAYLIST` \* | empty | Playlist to fill the front page from when the searches fail |
| `BACKTUBE_FRONTPAGE_API_PLAYLIST` \* | `True` | Fill the API `recently_featured` feed from the playlist, or from the searches if none is set; `False` makes it the same as the home page |
| `BACKTUBE_FRONTPAGE_WINDOW_HOURS` \* | `12` | Hours either side of the target time to search for a Wayback Machine capture |
| `BACKTUBE_FRONTPAGE_TIMEOUT` \* | `8` | Seconds to wait for front page videos that aren't stored yet before showing others (at most 4 for the searches) |
| `BACKTUBE_RECOMMENDATIONS` \* | `True` | Remember what each visitor watches for 30 days, to [recommend videos](layouts.md#recommendations); `False` turns this off for everyone |
| `BACKTUBE_REGISTRATION` \* | `invite` | Who can [register an account](accounts.md#registration): `closed` (nobody), `invite` (people with an invite code) or `open` (everyone) |
| `BACKTUBE_INNERTUBE_WEB_VERSION` \* | `2.20260911.01.00` | InnerTube client version for www.youtube.com |
| `BACKTUBE_INNERTUBE_MUSIC_VERSION` \* | `1.20261206.14.00` | InnerTube client version for music.youtube.com |
| `BACKTUBE_MEDIA_RETENTION_DAYS` \* | `30` | Days after its last view (or download) that a cached video is deleted; `0` disables media cleanup |
| `BACKTUBE_PROXY_RETENTION_DAYS` \* | `30` | Days after it was fetched that a proxied response is deleted; `0` disables proxy cleanup |
| `BACKTUBE_CLEANUP_INTERVAL_HOURS` \* | `6` | Hours between background cache cleanups; `0` disables the background run |
| `BACKTUBE_CLEANUP_GRACE_HOURS` \* | `6` | Minimum age of a file the database doesn't know about before cleanup deletes it |
| `BACKTUBE_VIDEO_TOKEN_SECRET` | empty | Secret that signs video URLs, see [Signed video URLs](#signed-video-urls); empty turns signing off |
| `BACKTUBE_VIDEO_TOKEN_TTL_HOURS` \* | `12` | Hours a signed video URL works for |
| `BACKTUBE_VIEW_COOLDOWN_MINUTES` \* | `30` | Minutes before a visitor's next view of a video counts, if the video's length isn't known (only with signed video URLs) |
| `BACKTUBE_LOG_LEVEL` | `DEBUG`, in Docker `INFO` | Least important messages to log: `DEBUG`, `INFO`, `WARNING` or `ERROR`. `DEBUG` includes everything fetched from YouTube while a video plays |
| `BACKTUBE_DEBUG_DUMP_RESPONSES` | `False` | Save raw API responses as JSON under `<cache>/debug_dump` |

The Docker image also reads `BACKTUBE_BIND`, `BACKTUBE_PORT`, `BACKTUBE_WORKERS` and
`BACKTUBE_THREADS` (per worker, `32` by default) for gunicorn.

## Signed video URLs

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

## Cache cleanup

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
