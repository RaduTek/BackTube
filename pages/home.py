from flask import render_template, request

from . import get_preferred_template
from helpers.flags import get_flag
from helpers.frontpage import get_frontpage, template_year
from helpers.homepage import get_homepage_categories, get_homepage_videos


def _current_frontpage():
    frontpage = get_frontpage(template_year(get_flag('preferred_version')))
    if not frontpage['videos']:
        # Neither a capture nor the fallback playlist is available.
        frontpage['videos'] = get_homepage_videos()
    return frontpage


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
    return render_template(
        get_preferred_template('home'), 
        homepage=True,
        feeds=system_feeds,
        feed_name='youtube',
        feed_display_name='From YouTube',
        videos=frontpage['videos'],
        spotlight=frontpage['spotlight'],
        featured=frontpage['featured'],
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
        module_rows=_module_rows(modules),
        spotlight=frontpage['spotlight'],
        side_modules=_group_by_section(frontpage['featured'], 'Featured'),
    )


def home_page():
    """Home page handler"""

    match get_flag('preferred_version'):
        case '2012':
            return _home_2012()
        case '2011':
            return _home_2011()
        case _:
            return "No available template"


def guide_ajax():
    feed_name = request.args.get('feed_name', 'trending').strip().lower()
    display_names = {
        'youtube': 'From YouTube',
        'trending': 'Trending',
        'popular': 'Popular',
    }
    display_names.update({
        category['feed_id']: category['display_name']
        for category in get_homepage_categories()
    })
    display_name = display_names.get(
        feed_name,
        feed_name.replace('-', ' ').title(),
    )
    feed_html = render_template(
        get_preferred_template('home_feed'),
        feed_name=feed_name,
        feed_display_name=display_name,
        videos=(
            _current_frontpage()['videos']
            if feed_name == 'youtube'
            else get_homepage_videos(feed_name)
        ),
    )
    return {
        'paging': None,
        'feed_html': feed_html,
    }