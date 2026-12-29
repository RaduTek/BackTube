"""Browser and OS names shown on the bug report page."""

import pytest

from helpers.useragent import browser_name, os_name, plays_fragmented_mp4

WEBKIT = 'AppleWebKit/537.36 (KHTML, like Gecko)'


@pytest.mark.parametrize('agent, browser, system', [
    ('Mozilla/4.0 (compatible; MSIE 6.0; Windows 98; Win 9x 4.90)', 'Internet Explorer 6.0', 'Windows Me'),
    ('Mozilla/4.0 (compatible; MSIE 8.0; Windows NT 5.1; Trident/4.0)', 'Internet Explorer 8', 'Windows XP'),
    ('Mozilla/4.0 (compatible; MSIE 7.0; Windows NT 6.1; Trident/4.0)',
     'Internet Explorer 8 (compatibility view)', 'Windows 7'),
    ('Mozilla/5.0 (Windows NT 6.3; Trident/7.0; rv:11.0) like Gecko', 'Internet Explorer 11', 'Windows 8.1'),
    ('Opera/9.80 (Windows NT 6.0) Presto/2.12.388 Version/12.16', 'Opera 12.16', 'Windows Vista'),
    ('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_6_8) AppleWebKit/534.59.8 (KHTML, like Gecko) Version/5.1.9 Safari/534.59.8',
     'Safari 5.1.9', 'Mac OS X 10.6.8'),
    ('Mozilla/5.0 (Macintosh; PPC Mac OS X 10.4; rv:2.0) Gecko/20100101 Firefox/4.0', 'Firefox 4.0', 'Mac OS X 10.4'),
    ('Mozilla/5.0 (iPhone; CPU iPhone OS 5_1_1 like Mac OS X) AppleWebKit/534.46 (KHTML, like Gecko) Version/5.1 Mobile/9B206 Safari/7534.48.3',
     'Safari 5.1', 'iOS 5.1.1'),
    ('Mozilla/5.0 (Linux; U; Android 2.3.6; en-us) AppleWebKit/533.1 (KHTML, like Gecko) Version/4.0 Mobile Safari/533.1',
     'Android Browser 4.0', 'Android 2.3.6'),
    (f'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) {WEBKIT} Chrome/140.0.0.0 Safari/537.36',
     'Chrome 140.0.0.0', 'macOS 10.15 or newer'),
    (f'Mozilla/5.0 (Windows NT 10.0; Win64; x64) {WEBKIT} Chrome/140.0.0.0 Safari/537.36 Edg/140.0.0.0',
     'Microsoft Edge 140.0.0.0', 'Windows 10 or 11'),
    ('Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0', 'Firefox 140.0', 'Linux'),
    ('curl/8.0', 'Unknown', 'Unknown'),
    ('', 'Unknown', 'Unknown'),
])
def test_names(agent, browser, system):
    assert browser_name(agent) == browser
    assert os_name(agent) == system


@pytest.mark.parametrize('agent, expected', [
    (f'Mozilla/5.0 (Windows NT 10.0; Win64; x64) {WEBKIT} Chrome/140.0.0.0 Safari/537.36', True),
    (f'Mozilla/5.0 (Windows NT 10.0; Win64; x64) {WEBKIT} Chrome/140.0.0.0 Safari/537.36 Edg/140.0.0.0', True),
    (f'Mozilla/5.0 (Windows NT 10.0; Win64; x64) {WEBKIT} Chrome/140.0.0.0 Safari/537.36 OPR/124.0.0.0', True),
    ('Mozilla/5.0 (Windows NT 6.1; rv:115.0) Gecko/20100101 Firefox/115.0', True),
    ('Mozilla/5.0 (Windows NT 6.1; rv:60.0) Gecko/20100101 Firefox/60.0', True),
    ('Mozilla/5.0 (Windows NT 6.1; rv:59.0) Gecko/20100101 Firefox/59.0', False),
    ('Mozilla/5.0 (Windows NT 6.1; rv:24.0) Gecko/20100101 Firefox/24.0', False),
    (f'Mozilla/5.0 (Windows NT 6.1) {WEBKIT} Chrome/30.0.1599.101 Safari/537.36', False),
    (f'Mozilla/5.0 (Windows NT 10.0) {WEBKIT} Chrome/64.0.3282.140 Safari/537.36 Edge/18.17763', False),
    ('Mozilla/5.0 (compatible; MSIE 9.0; Windows NT 6.1; Trident/5.0)', False),
    ('Mozilla/5.0 (Windows NT 6.1; Trident/7.0; rv:11.0) like Gecko', False),
    ('Opera/9.80 (Windows NT 6.0) Presto/2.12.388 Version/12.16', False),
    ('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_9_5) AppleWebKit/537.78.2 (KHTML, like Gecko) Version/7.0.6 Safari/537.78.2', False),
    (f'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) {WEBKIT} CriOS/120.0 Mobile/15E148 Safari/604.1', False),
    (f'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) {WEBKIT} CriOS/120.0 Safari/604.1', False),
    ('Mozilla/5.0 (Linux; U; Android 2.3.6; en-us) AppleWebKit/533.1 (KHTML, like Gecko) Version/4.0 Mobile Safari/533.1', False),
    ('curl/8.0', False),
    ('', False),
])
def test_plays_fragmented_mp4(agent, expected):
    assert plays_fragmented_mp4(agent) is expected
