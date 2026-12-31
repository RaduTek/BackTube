# GData API

BackTube emulates version 2 of YouTube's GData API, which YouTube shut down in 2015. It
answers with Atom XML feeds, filled with today's YouTube content, so old apps and devices
work again and new clients can be written for it.

A client has to send its requests to your BackTube server instead of
`gdata.youtube.com`. The feeds are public and read-only: there is no sign-in, and
nothing can be uploaded, rated or commented on.

```sh
curl 'http://localhost:5000/feeds/api/videos?q=test&max-results=5'
```

## Feeds

All paths start with `/feeds/api`.

| Path | What it returns |
| --- | --- |
| `/videos?q=` | Video search |
| `/videos/<id>` | One video |
| `/videos/<id>/related` | Related videos |
| `/videos/<id>/comments` | Comments |
| `/standardfeeds/<feed>`, `/standardfeeds/<region>/<feed>` | `recently_featured`, `most_popular`, or a feed with a category, such as `most_viewed_Music` |
| `/playlists?q=`, `/playlists/snippets?q=` | Playlist search |
| `/playlists/<id>` | Videos of a playlist |
| `/channels?q=` | Channel search |
| `/users/<user>`, `/channels/<user>` | Channel profile |
| `/users/<user>/uploads` | Uploads of a channel |
| `/users/<user>/playlists`, `/users/<user>/playlists/<id>` | Playlists of a channel, and the videos of one |
| `/users/<user>/favorites` | The channel's playlist named "Favorites", if it has one |
| `/users/<user>/recommendations`, `/users/<user>/newsubscriptionvideos` | Redirects to `recently_featured` |
| `/events?author=<user>` | A channel's latest uploads, as activity |

Feeds with a category have its videos from the [home page's guide](layouts.md#home-page), and
`most_popular` the most viewed ones of the year.

The region of a standard feed is accepted, but doesn't change what it contains.
`recently_featured` has the videos of the [home page](layouts.md#home-page), or those of
the playlist in `BACKTUBE_FRONTPAGE_PLAYLIST` if there is one. With
`BACKTUBE_FRONTPAGE_API_PLAYLIST=False` it also follows the home page when that shows
archived front pages.

## Parameters

| Parameter | Feeds | Description |
| --- | --- | --- |
| `start-index`, `max-results` | All lists | Paging, starting at 1. A page has at most 20 entries, or 100 in standard feeds, 50 in the music API and 7 in `/events` |
| `format` | Videos | Only list streams with these itags, separated by commas |
| `delivery` | Videos | `live` for fragmented MP4s, see [below](#playing-videos). Not part of the original API |
| `orderby` | Video search | `relevance`, `published`, `viewCount` or `rating` |
| `orderby` | Uploads | `published`, `viewCount` or `oldest`, which is BackTube's own |
| `time` | Video search | `today`, `this_week`, `this_month` or `all_time`, and also `this_hour` and `this_year` |
| `duration` | Video search | `short`, `medium` or `long` |
| `category`, `caption`, `hd`, `3d`, `license` | Video search | Filters, as in the original API |

## Playing videos

Video URLs in the feeds play while the video is still being fetched from YouTube. By
default they are ordinary MP4s, which old clients expect but which take longer to start
if the video is long and new. Clients that can play fragmented MP4s can add
`delivery=live` to a feed's URL to start faster. [Playback](playback.md) has the details,
and a setting for clients that need the complete file.

If the server [signs video URLs](configuration.md#signed-video-urls), clients have to use
the URLs from the feeds as they are.

## YouTube Music

A GData-style API for YouTube Music, which the original never had, is under
`/feeds/api/music`. It has the same paging and also answers in Atom XML.

| Path | What it returns |
| --- | --- |
| `/songs?q=`, `/videos?q=`, `/artists?q=`, `/albums?q=` | Search |
| `/playlists?q=&type=` | Playlist search, `community` or `featured` |
| `/songs/<id>` | One song |
| `/songs/<id>/related` | Song radio |
| `/songs/<id>/lyrics` | Lyrics |
| `/artists/<id>` | One artist |
| `/artists/<id>/<list>` | `songs`, `albums`, `singles`, `videos`, `playlists` or `related` |
| `/albums/<id>`, `/playlists/<id>` | Tracks |
| `/standardfeeds/home` | Shelves of the home page |
| `/standardfeeds/<feed>`, `/standardfeeds/<region>/<feed>` | `charts`, `top_artists`, `trending`, `top_videos`, `top_100_videos` or `top_live`. The region is a country code or `global` |
