# Patching YouTube's Flash players

BackTube can play videos in YouTube's own Flash player, but an original SWF
refuses to load streams from any host that isn't Google's. This page lists the
edits it needs, why, and how to carry them over to another player version.

| Version | Original, in `static/site_assets/` | Archived | Source |
| --- | --- | --- | --- |
| 2009 | `2009/watch_as3-vfl138567.swf` | 2009-12-17 | [Wayback Machine](https://web.archive.org/web/20091217015726/http://s.ytimg.com/yt/swf/watch_as3-vfl138567.swf) |
| 2010 | `2010/watch_as3-vfl5PVWS5.swf` | 2010-09-10 | [Wayback Machine](https://web.archive.org/web/20100910001617/http://s.ytimg.com//yt//swf//watch_as3-vfl5PVWS5.swf) |
| 2011 | `2011/watch_as3-vflYi8Mkr.swf` | 2011-07-14 | [Wayback Machine](https://web.archive.org/web/20110714223601/http://s.ytimg.com/yt/swfbin/watch_as3-vflYi8Mkr.swf) |
| 2012 | `2012/watch_as3-vfl9enKfv.swf` | | |
| 2013 | `2013/watch_as3-vfl2bX4Ds.swf` | 2013-10-29 | [Wayback Machine](https://web.archive.org/web/20131029175922/https://s.ytimg.com/yts/swfbin/player-vfl2bX4Ds/watch_as3.swf) (was `player-vfl2bX4Ds/watch_as3.swf`) |

The patched copy is next to each, with a `-backtube` suffix. Both files are
committed. The app serves the patched one as it is; nothing is patched at runtime.

A layout uses the player version of the same name, or 2012 if there is none.
The "Flash player version" setting picks another version for one browser, and
`?player=flash-2009` (or `-2010` to `-2013`) for one page.

In 2009 YouTube also had an ActionScript 2 build of the same player,
`watch-vfl138567.swf`. These patches don't apply to that one.

## Rebuilding

You need Java, Python 3 and [JPEXS](https://github.com/jindrapetrik/jpexs-decompiler)
(tested with 26.6.0).

```sh
FFDEC="java -jar /path/to/ffdec.jar" tools/flash_player/build.sh 2012
# or write elsewhere, tracing errors the player normally swallows:
FFDEC="java -jar /path/to/ffdec.jar" tools/flash_player/build.sh 2012 /tmp/debug.swf --trace-errors
```

[`build.sh`](../tools/flash_player/build.sh) decompiles only the classes to be
changed, [`apply_patches.py`](../tools/flash_player/apply_patches.py) edits their
source, and JPEXS compiles them back into a copy of the original. The script then
checks that every one of those classes changed. With JPEXS 26.6.0 the result is
byte-for-byte the committed file.

`--trace-errors` only adds something in 2011 and 2012: 2013 traces its errors
already, and 2009 and 2010 have no central error handler.

## The patches

The exact edits are in `VERSIONS` in `apply_patches.py`. Class names are relative to
`com.google`. The tables describe 2012; the other versions get the same patches,
except as listed under [Differences between versions](#differences-between-versions).

### Required for playback

| Class | Edit | Why |
| --- | --- | --- |
| `youtube.util.UrlValidator` | `isTrustedDomain()` also accepts the SWF's own origin (scheme, host and port) | Stream URLs, `BASE_YT_URL` and thumbnails are dropped unless they are on a hard-coded list of Google domains |
| `youtube.model.Environment` | The `context` setter passes the SWF's URL to `UrlValidator.trustOriginOf()` | The origin must be known before any flashvar is read, and this setter runs first |

Trusting the SWF's own origin, not a fixed host name, lets one file work on any
BackTube server. The SWF must therefore be served from the same origin as the
streams.

### Privacy

| Class | Edit | Why |
| --- | --- | --- |
| `utils.RequestLoader` | `sendRequest()` and `loadRequest()` only contact the SWF's own origin | Logging and error reports would go to YouTube |
| `utils.VideoStats` | `sendRequest()` does nothing | View statistics go to a hard-coded `http://s.youtube.com/s`, without using `RequestLoader` |

### Seeking in Ruffle

These work around Ruffle's `NetStream` behaving differently from Flash Player's.
Recheck whether they are still needed when Ruffle changes.

| Class | Edit | Why |
| --- | --- | --- |
| `youtube.players.HTTPVideoPlayer` | `disconnectStream()` pauses the stream before closing it | `NetStream.close()` does nothing in Ruffle, so the old stream would play on |
| `youtube.players.HTTPVideoPlayer` | `initiatePlayback()` calls `connectStream()` instead of reusing the stream with `playStream()` | Calling `play()` on a stream that is still downloading mixes both downloads |
| `youtube.players.BasePlayerState`, `HTTPVideoPlayer` | `seek()` notes the stream it seeks in, and `onNetStatus()` ignores that stream's `NetStream.Buffer.Full` until the seek is answered | Ruffle sends `Buffer.Full` for every chunk it downloads. One arriving before `NetStream.Seek.Notify` made the player take the seek for finished, and never request the new position |
| `youtube.players.SeekingState` | `resetStream(false)` when a seek needs a new request | `resetStream()` reconnects at once and requests the old URL before the new one |

### The F key

| Class | Edit | Why |
| --- | --- | --- |
| `youtube.application.VideoApplication` | F toggles full screen, unless Ctrl or Alt is held (2009, 2010 and 2011 only) | The 2012 and 2013 players already do this |

In full screen Ruffle doesn't pass the key on to the player, in any version. The page
still gets it, so `templates/_player_fix.html.j2` leaves full screen there. Flash Player also
holds back most keys in full screen, and the page doesn't get them either: use Esc.

### Compiler workaround

JPEXS can't compile the `param2:Number = NaN` default in `SeekingState`'s
constructor, so it becomes `param2:* = undefined`. The constructor only tests it
with `isNaN()`, so nothing else changes. The same goes for `param4` of
`VideoApplication.addCueRange()` in 2010 and 2011.

### Differences between versions

**2009**

- `VideoApplication` handles its keys when they are released. F gets its own `KEY_DOWN`
  handler, or letting go of Ctrl first would make Ctrl+F count as F.
- `SeekingState` no longer calls `resetStream()` when a seek needs a new request. The
  function takes no argument here, and the `play()` that follows starts a new stream.
- `HTTPVideoPlayer.getTime()` also no longer adds the stream's start time to the time
  being sought, which already includes it.
- `HTTPVideoPlayer.playStream()` no longer reports each play to `/get_video`. No argument
  turns that off.
- It only reads `fmt_map` and `fmt_url_map`, not the later lists.
- `YouTubeEnvironment` reads the `authkey` argument and sends it with `/get_video_info`,
  as the later versions already do. BackTube no longer uses it, so this patch has no
  effect now.

**2009 and 2010**

- They don't know `requiresTimeOffset`, and expect only MP4 streams to restart
  their clock at zero. `HTTPVideoPlayer.getTime()` and `BasePlayerState.seek()`
  now always count from the stream's start time.
- `VideoStats` sends through `RequestLoader`, so patching that covers both.
  `RequestLoader` has no `sendRequest()`.

**2010**

- `HTTPVideoPlayer.logPlayback()` no longer reports each play to `/get_video`. The
  argument that turns this off is misspelt in this version (`not_get_video_log`)
  and can't be used: YouTube's page script writes the arguments into HTML, where
  `&not_` becomes a `¬` sign and spoils the argument before it too.

**2009, 2010 and 2011**

- `initiatePlayback()` has no `streamTimeLock`, so that edit looks different.
- 2010 and 2011 only read `fmt_stream_map`, not `url_encoded_fmt_stream_map`.

**2013**

- `UrlValidator` has one function per kind of URL instead of `isTrustedDomain()`.
  Those for streams, images, SWFs, the embedding page and the base URL are patched.
- `RequestLoader` moved to `youtube.util`.
- Statistics also come from `utils.VideoStatsVersion2` and
  `youtube.util.StreamingStats`; their requests are removed as well.
- `SeekingState` calls `initiatePlayback()` where the others call `resetStream()`,
  and gets `resetStream(false)` as well.
- `youtube.players.PlayerFactory` never picks "tag streaming" for the automatic
  quality. The 2012 experiment id for that is gone.

## What the server does instead of a patch

Prefer a player argument or a server response over a patch where one works. These
are in [`helpers/flash.py`](../helpers/flash.py),
[`helpers/flv.py`](../helpers/flv.py) and, for videos that aren't saved yet,
[`helpers/stream.py`](../helpers/stream.py), and another version may need different ones:

- **Streams** are listed in `fmt_list`, `url_encoded_fmt_stream_map` and the older
  `fmt_stream_map`, under the itags of the time. All are FLV, even under the MP4 itags
  used for 720p and 1080p. 2009 has its own lists, `fmt_url_map` and `fmt_map`. The second
  field of `fmt_map` is a bitrate where `fmt_list` has the frame size, and must be zero, or
  360p counts as "large".
- **`token` and `timestamp`** must be present and recent (under five hours old).
  Otherwise the player asks `/get_video_info` for new stream URLs.
- **`fexp=904448`** is YouTube's experiment for turning off "tag streaming" in 2012, which
  uses `NetStream.appendBytes`. Ruffle lacks it.
- **`BASE_YT_URL`** points the player's links and requests at BackTube.
- **Seeking ahead** requests the stream again with `begin=<ms>`. The FLV sent back
  restarts its timestamps at zero, and its metadata sets `requiresTimeOffset` and
  `starttime` so the player shows the right time.
- **`framerate`** has to be in the metadata, or Ruffle plays only the sound.
- **Add-on SWFs** (captions, end screen) are left out of the arguments, because
  they are no longer online.

## Adding another player version

1. Put the original in `static/site_assets/<layout>/` under its original name, and
   keep it unmodified. Give the patched copy a `-backtube` suffix.
2. Export its scripts and look for the code each patch above changes:

   ```sh
   java -jar ffdec.jar -cli -format script:as -export script out/ player.swf
   grep -rnE 'isTrustedDomain|sendToURL|loader\.load|s\.youtube\.com' out/scripts
   grep -rnE 'NetStream|appendBytes|resetStream|get_video_info|isExperimentActive' out/scripts
   ```

   Class names, `param1`-style names and experiment ids can all differ between
   versions. Players written in ActionScript 2 (such as the `cps-*.swf` files) have
   a different structure, so these edits won't apply to them.
3. Add an entry to `VERSIONS` in `apply_patches.py`, reusing the shared edits that
   match. Every edit must match exactly once, so that a different build stops with
   an error instead of being half patched.
4. Add the patched SWF to `SWF_URLS` in `helpers/flash.py`. All versions get the same
   arguments, so if this one reads others, add them in `stream_args()`.
5. Start with the two playback patches and a `--trace-errors` build, then add the
   privacy ones. Add the Ruffle ones only if seeking fails without them.

`importScript` reports compile errors but still writes a SWF, so `build.sh`
decompiles the result to check it.

### What to check

Test in Ruffle, and in Flash Player if you can, with the browser's network log open:

- The video starts, and plays to the end.
- Seeking works backwards, within the loaded part, and past it (which should send
  exactly one new request, with `begin=`).
- Seeks on a slow connection that sends many small chunks are never ignored. Stay under six
  downloads per page (see the known problems).
- F enters and leaves full screen, and Ctrl+F doesn't.
- Changing quality keeps the position, and replay works after the end.
- A page left open for over five hours still plays (`/get_video_info`).
- The player itself sends nothing to YouTube or Google.
- It works on another host name and port, with no rebuild.
- It also works on a real watch page: YouTube's script there changes how the
  arguments reach the player.

### Known problems in Ruffle

Seen with the nightly build of 2026-12-22, in every version:

- After several seeks on a slow connection, the player can wait a long time for the next
  one. Ruffle keeps downloading streams the player has closed, and browsers allow only six
  connections per host over HTTP/1.1, so the new request waits until a download finishes.
- Some videos' AAC audio crashes Ruffle at times (`symphonia-codec-aac`, "index
  out of bounds").
- The 2012 and 2013 control buttons have no icons, even in the unpatched 2012 SWF.
