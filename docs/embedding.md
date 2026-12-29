# Embedding videos

The embedded player works on other sites, in the version you pick.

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
| `player` | `html5`, `flash` or `flash-2010`, as on the [watch page](playback.md#flash-player) |

Pages on HTTPS can only embed a server on HTTPS. If yours is behind an HTTPS proxy, check
"Use HTTPS" in the Share panel. Watch pages accept a start time too, as `&t=1m30s`.
