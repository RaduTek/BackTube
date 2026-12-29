FROM python:3.14-alpine

# default env
ENV BACKTUBE_BIND=0.0.0.0
ENV BACKTUBE_PORT=5000
ENV BACKTUBE_WORKERS=2
# a video that is playing can occupy a thread for its whole length
ENV BACKTUBE_THREADS=32
ENV BACKTUBE_DEBUG=False
ENV BACKTUBE_LOG_LEVEL=INFO
ENV BACKTUBE_CACHE_DIR=/cache

# ffmpeg to save MP4s and FLVs, deno as yt-dlp's JavaScript runtime
# (Alpine's musl build: the official deno binaries need glibc)
RUN apk add --no-cache ffmpeg deno

WORKDIR /app

# install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# script that starts gunicorn
ENTRYPOINT ["/app/entrypoint.sh"]