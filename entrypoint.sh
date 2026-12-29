#!/bin/sh

bind=$BACKTUBE_BIND:$BACKTUBE_PORT
workers=$BACKTUBE_WORKERS
threads=$BACKTUBE_THREADS

cd /app

exec gunicorn --bind ${bind} --workers ${workers} --worker-class gthread --threads ${threads} app:app