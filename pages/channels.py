"""The "Add Channels" page of 2012."""

from flask import abort, render_template, request

from helpers.flags import get_layout
from helpers.frontpage import template_year
from helpers.homepage import get_homepage_categories
from helpers.library import my_subscriptions
from helpers.suggestions import suggested_channels

NOTES = {'registered': 'You are now registered!'}


def channels_page():
    if get_layout() != '2012':
        abort(404)
    categories = [
        {'id': '', 'title': 'Recommended for You', 'url': '/channels'},
        {'id': 'popular', 'title': 'Popular', 'url': '/channels?c=popular'},
        *({'id': c['feed_id'], 'title': c['display_name'], 'url': f"/channels?c={c['feed_id']}"}
          for c in get_homepage_categories()),
    ]
    selected = request.args.get('c', '')
    if selected not in {category['id'] for category in categories}:
        abort(404)
    return render_template(
        '2012/channels.html.j2',
        categories=categories, selected=selected,
        channels=suggested_channels(template_year('2012'), selected),
        subscription_count=len(my_subscriptions()),
        note=NOTES.get(request.args.get('note', '')),
    )
