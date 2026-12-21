import requests
from datetime import datetime, timedelta
from pathlib import Path
from time import sleep


YT_PAGE_URL = "http://youtube.com"

DATE_START = datetime(2011, 12, 1, 19, 00, 00)
DATE_END = datetime(2013, 1, 1, 19, 00, 00)
DATE_STEP = timedelta(1)

DATE_FMT = '%Y%m%d%H%M%S'

OUTPUT_DIR = Path('saved')

WAIT_TIME = 10


def make_url(date: datetime) -> str:
    return 'https://web.archive.org/web/' + date.strftime(DATE_FMT) + 'id_/' + YT_PAGE_URL


def get_page(date: datetime) -> str:
    url = make_url(date)

    print(f'Requesting for URL: {url}')

    req = requests.get(url)

    req.raise_for_status()

    html = req.text

    path = OUTPUT_DIR / str(date.year) / f"{date.strftime(DATE_FMT)}.html"
    path.parent.mkdir(parents=True, exist_ok=True)

    with open(path, 'w', encoding='utf-8') as f:
        f.write(html)

    return str(path)


def run_downloader():
    date = DATE_START
    saved = 0

    while date <= DATE_END:
        print(f'Loading page from {date}')

        try:
            path = get_page(date)

        except Exception as e:
            print(f'Error: {e}')

        print(f'Saved page to {path}')
        saved += 1
        date += DATE_STEP
        sleep(WAIT_TIME)

    print(f'Saved {saved} pages from {DATE_START} to {DATE_END}')

if __name__ == '__main__':
    run_downloader()
