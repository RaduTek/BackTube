# Layouts

BackTube has the YouTube websites of five years, and every visitor can pick their own.

| Version | What you get |
| --- | --- |
| **2013** | The white design of May 2013: the guide beside every page, the watch page with its tabs, and channels with a large banner |
| **2012** | The 2012 home page with the channel guide, the browse pages, search results, watch pages, comments, channels and playlists |
| **2011** | The same pages in the style of mid-2011, including the old channel design and home page |
| **2010** | The pages of late 2010, with the playlist bar at the bottom of the watch page |
| **2009** | The pages of December 2009: star ratings, and playlists in a panel beside the video |

- **Switch in the browser**: open `/backtube`, browse the screenshots and pick a
  version. There is nothing to restart or configure on the server.
- **Choose on the first visit**: the home page opens the switcher until a version is
  chosen. Set `BACKTUBE_LAYOUT` to start everyone on a specific version instead.
- **Switch from any page**: move the cursor to the left edge of the window and click the
  "BackTube" tab. Its screenshots show the type of page you are on. Pick a version there, and
  the same page opens in it. Touch screens have no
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

The home page shows popular videos that were uploaded in the week before today's date, in
the year of your chosen version. BackTube finds them with one YouTube search per category
and stores them. The first visit to a version waits a few seconds at most for the
searches; after that, each day's searches run in the background while the page shows the
videos of the days before. The selection changes every hour. View counts are today's.

The categories in the guides of 2012 and 2013 start with the week's videos too, followed
by popular ones from the whole year. The first visit to a category runs two more searches,
which are then stored for good. In 2012, "Trending" has the week's most viewed videos and
"Popular" the year's.

In 2012, "Browse" opens `/videos`, with a row of the week's videos for each category, which
needs no searches of its own. The categories in its sidebar have their own pages (such as
`/comedy`), and so do Music, Sports and News, which start with a carousel. In other versions
these addresses lead to the home page.

"Movies" has trailers in the place of the films that YouTube rented out: popular ones of the
year by genre, and the previous month's as the new releases. The first visit waits a few
seconds at most for nine searches, which are then stored for good; the new releases need one
more search every month. The posters are cropped from the videos' thumbnails.

Set `BACKTUBE_FRONTPAGE_SCRAPE=True` to see the real youtube.com front page instead, as the
Wayback Machine archived it on the same date and hour. These pages take several seconds to
load the first time, and the searches fill in when no capture is usable. The
`BACKTUBE_FRONTPAGE_*` variables [configure this](configuration.md).

## Video statistics

The statistics button on the watch page shows when the video was added, its views, likes
and dislikes on YouTube, and its **BackTube views**: how often it was played on this server,
in any layout or embedded player. In 2010 it is the box with the view count, and in 2009
the "Statistics & Data" section.

## Recommendations

Once a visitor has watched a few videos, the home page recommends others: those related to
several of the videos they watched lately, or to the latest ones. In 2009, 2010 and 2011
it starts with "Recommended for You". In 2012 and 2013 the guide gets a "Recommended" item,
which the home page then opens with; the usual videos are under "From YouTube" and
"Popular on YouTube". Recommendations come from the suggestions that the watch pages have stored already, so
they need no requests to YouTube, and the selection changes every hour.

For this, BackTube remembers what each visitor watched for 30 days, by the random ID in
their `backtube_visitor` cookie. Under "Recommendations" on the settings page
(`/backtube`), visitors can turn this off or clear their watch history. Signed-in users get
theirs from [their account's history](accounts.md#what-accounts-can-do) instead.
`BACKTUBE_RECOMMENDATIONS=False` turns it off for everyone. API clients have no such ID,
so nothing is remembered about them.

## Dashboard

Besides the version switcher, `/backtube` has local view counts, the popularity of each
version and the most-watched videos. Admins also get the [admin dashboard](accounts.md#admin-dashboard),
with the server's settings, its users and the videos cached on disk.
