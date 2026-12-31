# Layouts

BackTube has the YouTube websites of five years, and every visitor can pick their own.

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
- **Switch from any page**: move the cursor to the left edge of the window and click the
  "BackTube" tab. Pick a version there, and the same page opens in it. Touch screens have no
  cursor, so use `/backtube` on those.
- **Switch with a link**: `/?version=2009` (or `2010` to `2013`) saves that
  version and opens its home page, which is handy for bookmarks.
- **Everyone gets their own**: the choice is saved in that browser's cookies, so
  people sharing a server can each use a different version.
- **Made for old browsers too**: the switcher is written with era appropriate browsers in
  mind, and falls back to a plain form without JavaScript.
- **Built to grow**: each version is a separate set of templates on top of shared
  data code, so more can be easily added.

## Home page

Each hour, the home page shows the youtube.com front page that the Wayback Machine
archived on the same date and hour in the year of your chosen version. When no capture is
usable, it samples videos from a fallback playlist. The `BACKTUBE_FRONTPAGE_*` variables
[configure this](configuration.md).

## Video statistics

The statistics button on the watch page shows when the video was added, its views, likes
and dislikes on YouTube, and its **BackTube views**: how often it was played on this server,
in any layout or embedded player. In 2010 it is the box with the view count, and in 2009
the "Statistics & Data" section.

## Dashboard

Besides the version switcher, `/backtube` has local view counts, the popularity of each
version, the most-watched videos and the videos cached on disk.
