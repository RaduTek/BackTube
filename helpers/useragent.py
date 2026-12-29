"""Readable browser and OS names from a User-Agent header, old browsers included."""

import re

# First match wins, so browsers that imitate others come before the ones they imitate.
_BROWSERS = [
    (r'(?:Edge|EdgA|EdgiOS|Edg)/([\d.]+)', 'Microsoft Edge'),
    (r'OPR/([\d.]+)', 'Opera'),
    (r'Opera Mini/([\d.]+)', 'Opera Mini'),
    (r'Opera.*Version/([\d.]+)', 'Opera'),
    (r'Opera[ /]([\d.]+)', 'Opera'),
    (r'SamsungBrowser/([\d.]+)', 'Samsung Internet'),
    (r'IEMobile[ /]([\d.]+)', 'Internet Explorer Mobile'),
    (r'PaleMoon/([\d.]+)', 'Pale Moon'),
    (r'SeaMonkey/([\d.]+)', 'SeaMonkey'),
    (r'(?:Firefox|FxiOS)/([\d.]+)', 'Firefox'),
    (r'(?:Chrome|CriOS)/([\d.]+)', 'Chrome'),
    (r'Android.*Version/([\d.]+)', 'Android Browser'),
    (r'Version/([\d.]+).*Safari/', 'Safari'),
    (r'Netscape\d?/([\d.]+)', 'Netscape'),
]

# The oldest versions that count as modern in plays_fragmented_mp4: those of about 2017 and 2018,
# and the first Edge that is based on Chromium.
_FRAGMENTED_MP4_SINCE = {
    'Chrome': 60,
    'Firefox': 60,
    'Microsoft Edge': 79,
    'Opera': 47,
    'Samsung Internet': 8,
}

# The Windows version numbers in the header; 11 still says it is 10.
_WINDOWS_NT = {
    '10.0': 'Windows 10 or 11',
    '6.3': 'Windows 8.1',
    '6.2': 'Windows 8',
    '6.1': 'Windows 7',
    '6.0': 'Windows Vista',
    '5.2': 'Windows XP x64 or Server 2003',
    '5.1': 'Windows XP',
    '5.01': 'Windows 2000',
    '5.0': 'Windows 2000',
}

_SYSTEMS = [
    (r'Windows Phone(?: OS)? ([\d.]+)', 'Windows Phone'),
    (r'Win 9x 4\.90|Windows ME', 'Windows Me'),
    (r'Windows 98|Win98', 'Windows 98'),
    (r'Windows 95|Win95', 'Windows 95'),
    (r'Windows CE', 'Windows CE'),
    (r'Windows', 'Windows'),
    (r'(?:iPhone|iPad|iPod).*? OS ([\d_]+)', 'iOS'),
    (r'iPhone|iPad|iPod', 'iOS'),
    (r'Android ([\d.]+)', 'Android'),
    (r'Android', 'Android'),
    (r'CrOS', 'ChromeOS'),
    (r'Mac OS X (10[._]15)', 'macOS 10.15 or newer'),
    (r'Mac OS X ([\d_.]+)', 'Mac OS X'),
    (r'Mac OS X', 'Mac OS X'),
    (r'Mac_PowerPC|Macintosh', 'Mac OS'),
    (r'Linux', 'Linux'),
    (r'(FreeBSD|OpenBSD|NetBSD)', 'BSD'),
]


def browser_name(user_agent: str) -> str:
    """The browser's name and version, or 'Unknown'."""

    for pattern, name in _BROWSERS:
        if match := re.search(pattern, user_agent):
            return f'{name} {match[1]}'

    # In compatibility view IE claims to be version 7; Trident gives the real one.
    trident = re.search(r'Trident/(\d+)', user_agent)
    msie = re.search(r'MSIE ([\d.]+)', user_agent)
    if trident:
        real = int(trident[1]) + 4
        mode = ' (compatibility view)' if msie and int(msie[1].split(".")[0]) < real else ''
        return f'Internet Explorer {real}{mode}'
    if msie:
        return f'Internet Explorer {msie[1]}'
    return 'Unknown'


def plays_fragmented_mp4(user_agent: str) -> bool:
    """Whether the browser is known to play fragmented MP4s well: a modern one that reads them itself.

    Others leave videos to the system. Safari 7 reads such a file to its end before it plays,
    and Media Foundation, which Internet Explorer and early Firefox versions use, can't play it
    before Windows 8.
    """

    if os_name(user_agent).startswith('iOS') or re.search(r'(?:CriOS|FxiOS|EdgiOS)/', user_agent):
        return False  # Safari's engine, whatever the name; iPads can claim to be a Mac
    name, _, version = browser_name(user_agent).rpartition(' ')
    oldest = _FRAGMENTED_MP4_SINCE.get(name)
    return oldest is not None and int(version.split('.')[0] or 0) >= oldest


def os_name(user_agent: str) -> str:
    """The operating system's name and version, or 'Unknown'."""

    for pattern, name in _SYSTEMS:
        match = re.search(pattern, user_agent)
        if not match:
            continue
        if name == 'Windows':
            nt = re.search(r'Windows NT ([\d.]+)', user_agent)
            return _WINDOWS_NT.get(nt[1], f'Windows NT {nt[1]}') if nt else name
        if name == 'BSD':
            return match[1]
        if name.startswith('macOS') or not match.lastindex:
            return name
        return f"{name} {match[1].replace('_', '.')}"
    return 'Unknown'
