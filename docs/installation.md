# Installation

## Docker

The included `docker-compose.yml` starts BackTube and a MongoDB instance:

```sh
docker compose up -d --build
```

Then open <http://localhost:5000>.

Downloaded media is kept in the `cache` volume and the database in the
`mongo_data` volume. To use a different host port, number of workers or default
layout (`BACKTUBE_LAYOUT`), set them in the environment or in a `.env` file next to `docker-compose.yml`:

```sh
BACKTUBE_PORT=8080 BACKTUBE_WORKERS=4 docker compose up -d
```

## Standalone

You need:

- Python 3.14 or newer
- MongoDB, reachable at `mongodb://localhost:27017` by default
- [Deno](https://deno.com), which yt-dlp uses to solve YouTube's JavaScript
  challenges
- [ffmpeg](https://ffmpeg.org), which makes ordinary MP4s of the separate video and
  audio streams once they are complete, and FLV copies of those for the Flash player

If you don't have MongoDB installed, you can start it in a container:

```sh
docker run -d --name backtube-mongo -p 27017:27017 mongo:7
```

Install the dependencies:

```sh
python -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
```

Start the development server:

```sh
flask --app app run --host 0.0.0.0
```

Or run it with gunicorn, as the Docker image does:

```sh
gunicorn --bind 0.0.0.0:5000 --workers 2 --worker-class gthread --threads 32 app:app
```

The threads matter: a video that is playing can occupy one for its whole length.

Then open <http://localhost:5000>. Cached media is stored in `./cache` unless
`BACKTUBE_CACHE_DIR` says otherwise.

See [Configuration](configuration.md) for all settings.
