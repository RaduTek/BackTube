# BackTube

**The old YouTube, with today's videos.** BackTube is a self-hosted YouTube front end that brings back the YouTube websites of 2009 to 2013, and the API that the apps of that time used.

![Choosing the 2009 layout in the BackTube version switcher, then going through the home pages of 2010, 2011, 2012 and 2013 with the tab on the left edge of the page](docs/screenshots/version-switcher.gif)

## Highlights

### Five layouts, from 2009 to 2013

Every version is rendered with the templates and assets of its era: home page, search,
watch page, comments, channels and playlists. Even the home page's videos are
from the same week of that year. Switch at any time at `/backtube`; each
visitor has their own choice. [More about the layouts](docs/layouts.md)

### Fast streaming, in browsers old and new

Videos start quickly, without being fully downloaded first, and you can seek ahead right
away. This works in both players:

- **HTML5**, in today's browsers and in old ones, tested from Internet Explorer 9,
  Firefox 21 and Safari 6 onwards
- **Flash**, with YouTube's original players of 2009 to 2013, in Flash Player 10 and newer
  or [Ruffle](https://ruffle.rs)

[More about playback](docs/playback.md)

### GData API for old and custom clients

BackTube emulates YouTube's discontinued GData v2 API, so old apps and devices can search,
browse and play again, and you can write your own clients for it. There is a similar API
for YouTube Music. [More about the API](docs/gdata-api.md)

## Getting started

With Docker, this starts BackTube and its MongoDB database:

```sh
docker compose up -d --build
```

Then open <http://localhost:5000> and pick a version. To run it without Docker, see
[Installation](docs/installation.md).

## Documentation

| Page | Contents |
| --- | --- |
| [Installation](docs/installation.md) | Running with Docker or standalone |
| [Accounts](docs/accounts.md) | The first admin, invites, what users can do, and the admin dashboard |
| [Configuration](docs/configuration.md) | Environment variables, signed video URLs, cache cleanup |
| [Layouts](docs/layouts.md) | The versions, how to switch, the home page and the dashboard |
| [Playback](docs/playback.md) | How videos are streamed, the HTML5 and Flash players |
| [Embedding](docs/embedding.md) | Showing videos on other sites |
| [GData API](docs/gdata-api.md) | Feeds and parameters, YouTube Music |
| [Development](docs/development.md) | Tests, and changes to [YouTube's Flash players](docs/flash-player-patches.md) and [scripts](docs/core-script-patches.md) |
