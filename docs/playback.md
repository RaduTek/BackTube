# Playback

YouTube has separate video and audio streams. BackTube combines them while it fetches
them, so a video starts before it is downloaded, and seeking ahead skips what is between.
A new video still takes a few seconds: YouTube makes every new viewer wait about 5.

## What each client gets

| Client | What it gets | Fetched from YouTube |
| --- | --- | --- |
| HTML5 player in modern browsers (Chrome, Edge, Firefox, Opera) | Fragmented MP4 | As fast as the browser reads |
| HTML5 player in other browsers, Safari and all on iOS included | Ordinary MP4 | The same as for Flash |
| Flash player | FLV | 20 seconds, then at 1.5 times the speed it plays at |
| GData and other clients | Ordinary MP4 | The same as for Flash |

Once a video has been fetched completely, it is saved as an ordinary MP4, which later plays
use. What was fetched of a partly watched one is used again until cleanup deletes it.
Once complete, the audio stream is kept as well, and shared by all qualities that have the
same audio and by the audio-only streams of the music API.

## Long videos in older browsers and API clients

An ordinary MP4 starts with a list of all its frames. For a new video of an hour, putting it
together can take a minute, so BackTube starts when a client requests the video's own
or related feed, or opens its watch page in one of those other browsers, in the quality that
was last played. If a GData client can't play videos that are still being fetched,
`BACKTUBE_GDATA_STREAMING=False` makes it wait for the complete file.

GData clients that can play fragmented MP4s can add `delivery=live` to a feed's URL, such as
`/feeds/api/videos?q=test&delivery=live`. The video URLs in it then start as fast as in a
modern browser, whatever `BACKTUBE_GDATA_STREAMING` is. Videos that are already saved are still
ordinary MP4s, so these clients must play both.

## HTML5 player

The HTML5 player is tested from Internet Explorer 9, Firefox 21 and Safari 6 onwards.

## Flash player

The original Flash players need Flash Player 10 or newer, or [Ruffle](https://ruffle.rs).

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
already makes an FLV copy next to its MP4 instead. Neither transcodes. The 144p quality
isn't offered, and captions and the suggestions shown after a video don't work, because
YouTube no longer hosts the SWFs they need.

The SWFs are YouTube's own with a few patches, see
[Patching YouTube's Flash players](flash-player-patches.md).
