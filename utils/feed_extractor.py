import json
import traceback
from bs4 import BeautifulSoup, Tag
from datetime import datetime, timedelta
from pathlib import Path
from time import sleep
from urllib import parse as urlparse


DATE_FMT = '%Y%m%d%H%M%S'

INPUT_DIR = Path('saved/2012')

WAIT_TIME = 1


def ensure_str(s: str | list[str]) -> str:
    if isinstance(s, list):
        return clean_str(" ".join(s))

    return clean_str(s)


def clean_str(s: str) -> str:
    return s.strip(' \t\n').replace('\n', '')


def parse_number(s: str, default = 0) -> int:
    try:
        return int(clean_str(s).split(' ', 1)[0].replace(',', '').replace('•', ''))
    except:
        return default


def parse_rel_date(s: str, base: datetime) -> tuple[datetime | None, str]:
    delta : timedelta | None = None
    tok = clean_str(s).split(' ') # ['2', 'days', 'ago']
    
    if tok[0] == 'há':
        tok = tok[1:]
    
    scale = tok[1]
    newscale = ""

    try:
        idelta = int(tok[0])
        plural = 's' if idelta > 1 else ''
    except Exception:
        return None, s

    if scale in ['hour', 'hours', 'uur', 'hora', 'horas']:
        delta = timedelta(hours=idelta)
        newscale = "hour"
    elif scale in ['day', 'days', 'dag', 'dagen', 'dia', 'dias']:
        delta = timedelta(days=idelta)
        newscale = "day"
    elif scale in ['week', 'weeks']:
        delta = timedelta(days=idelta * 7)
        newscale = "week"
    elif scale in ['month', 'months']:
        delta = timedelta(days=idelta * 30)
        newscale = "month"
    elif scale in ['year', 'years']:
        delta = timedelta(days=idelta * 365)
        newscale = "year"
    else:
        return None, s
    
    return base + delta, f"{idelta} {newscale}{plural} ago"


def parse_duration(s: str) -> int:
    s = clean_str(s)
    tok = s.split(':')
    i = 0

    for t in tok:
        i = i * 60 + int(t)

    return i


def parse_watch_url_to_id(url: str) -> str:
    query = urlparse.parse_qs(urlparse.urlparse(url).query)
    return ensure_str(query['v'])


def extract_feed_videos_2012(soup: BeautifulSoup, date: datetime) -> list[dict]:
    feed_videos = []

    feed = soup.find('div', class_='feed-page')
    if not feed:
        print("ERROR: Item div.feed-page not found!")
        return []

    feed_ul = feed.find('ul')
    if not feed_ul:
        print("ERROR: Item ul not found in div.feed-page!")
        return []

    feed_li = feed.find_all('li')
    if len(feed_li) == 0:
        print("ERROR: No videos in feed ul!")
        return []
    
    for li in feed_li:

        link = li.find('a', class_='title')
        if not link:
            print("WARN: No video title link found for item:", li)
            continue

        href = str(link.get('href', ''))
        video_id = parse_watch_url_to_id(href)
        
        video : dict[str, object] = {
            'type': 'video',
            'id': video_id,
            'title': clean_str(link.text),
            'url': href,
            'thumbnail_url': f'http://i.ytimg.com/vi/{video_id}/hqdefault.jpg',
            'featured_date': date.date().isoformat()
        }

        link_user = li.find('a', class_='yt-user-name')
        if not link_user:
            link_user_wrap = li.find(class_='feed-item-owner')
            if link_user_wrap:
                link_user = link_user_wrap.find('a')
        if link_user:
            username = clean_str(link_user.text)
            video['channel_name'] = video['channel_handle'] = username
            video['channel_url'] = str(link_user.get('href', ''))
        else:
            print(f"WARN: a.yt-user-name not found for {video_id}")

        view_count = li.find('span', class_='view-count')
        if view_count:
            video['view_count'] = parse_number(view_count.text)
        else:
            print(f"WARN: span.view-count not found for {video_id}")

        time_created = li.find('span', class_='time-created') or li.find(class_='feed-item-time')
        if time_created:
            date_real, date_text = parse_rel_date(clean_str(time_created.text), date)
            video['published_date_text'] = date_text
            if date_real:
                video['published_at'] = date_real.isoformat()
            else:
                print(f"WARN: Date not parsed '{date_text}'")
        else:
            print(f"WARN: span.time-created not found for {video_id}")

        description = li.find('div', class_='description')
        if description:
            video['description'] = clean_str(description.text)
            video['description_formatted'] = ensure_str([str(c) for c in description.contents])
        else:
            print(f"WARN: div.description not found for {video_id}")

        video_time = li.find('span', class_='video-time')
        if video_time:
            time_str = clean_str(video_time.text)
            video['duration_text'] = time_str
            video['duration'] = parse_duration(time_str)
        else:
            print(f"WARN: span.video-time not found for {video_id}")

        feed_videos.append(video)

    return feed_videos


def extract_sidebar_2012(soup: BeautifulSoup, date: datetime) -> dict:
    video_sidebar = soup.find('div', id='video-sidebar')

    if not video_sidebar:
        print("ERROR: No #video-sidebar found, can't extract sidebar items")
        return {}

    data: dict[str, object] = {}

    def extract_sidebar_videos(ul: Tag) -> list[dict]:
        videos = []

        for li in ul.find_all('li'):
            anchor = li.find('a')
            if not anchor:
                print("WARN: Anchor not found for ", li)
                continue

            href = str(anchor.get('href', ''))
            video_id = parse_watch_url_to_id(href)
            title = clean_str(li.find('span', class_='title').text) # type: ignore
            channel_name = clean_str(li.find('span', class_='yt-user-name').text) # type: ignore
            duration_text = clean_str(li.find('span', class_='video-time').text) # type: ignore
            view_count = parse_number(li.find('span', class_='view-count').text) # type: ignore

            videos.append({
                'type': 'video',
                'id': video_id,
                'url': href,
                'title': title,
                'channel_name': channel_name,
                'channel_handle': channel_name,
                'view_count': view_count,
                'duration_text': duration_text,
                'duration': parse_duration(duration_text),
                'featured_date': date.date().isoformat()
            })

        return videos

    for item in video_sidebar.find_all('h3'):
        header_text = clean_str(item.text)
        if header_text == 'Spotlight':
            data['spotlight'] = {
                'type': 'spotlight',
                'title': clean_str(item.find_next_sibling('h2').text), # type: ignore
                'description': clean_str(item.find_next_sibling('p').text), # type: ignore
                'published_at': date.date().isoformat(),
                'items': extract_sidebar_videos(item.find_next_sibling('ul')) # type: ignore
            }
            print(f'INFO: Extracted sidebar spotlight: {data['spotlight']['title']}')
        elif header_text == 'Featured':
            featured = extract_sidebar_videos(item.find_next_sibling('ul')) # type: ignore
            data['featured'] = featured
            print(f'INFO: Extracted {len(featured)} featured videos!')
        else:
            print(f'Unknown sidebar header: {header_text}')

    return data


def parse_page(html: str, date: datetime):
    soup = BeautifulSoup(html, features='html.parser')

    data = {
        'feed_videos': extract_feed_videos_2012(soup, date),
    }

    data.update(extract_sidebar_2012(soup, date))

    return data


def run_extractor():
    all_feed_videos: dict[str, dict] = {}
    spotlights = {}
    featured = {}

    total_feed_videos = 0

    files = INPUT_DIR.glob("*.html")

    # for file in list(files)[:10]:
    for file in files:
        filename = file.name.rsplit('.', 1)[0]
        date = datetime.strptime(filename, DATE_FMT)
        date_iso = date.date().isoformat()

        print(f"\nReading file {file} - {date}")

        with open(file, 'r', encoding='utf-8') as f:
            html = f.read()

        videos = []
        try:
            result = parse_page(html, date)
            videos = result['feed_videos']

            if 'spotlight' in result:
                spotlights[date_iso] = result['spotlight'] # type: ignore

            if 'featured' in result:
                featured[date_iso] = result['featured']

            print(f"Parsed {len(videos)} videos!")
        except Exception as e:
            print(f"Failed to parse: {e}")
            print(traceback.format_exc())

        total_feed_videos += len(videos)
        for video in videos:
            video_id = video['id']

            if video_id in all_feed_videos:
                all_feed_videos[video_id].update(video)
            else:
                all_feed_videos[video['id']] = video


    with open('videos.json', 'w') as f:
        json.dump(all_feed_videos, f, indent=4)

    total_saved = len(all_feed_videos)
    print(f'\nSaved {total_saved} feed videos!')
    if total_feed_videos > total_saved:
        print(f'{total_feed_videos - total_saved} duplicates.')


    with open('spotlights.json', 'w') as f:
        json.dump(spotlights, f, indent=4)

    print(f'\nSaved {len(spotlights)} spotlights!')


    with open('featured.json', 'w') as f:
        json.dump(featured, f, indent=4)

    print(f'\nSaved {len(featured)} featured video lists!')


if __name__ == '__main__':
    run_extractor()
