# Patching YouTube's Flash players

BackTube can play videos in YouTube's own Flash player, but an original SWF
refuses to load streams from any host that isn't Google's. This page lists the
edits it needs, why, and how to carry them over to another player version.

| Layout | Original | Patched |
| --- | --- | --- |
| 2012 | `static/site_assets/2012/watch_as3-vfl9enKfv.swf` | `static/site_assets/2012/watch_as3-vfl9enKfv-backtube.swf` |

Both files are committed. The app serves the patched one as it is; nothing is
patched at runtime.

## Rebuilding

You need Java, Python 3 and [JPEXS](https://github.com/jindrapetrik/jpexs-decompiler)
(tested with 26.6.0).

```sh
FFDEC="java -jar /path/to/ffdec.jar" tools/flash_player/build.sh
# or write elsewhere, tracing errors the player normally swallows:
FFDEC="java -jar /path/to/ffdec.jar" tools/flash_player/build.sh /tmp/debug.swf --trace-errors
```

[`build.sh`](../tools/flash_player/build.sh) decompiles only the classes to be
changed, [`apply_patches.py`](../tools/flash_player/apply_patches.py) edits their
source, and JPEXS compiles them back into a copy of the original. With JPEXS
26.6.0 the result is byte-for-byte the committed file.

## The patches

The exact edits are in `EDITS` in `apply_patches.py`. Class names are relative to
`com.google`.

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
| `youtube.players.SeekingState` | `resetStream(false)` when a seek needs a new request | `resetStream()` reconnects at once and requests the old URL before the new one |

### Compiler workaround

JPEXS can't compile the `param2:Number = NaN` default in `SeekingState`'s
constructor, so it becomes `param2:* = undefined`. The constructor only tests it
with `isNaN()`, so nothing else changes.

## What the server does instead of a patch

Prefer a player argument or a server response over a patch where one works. These
are in [`helpers/flash.py`](../helpers/flash.py) and
[`helpers/flv.py`](../helpers/flv.py), and another version may need different ones:

- **Streams** are listed in `fmt_list` and `url_encoded_fmt_stream_map`, under the
  itags of the time. All are FLV, even under the MP4 itags used for 720p and 1080p.
- **`token` and `timestamp`** must be present and recent (under five hours old).
  Otherwise the player asks `/get_video_info` for new stream URLs.
- **`fexp=904448`** is YouTube's experiment for turning off "tag streaming", which
  uses `NetStream.appendBytes`. Ruffle lacks it.
- **`BASE_YT_URL`** points the player's links and requests at BackTube.
- **Seeking ahead** requests the stream again with `begin=<ms>`. The FLV sent back
  restarts its timestamps at zero, and its metadata sets `requiresTimeOffset` and
  `starttime` so the player shows the right time.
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
3. Make the tools handle more than one version. Today `build.sh` hard-codes the
   source, output, class list and final check, and `apply_patches.py` has one
   `EDITS` table. Give each SWF its own table, and derive the class list from it.
   Keep the rule that every edit must match exactly once, so that a different
   build stops with an error instead of being half patched.
4. `helpers/flash.py` also assumes one player: `SWF_URL`, the itags and the
   arguments need to depend on the layout.
5. Start with the two playback patches and a `--trace-errors` build, then add the
   privacy ones. Add the Ruffle ones only if seeking fails without them.

`importScript` reports compile errors but still writes a SWF, so always decompile
the result and check that the edits are there, as `build.sh` does.

### What to check

Test in Ruffle, and in Flash Player if you can, with the browser's network log open:

- The video starts, and plays to the end.
- Seeking works backwards, within the loaded part, and past it (which should send
  exactly one new request, with `begin=`).
- Changing quality keeps the position, and replay works after the end.
- A page left open for over five hours still plays (`/get_video_info`).
- The player itself sends nothing to YouTube or Google.
- It works on another host name and port, with no rebuild.
