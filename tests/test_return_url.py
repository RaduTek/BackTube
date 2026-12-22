"""Where the BackTube pages' "Back to YouTube" and version buttons lead. No network, no database."""

from html import escape

import pytest

from app import app

HOME = '/'


@pytest.mark.parametrize('referrer, target', [
    (None, HOME),
    ('http://localhost/', HOME),
    ('http://localhost/watch?v=abc&list=PL1', '/watch?v=abc&list=PL1'),
    ('http://localhost/results?search_query=a%26b', '/results?search_query=a%26b'),
    ('http://localhost/feed/music', '/feed/music'),
    ('http://localhost/user/caf%C3%A9/videos?page=2', '/user/caf%C3%A9/videos?page=2'),
    ('http://localhost/channel/UC1/', '/channel/UC1/'),
    # Pages that don't use the layout
    ('http://localhost/backtube', HOME),
    ('http://localhost/backtube/stats', HOME),
    ('http://localhost/watch_ajax?action_get_comments=1', HOME),
    ('http://localhost/feeds/api/videos', HOME),
    ('http://localhost/nothing/here', HOME),
    # Other sites, and URLs that would lead to one
    ('http://example.com/watch?v=abc', HOME),
    ('//example.com/watch?v=abc', HOME),
    ('http://localhost//example.com', HOME),
    ('http://[/watch', HOME),
])
def test_buttons_lead_back_to_layout_pages(layout_stats, referrer, target):
    client = app.test_client()
    html = client.get('/backtube', headers={'Referer': referrer} if referrer else {}).get_data(as_text=True)
    assert f'id="bt-back" class="yt-uix-button yt-uix-button-default" href="{escape(target)}"' in html
    assert f'name="next" value="{escape(target)}"' in html

    # The form's value isn't trusted either.
    response = client.post('/backtube', data={'layout': '2010', 'next': referrer or ''})
    assert (response.status_code, response.location) == (303, target)


def test_version_form_without_a_page_opens_the_home_page(layout_stats):
    response = app.test_client().post('/backtube', data={'layout': '2010'})
    assert response.location == HOME
