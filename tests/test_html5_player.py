"""The HTML5 player's design in each layout. No network, no database."""

import re

import pytest

from app import app
from helpers.flags import LAYOUTS

SCRIPT = '/site_assets/backtube/html5-player.js'
# Layout -> the folder of its player's stylesheet, for those that restyle the 2012 player
DESIGNS = {'2009': '2009', '2010': '2010', '2011': '2010'}


def _get(path, layout):
    client = app.test_client()
    client.set_cookie('backtube_preferred_version', layout)
    return client.get(path)


def _template(layout):
    return _get('/html5_player_template', layout).get_data(as_text=True)


def _macros(layout):
    return app.jinja_env.get_template(f'{layout}/_macros.html.j2').module


def _classes(html):
    return {name for value in re.findall(r'class="([^"]*)"', html) for name in value.split()}


@pytest.mark.parametrize('layout', LAYOUTS)
def test_template_has_the_design_of_its_layout(layout):
    classes = _classes(_template(layout))
    assert ('player-2009' in classes, 'player-2010' in classes) == (layout == '2009', layout in ('2010', '2011'))


@pytest.mark.parametrize('layout', [layout for layout in LAYOUTS if layout != '2013'])
def test_quality_menu_has_what_the_player_script_picks(layout):
    # It fails on a quality that isn't there. "undefined" is its name for 240p, which small players use.
    items = re.findall(r'<li class="yt-uix-button-menu-item" data-value="(\w+)">\s*<span>', _template(layout))
    assert {'1080p', '720p', '480p', '360p', 'undefined'} <= set(items)


def test_2010_and_2011_share_a_player():
    assert _template('2010').strip() == _template('2011').strip()


@pytest.mark.parametrize('layout', DESIGNS)
def test_template_keeps_what_the_player_script_looks_up(layout):
    # The 2012 player script fails on a missing element. This one is only for the 2012 styles.
    assert _classes(_template('2012')) - _classes(_template(layout)) <= {'html5-overlay-button-background'}


@pytest.mark.parametrize('layout', LAYOUTS)
def test_f_key_has_a_button_to_press(layout):
    assert 'html5-fullscreen-button' in _classes(_template(layout))
    page = str(_macros(layout).player_js({'player_config': {}, 'config_vars': {}}))
    assert 'event.keyCode !== 70' in page and "'.html5-fullscreen-button'" in page


@pytest.mark.parametrize('layout', DESIGNS)
def test_every_control_is_there_once(layout):
    html = _template(layout)
    for name in ('html5-play-button', 'html5-volume-control', 'progress-text', 'html5-scrubber-button', 'html5-quality-button'):
        assert len(re.findall(rf'class="[^"]*\b{name}(?![\w-])', html)) == 1, name


@pytest.mark.parametrize(('layout', 'design'), DESIGNS.items())
def test_stylesheet_comes_after_the_one_it_changes(layout, design):
    css = str(_macros(layout).player_css('/base.css'))
    assert 0 < css.index('/base.css') < css.index(f'/site_assets/{design}/html5-player.css')


@pytest.mark.parametrize('path', [
    '/site_assets/2009/html5-player.css', '/site_assets/2009/html5-player.png',
    '/site_assets/2010/html5-player.css', '/site_assets/2010/html5-player.png', SCRIPT,
])
def test_assets_are_served(path):
    assert _get(path, '2009').status_code == 200
