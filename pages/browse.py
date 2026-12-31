"""The browse pages of 2012: /videos, the categories in its sidebar, and the Music, Sports,
News and Movies pages. Other layouts don't have them."""

from flask import redirect, render_template

from . import get_preferred_template
from helpers.categoryfeeds import get_browse_videos, get_category_videos
from helpers.flags import get_layout
from helpers.frontpage import template_year
from helpers.homepage import CATEGORY_DISPLAY_NAMES, get_homepage_videos
from helpers.movies import get_movies

# The pages by their address, with the names of their categories in helpers/homepage.py.
SIDEBAR_CATEGORIES = {
    'comedy': 'comedy',
    'entertainment': 'entertainment',
    'film': 'film',
    'gaming': 'gadgets',
    'howto': 'howto',
    'people': 'people',
    'pets': 'animals',
    'science': 'science',
    'travel': 'travel',
}
STAGE_CATEGORIES = {
    'music': 'music',
    'sports': 'sports',
    'news': 'news',
}
CATEGORY_PAGES = (*SIDEBAR_CATEGORIES, *STAGE_CATEGORIES)
TABS = [
    {'url': '/videos', 'title': 'Videos'},
    {'url': '/music', 'title': 'Music'},
    {'url': '/movies', 'title': 'Movies'},
    {'url': '/sports', 'title': 'Sports'},
    {'url': '/news', 'title': 'News'},
]

ROW_SIZE = 4
POPULAR_SIZE = 2 * ROW_SIZE
CATEGORY_SIZE = 10 * ROW_SIZE

# The Music, Sports and News pages.
STAGE_SIZE = 100  # more than a category has
CAROUSEL_SLIDE_SIZE = 3
CAROUSEL_SIZE = 2 * CAROUSEL_SLIDE_SIZE
TRENDING_SIZE = 6


def _chunks(videos: list[dict], size: int) -> list[list[dict]]:
    return [videos[start:start + size] for start in range(0, len(videos), size)]


def _category_videos(slug: str, limit: int) -> list[dict]:
    return (
        get_category_videos(slug, template_year(get_layout()), limit)
        # The searches failed: use the built-in list.
        or get_homepage_videos(slug, limit)
    )


def _section(title: str, icon: str, videos: list[dict], url: str = '') -> dict:
    return {'title': title, 'icon': icon, 'url': url, 'rows': _chunks(videos, ROW_SIZE)}


def _sidebar(selected: str) -> list[dict]:
    items = [{'url': '/videos', 'title': 'All Categories'}]
    items += [
        {'url': f'/{name}', 'title': CATEGORY_DISPLAY_NAMES[slug]}
        for name, slug in SIDEBAR_CATEGORIES.items()
    ]
    return [{**item, 'selected': item['url'] == selected} for item in items]


def videos_page():
    """The "Browse" page: the week's most viewed videos, and a row for each category."""

    if get_layout() != '2012':
        return redirect('/')

    popular, by_category = get_browse_videos(
        template_year(get_layout()), list(SIDEBAR_CATEGORIES.values()), POPULAR_SIZE, ROW_SIZE,
    )
    sections = [_section('Most Popular', 'most-viewed', popular or get_homepage_videos('popular', POPULAR_SIZE))]
    for name, slug in SIDEBAR_CATEGORIES.items():
        videos = by_category.get(slug) or get_homepage_videos(slug, ROW_SIZE)
        sections.append(_section(CATEGORY_DISPLAY_NAMES[slug], name, videos, f'/{name}'))
    return render_template(
        get_preferred_template('browse'),
        page_title='Videos',
        tabs=TABS,
        selected_tab='/videos',
        sidebar=_sidebar('/videos'),
        sections=[section for section in sections if section['rows']],
    )


def _stage_context(videos: list[dict]) -> dict:
    """Share a category's videos out between the carousel, the side column and the rows.
    The carousel takes the year's first, as there are fewer of the week."""

    week = [video for video in videos if video.get('section') == 'This Week']
    year = [video for video in videos if video.get('section') != 'This Week']
    carousel = (year + week)[:CAROUSEL_SIZE]
    used = {video['id'] for video in carousel}

    rest = [video for video in videos if video['id'] not in used]
    # With few videos, a row of them comes before the side column.
    trending_size = min(TRENDING_SIZE, max(0, len(rest) - ROW_SIZE))
    trending = sorted(rest, key=lambda video: video.get('view_count') or 0, reverse=True)[:trending_size]
    used.update(video['id'] for video in trending)

    sections = [
        {'title': title, 'slides': _chunks([video for video in part if video['id'] not in used], ROW_SIZE)}
        for title, part in (('Popular Videos', week), ('More Videos', year))
    ]
    return {
        'carousel': _chunks(carousel, CAROUSEL_SLIDE_SIZE),
        'sections': [section for section in sections if section['slides']],
        'trending': trending,
    }


def category_page(name: str):
    """/comedy, /music and so on"""

    if get_layout() != '2012':
        return redirect('/')

    if name in STAGE_CATEGORIES:
        slug = STAGE_CATEGORIES[name]
        return render_template(
            get_preferred_template('browse_stage'),
            page_title=name.title(),
            page_name=name,
            tabs=TABS,
            selected_tab=f'/{name}',
            **_stage_context(_category_videos(slug, STAGE_SIZE)),
        )

    slug = SIDEBAR_CATEGORIES[name]
    title = CATEGORY_DISPLAY_NAMES[slug]
    return render_template(
        get_preferred_template('browse'),
        page_title=title,
        tabs=TABS,
        selected_tab='/videos',
        sidebar=_sidebar(f'/{name}'),
        sections=[_section(title, name, _category_videos(slug, CATEGORY_SIZE))],
    )


# The first slide of the Movies page's carousel has a wide film and two posters, the others five.
MOVIE_FIRST_SLIDE_SIZE = 3
MOVIE_SLIDE_SIZE = 5


def movies_page():
    """The Movies page, with trailers in the place of films."""

    if get_layout() != '2012':
        return redirect('/')

    movies = get_movies(template_year(get_layout()))
    picks = movies['picks']
    return render_template(
        get_preferred_template('movies'),
        page_title='Movies',
        tabs=TABS,
        selected_tab='/movies',
        carousel=[
            slide for slide in
            [picks[:MOVIE_FIRST_SLIDE_SIZE], *_chunks(picks[MOVIE_FIRST_SLIDE_SIZE:], MOVIE_SLIDE_SIZE)]
            if slide
        ],
        sections=[
            {'title': section['title'], 'slides': _chunks(section['videos'], ROW_SIZE)}
            for section in movies['sections']
        ],
        top=movies['top'],
    )
