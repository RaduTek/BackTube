from flask import abort, redirect, render_template, request

from . import get_preferred_template
from helpers import accounts, library
from helpers.categoryfeeds import get_category_videos
from helpers.flags import LAYOUTS, chosen_layout, get_layout, set_flag
from helpers.frontpage import get_frontpage, template_year
from helpers.homepage import get_homepage_categories, get_homepage_videos
from helpers.links import channel_url
from helpers.recommendations import get_recommendations
from helpers.suggestions import suggested_channels


def _current_frontpage():
    frontpage = get_frontpage(template_year(get_layout()))
    if not frontpage['videos']:
        # Neither a capture nor the fallback playlist is available.
        frontpage['videos'] = get_homepage_videos()
    return frontpage


def _category_videos(feed_name: str, limit: int = 20) -> list[dict]:
    return (
        get_category_videos(feed_name, template_year(get_layout()), limit)
        # The searches failed: use the built-in list.
        or get_homepage_videos(feed_name, limit)
    )


RECOMMENDED_TITLE = 'Recommended for You'
# The guides' name for the same, in 2012 and 2013
RECOMMENDED_FEED = 'recommended'
RECOMMENDED_FEED_TITLE = 'Recommended'
RECOMMENDED_COUNT_2012 = 20
# The 2012 guide's item with the latest videos of all the user's channels
SUBSCRIPTIONS_FEED = 'subscriptions'
# The channels in the 2012 guide before "show all"
SHOWN_SUBSCRIPTIONS = 10
# The channels to choose from while there are none
SUGGESTED_CHANNELS = 8


def _with_recommended(modules: list[dict], **fields) -> list[dict]:
    """Put the visitor's recommendations first, if there are any."""

    recommended = get_recommendations()
    if not recommended:
        return modules
    return [
        {'title': RECOMMENDED_TITLE, 'videos': recommended, **fields},
        # An archived page can have such a module of its own
        *(module for module in modules if module['title'] != RECOMMENDED_TITLE),
    ]


def _guide_user_2012() -> dict:
    """What the 2012 guide shows above its feeds for the signed-in user."""

    user = accounts.current_user()
    if not user:
        return {}
    if channel := accounts.channel_of(user):
        url = channel_url(channel['id'])
        first = [('My channel', url), ('Videos', f'{url}/videos')]
    else:
        first = [('My account', '/backtube/account'), ('Playlists', '/my_playlists')]
    links = [
        *first,
        ('Likes', f'/playlist?list={library.LIKED}'),
        ('History', '/my_history'),
        ('Watch Later', '/playlist?list=WL'),
    ]
    return {
        'personal_links': [{'label': label, 'url': url} for label, url in links],
        'subscriptions': [
            {
                'feed_id': channel['id'],
                'feed_type': 'user',
                'display_name': channel['name'],
                'thumbnail_url': channel.get('thumbnail_url', ''),
            }
            for channel in sorted(library.my_subscriptions(), key=lambda channel: channel['name'].casefold())
        ],
        'shown_subscriptions': SHOWN_SUBSCRIPTIONS,
    }


def _home_2012():
    """Render the 2012 version of the home page"""
    
    system_feeds = [
        {
            'feed_id': 'trending',
            'feed_type': 'system',
            'display_name': 'Trending',
        },
        {
            'feed_id': 'popular',
            'feed_type': 'system',
            'display_name': 'Popular',
        },
    ]
    system_feeds.extend({
        **category,
        'feed_type': 'system',
    } for category in get_homepage_categories())

    frontpage = _current_frontpage()
    recommended = get_recommendations(RECOMMENDED_COUNT_2012)
    return render_template(
        get_preferred_template('home'), 
        homepage=True,
        feeds=system_feeds,
        has_recommended=bool(recommended),
        feed_name=RECOMMENDED_FEED if recommended else 'youtube',
        feed_display_name=RECOMMENDED_FEED_TITLE if recommended else 'From YouTube',
        videos=recommended or frontpage['videos'],
        spotlight=frontpage['spotlight'],
        featured=frontpage['featured'],
        **_guide_user_2012(),
    )


def _group_by_section(videos: list[dict], default_title: str) -> list[dict]:
    """Group videos into titled modules, keeping the order of the capture."""

    modules: dict[str, list[dict]] = {}
    for video in videos:
        modules.setdefault(video.get('section') or default_title, []).append(video)
    return [{'title': title, 'videos': items} for title, items in modules.items()]


# 2011 modules shown as a list with view counts instead of a thumbnail grid.
LIST_MODULES = ('Most Viewed', 'Top Favorited')


def _module_rows(modules: list[dict]) -> list[list[dict]]:
    """Lay modules out in rows: small ones share a row in pairs, as in 2011."""

    rows: list[list[dict]] = []
    for module in modules:
        module['list'] = module['title'] in LIST_MODULES
        module['half'] = module['list'] or len(module['videos']) <= 2
        if module['half'] and rows and len(rows[-1]) == 1 and rows[-1][0]['half']:
            rows[-1].append(module)
        else:
            rows.append([module])
    return rows


def _home_2011():
    """Render the 2011 version of the home page"""

    frontpage = _current_frontpage()
    modules = _group_by_section(frontpage['videos'], 'Most Popular')
    if not any(video.get('section') for video in frontpage['videos']):
        # A flat video list (playlist fallback, December 2011 capture): fill the
        # page with the category modules the 2011 layout had.
        for category in get_homepage_categories():
            videos = get_homepage_videos(category['feed_id'], limit=2)
            if videos:
                modules.append({'title': category['display_name'], 'videos': videos})

    return render_template(
        get_preferred_template('home'),
        homepage=True,
        module_rows=_module_rows(_with_recommended(modules)),
        spotlight=frontpage['spotlight'],
        side_modules=_group_by_section(frontpage['featured'], 'Featured'),
    )


def _fallback_modules(videos: list[dict]) -> list[dict]:
    """Lay a flat video list out in the modules of 2009 and 2010."""

    popular = []
    for category in get_homepage_categories():
        for video in get_homepage_videos(category['feed_id'], limit=1):
            popular.append({**video, 'category': category['display_name']})
    modules = [
        {'title': 'Videos Being Watched Now', 'view': 'bigthumb', 'videos': videos[:4]},
        {'title': 'Featured Videos', 'view': 'grid', 'videos': videos[4:12]},
        {'title': 'Most Popular', 'view': 'compressed', 'videos': popular},
    ]
    return [module for module in modules if module['videos']]


def _home_2009():
    """Render the 2009 or 2010 version of the home page"""

    frontpage = _current_frontpage()
    if any(video.get('section') for video in frontpage['videos']):
        modules = _group_by_section(frontpage['videos'], 'Featured Videos')
        for module in modules:
            module['view'] = module['videos'][0].get('module_view') or 'grid'
    else:
        modules = _fallback_modules(frontpage['videos'])

    return render_template(
        get_preferred_template('home'),
        homepage=True,
        modules=_with_recommended(modules, view='grid'),
        spotlight=frontpage['spotlight'],
        side_modules=_group_by_section(frontpage['featured'], 'Featured Videos'),
    )


# How many of the "Browse" shelves of 2013 fit in the page's width, in videos.
SHELF_ROW_SIZE = 3


def _shelf_rows(modules: list[dict]) -> list[list[dict]]:
    """Lay shelves of one to three videos out in rows of three videos, as in 2013."""

    rows: list[list[dict]] = []
    used = SHELF_ROW_SIZE
    for module in modules:
        size = len(module['videos'])
        if used + size > SHELF_ROW_SIZE:
            rows.append([])
            used = 0
        rows[-1].append(module)
        used += size
    return rows


def _feed_context_2013(videos: list[dict], title: str) -> dict:
    """Lay a list of videos out like the 2013 home page: four large videos, shelves
    below them, and lists on the side."""

    lead = [video for video in videos if video.get('module_view') == 'lead'][:4] or videos[:4]
    rest = [video for video in videos if not any(video is used for used in lead)]
    side = _group_by_section([v for v in rest if v.get('module_view') == 'side'], title)
    shelves = _group_by_section([v for v in rest if v.get('module_view') != 'side'], title)

    if not side:
        # Late 2013 captures and flat lists have no side column. Fill it with
        # what doesn't fit in the shelves.
        side = [
            {**module, 'videos': module['videos'][SHELF_ROW_SIZE:SHELF_ROW_SIZE + 4]}
            for module in shelves[:3] if len(module['videos']) > SHELF_ROW_SIZE
        ]
    return {
        'lead': lead,
        'shelf_rows': _shelf_rows([
            {**module, 'videos': module['videos'][:SHELF_ROW_SIZE]} for module in shelves
        ]),
        'side_modules': side,
    }


def _home_2013():
    """Render the 2013 version of the home page: the guide's first item"""

    if recommended := get_recommendations(FEED_SIZE):
        context = _category_context_2013(recommended, RECOMMENDED_TITLE)
        for module in context['side_modules']:
            module['title'] = 'More for You'
        return render_template(
            get_preferred_template('home'),
            homepage=True,
            guide_selected=RECOMMENDED_FEED,
            **context,
        )
    return _popular_2013()


def _popular_2013():
    """Render "Popular on YouTube", the videos of the 2013 home page"""

    videos = _current_frontpage()['videos']
    if not any(video.get('section') for video in videos):
        # A flat list (playlist fallback): add shelves of the categories.
        videos = videos[:4] + [
            {**video, 'section': category['display_name']}
            for category in get_homepage_categories()
            for video in get_homepage_videos(category['feed_id'], limit=SHELF_ROW_SIZE + 4)
        ]
    return render_template(
        get_preferred_template('home'),
        homepage=True,
        guide_selected='youtube',
        **_feed_context_2013(videos, 'Most Popular'),
    )


# Videos on a category's page in 2013. The side column has the end of the last section.
FEED_SIZE = 40
FEED_SIDE_SIZE = 8


def _category_context_2013(videos: list[dict], title: str) -> dict:
    """Lay a category's videos out like the 2013 home page, with as many rows of shelves
    as its sections need. Only the first row of a section has its title."""

    lead, rest = videos[:4], videos[4:]
    side = rest[SHELF_ROW_SIZE:][-FEED_SIDE_SIZE:]
    shelf_rows = []
    for module in _group_by_section(rest[:len(rest) - len(side)], title):
        for start in range(0, len(module['videos']), SHELF_ROW_SIZE):
            shelf_rows.append([{
                'title': '' if start else module['title'],
                'videos': module['videos'][start:start + SHELF_ROW_SIZE],
            }])
    return {
        'lead': lead,
        'shelf_rows': shelf_rows,
        'side_modules': _group_by_section(side, title),
    }


def feed_page(feed_name: str):
    """The page of a category, or of "Popular on YouTube", which the 2013 guide links to."""

    if get_layout() != '2013':
        return redirect('/')
    if feed_name == 'youtube':
        return _popular_2013()
    category = next((c for c in get_homepage_categories() if c['feed_id'] == feed_name), None)
    if category is None:
        abort(404)
    return render_template(
        get_preferred_template('home'),
        guide_selected=feed_name,
        **_category_context_2013(_category_videos(feed_name, FEED_SIZE), category['display_name']),
    )


def guide_feeds() -> list[dict]:
    """The items of the 2013 guide, for its template. The first one is the home page."""

    recommended = [
        {'feed_id': RECOMMENDED_FEED, 'display_name': RECOMMENDED_FEED_TITLE, 'url': '/'},
    ] if get_recommendations(FEED_SIZE) else []
    return [
        *recommended,
        {
            'feed_id': 'youtube',
            'display_name': 'Popular on YouTube',
            'url': '/feed/youtube' if recommended else '/',
        },
        *({**category, 'url': f"/feed/{category['feed_id']}"} for category in get_homepage_categories()),
    ]


def home_page():
    """Home page handler

    /?version=2010 saves that version, like the settings page does, and then
    opens the plain home page. Without a layout from the user or the server, the
    version switcher opens instead.
    """

    version = request.args.get('version')
    if version is not None:
        if version not in LAYOUTS:
            abort(400)
        response = redirect('/', code=303)
        set_flag(response, 'preferred_version', version)
        return response

    if chosen_layout() is None:
        return redirect('/backtube')

    match get_layout():
        case '2013':
            return _home_2013()
        case '2012':
            return _home_2012()
        case '2011':
            return _home_2011()
        case '2009' | '2010':
            return _home_2009()
        case _:
            return "No available template"


def guide_ajax():
    feed_name = request.args.get('feed_name', 'trending').strip().lower()
    display_names = {
        'youtube': 'From YouTube',
        'trending': 'Trending',
        'popular': 'Popular',
        RECOMMENDED_FEED: RECOMMENDED_FEED_TITLE,
        SUBSCRIPTIONS_FEED: 'Subscriptions',
    }
    display_names.update({
        category['feed_id']: category['display_name']
        for category in get_homepage_categories()
    })
    display_name = display_names.get(
        feed_name,
        feed_name.replace('-', ' ').title(),
    )
    if feed_name == 'youtube':
        videos = _current_frontpage()['videos']
    elif feed_name == RECOMMENDED_FEED:
        videos = get_recommendations(RECOMMENDED_COUNT_2012)
    elif feed_name == SUBSCRIPTIONS_FEED:
        videos = library.subscription_videos()
    else:
        videos = _category_videos(feed_name)
    context = (
        _feed_context_2013(videos, display_name)
        if get_layout() == '2013'
        else {}
    )
    feed_html = render_template(
        get_preferred_template('home_feed'),
        feed_name=feed_name,
        feed_display_name=display_name,
        videos=videos,
        suggested=(
            suggested_channels(template_year(get_layout()), limit=SUGGESTED_CHANNELS)
            if feed_name == SUBSCRIPTIONS_FEED and accounts.current_user() and not library.my_subscriptions() else []
        ),
        empty_message=(
            'The latest videos of the channels you subscribe to appear here.'
            if feed_name == SUBSCRIPTIONS_FEED else ''
        ),
        **context,
    )
    return {
        'paging': None,
        'feed_html': feed_html,
    }


def guide_user_ajax():
    """The feed of a channel in the 2012 guide, which has the user's subscriptions."""

    found = library.channel_feed(request.args.get('user_id', ''))
    if not found:
        abort(404)
    channel, videos = found
    return {
        'paging': None,
        'feed_html': render_template(
            '2012/home_feed.html.j2',
            feed_name=channel['id'],
            feed_display_name=channel['name'],
            channel={**channel, 'url': channel_url(channel['id'])},
            videos=videos,
            empty_message='This channel has no videos.',
        ),
    }
