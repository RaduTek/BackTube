"""Retention cleanup of the on-disk caches (``<cache>/media`` and ``<cache>/proxy_data``).

Media: a saved file expires ``media_retention_days`` after the video was last
viewed (``last_viewed_at``) or, if it was never viewed since, after it was saved.
Expired entries are unset from the media doc and their files deleted; the doc
itself stays (formats, view counts). Docs with ``keep: true`` are exempt. Entries
whose file is gone are unset too, so ``/get_video`` re-downloads instead of
redirecting to a 404.

Files the database does not register -- folders with no media doc, yt-dlp
leftovers (``.part``, ``.fNNN.mp4``, ...), stray files -- are deleted once older
than ``cleanup_grace_hours``; the grace period protects downloads in progress.

Proxy: ``proxy_data/<md5>/`` is not tracked in the database, so a folder expires
``proxy_retention_days`` after its ``body`` was written (file mtime).

Every gunicorn worker starts :func:`start_scheduler`; a lease in the
``maintenance`` collection makes each cycle run on one worker only. Run by hand
with ``python -m helpers.cleanup [--dry-run]``.
"""

from __future__ import annotations

import argparse
import random
import re
import shutil
import threading
import time
from dataclasses import asdict, dataclass
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

from config import config
from logger import logger

from . import settings  # noqa: F401 - the values saved on the dashboard, also when run by hand
from .store import base as store_base
from .store import maintenance as maintenance_store
from .store import media as media_store

JOB = 'cache_cleanup'
_MD5 = re.compile(r'^[0-9a-f]{32}$')
# How often each worker checks whether a cycle is due (capped by the interval).
_POLL = timedelta(minutes=15)
_STARTUP_DELAY = (30, 90)  # seconds, randomised so workers don't race at boot


@dataclass
class Report:
    dry_run: bool = False
    media_expired: int = 0       # saved entries removed by retention
    media_missing: int = 0       # saved entries whose file was already gone
    media_unknown: int = 0       # unregistered files under media/
    proxy_expired: int = 0       # proxy folders past retention
    proxy_unknown: int = 0       # malformed proxy folders / stray files
    bytes_freed: int = 0
    errors: int = 0
    seconds: float = 0.0

    def as_dict(self) -> dict[str, Any]:
        return asdict(self)


# --- filesystem helpers ---------------------------------------------------------

def _mtime(path: Path) -> datetime | None:
    try:
        return datetime.fromtimestamp(path.stat().st_mtime, tz=timezone.utc)
    except OSError:
        return None


def _size(path: Path) -> int:
    if path.is_dir() and not path.is_symlink():
        return sum(_size(child) for child in path.iterdir())
    try:
        return path.lstat().st_size
    except OSError:
        return 0


def _older_than(path: Path, cutoff: datetime) -> bool:
    moment = _mtime(path)
    return moment is not None and moment < cutoff


def _delete(path: Path, report: Report) -> bool:
    """Delete a file or folder tree, counting freed bytes. Never raises."""

    size = _size(path)
    if not report.dry_run:
        try:
            if path.is_dir() and not path.is_symlink():
                shutil.rmtree(path)
            else:
                path.unlink()
        except FileNotFoundError:
            return False
        except OSError:
            logger.exception('cleanup: failed to delete %s', path)
            report.errors += 1
            return False
    report.bytes_freed += size
    return True


def _rmdir_if_empty(path: Path, report: Report) -> None:
    if report.dry_run:
        return
    try:
        path.rmdir()
    except OSError:
        pass  # not empty (or already gone)


def _aware(value: Any) -> datetime | None:
    if isinstance(value, datetime):
        return value if value.tzinfo else value.replace(tzinfo=timezone.utc)
    if isinstance(value, (int, float)):
        return datetime.fromtimestamp(value, tz=timezone.utc)
    return None


def _safe_name(name: Any) -> bool:
    return isinstance(name, str) and name not in ('', '.', '..') and '/' not in name and '\\' not in name


# --- media ------------------------------------------------------------------------

def _last_active(doc: dict[str, Any], entry: dict[str, Any], path: Path) -> datetime | None:
    """When a saved file was last used: its last view, else its download time."""

    moments = [_aware(doc.get('last_viewed_at')), _aware(entry.get('saved_at'))]
    moments = [m for m in moments if m is not None]
    if moments:
        return max(moments)
    return _mtime(path)  # legacy entry with no timestamps


def _clean_registered(
    media_root: Path,
    expire_before: datetime,
    report: Report,
) -> dict[str, set[str]]:
    """Expire saved entries and prune ones whose file is gone.

    Returns, per video id, the files the unknown-file scan must leave alone: the
    ones still registered, plus (in a dry run) the ones already counted as expired.
    """

    skip: dict[str, set[str]] = {}
    for doc in media_store.iter_saved():
        video_id = doc['_id']
        keep = doc.get('keep') is True
        video_dir = media_root / video_id if _safe_name(video_id) else None
        expired_any = kept_any = False

        for quality, entry in list((doc.get('saved') or {}).items()):
            entry = entry if isinstance(entry, dict) else {}
            file_name = entry.get('file')
            path = video_dir / file_name if video_dir and _safe_name(file_name) else None

            if path is None or not path.is_file():
                report.media_missing += 1
                if not report.dry_run:
                    media_store.unset_saved(video_id, quality, entry.get('saved_at'))
                continue

            skip.setdefault(video_id, set()).add(file_name)
            last = _last_active(doc, entry, path)
            if not keep and last is not None and last < expire_before:
                # DB first: a request never gets redirected to a file already deleted
                if report.dry_run or media_store.unset_saved(video_id, quality, entry.get('saved_at')):
                    if _delete(path, report):
                        report.media_expired += 1
                        expired_any = True
                    continue
            kept_any = True

        if expired_any and not kept_any and video_dir is not None:
            _rmdir_if_empty(video_dir, report)
    return skip


def _clean_unknown_media(media_root: Path, skip: dict[str, set[str]], grace_before: datetime, report: Report) -> None:
    for entry in media_root.iterdir():
        if not entry.is_dir() or entry.is_symlink():
            if _older_than(entry, grace_before) and _delete(entry, report):
                report.media_unknown += 1
            continue

        known = skip.get(entry.name, set())
        deleted_any = False
        for child in entry.iterdir():
            if child.name in known and child.is_file():
                continue
            if _older_than(child, grace_before) and _delete(child, report):
                report.media_unknown += 1
                deleted_any = True

        # an empty folder may be a download that is just starting: wait out the grace
        if deleted_any or _older_than(entry, grace_before):
            _rmdir_if_empty(entry, report)


def clean_media(report: Report, now: datetime) -> None:
    if config.media_retention_days <= 0:
        return
    media_root = Path(config.cache_dir) / 'media'
    expire_before = now - timedelta(days=config.media_retention_days)
    grace_before = now - timedelta(hours=config.cleanup_grace_hours)
    # Raises if Mongo is unreachable: then nothing on disk counts as unknown.
    skip = _clean_registered(media_root, expire_before, report)
    if media_root.is_dir():
        _clean_unknown_media(media_root, skip, grace_before, report)


# --- proxy ------------------------------------------------------------------------

def clean_proxy(report: Report, now: datetime) -> None:
    if config.proxy_retention_days <= 0:
        return
    proxy_root = Path(config.cache_dir) / 'proxy_data'
    if not proxy_root.is_dir():
        return
    expire_before = now - timedelta(days=config.proxy_retention_days)
    grace_before = now - timedelta(hours=config.cleanup_grace_hours)

    for entry in proxy_root.iterdir():
        body = entry / 'body'
        if entry.is_dir() and not entry.is_symlink() and _MD5.match(entry.name) and body.is_file():
            if _older_than(body, expire_before) and _delete(entry, report):
                report.proxy_expired += 1
        elif _older_than(entry, grace_before) and _delete(entry, report):
            report.proxy_unknown += 1


# --- entry points -----------------------------------------------------------------

def run_cleanup(dry_run: bool = False, now: datetime | None = None) -> Report:
    """Run one cleanup cycle over both caches and log a summary."""

    now = now or store_base.now()
    report = Report(dry_run=dry_run)
    started = time.monotonic()
    for name, step in (('media', clean_media), ('proxy', clean_proxy)):
        try:
            step(report, now)
        except Exception:
            logger.exception('cleanup: %s cleanup failed', name)
            report.errors += 1
    report.seconds = round(time.monotonic() - started, 3)
    logger.info(
        'Cache cleanup%s: media %d expired, %d missing, %d unknown; proxy %d expired, %d unknown; '
        '%d bytes freed, %d errors in %.1fs',
        ' (dry run)' if dry_run else '',
        report.media_expired, report.media_missing, report.media_unknown,
        report.proxy_expired, report.proxy_unknown,
        report.bytes_freed, report.errors, report.seconds,
    )
    return report


def run_if_due() -> Report | None:
    """Run a cycle if this worker wins the lease for it."""

    interval = timedelta(hours=config.cleanup_interval_hours)
    if interval <= timedelta(0):  # turned off
        return None
    if not maintenance_store.try_claim(JOB, interval):
        return None
    report = run_cleanup()
    maintenance_store.save_report(JOB, report.as_dict())
    return report


def last_run() -> dict[str, Any] | None:
    """``{last_run_at, last_report}`` of the most recent cycle, for the dashboard."""

    doc = maintenance_store.get(JOB)
    if not doc or 'last_run_at' not in doc:
        return None
    return {'at': doc['last_run_at'], 'report': doc.get('last_report') or {}}


_scheduler_lock = threading.Lock()
_scheduler: threading.Thread | None = None


def _scheduler_loop() -> None:
    time.sleep(random.uniform(*_STARTUP_DELAY))
    while True:
        try:
            run_if_due()
        except Exception:
            logger.exception('cleanup: scheduled run failed')
        interval = timedelta(hours=config.cleanup_interval_hours)
        time.sleep((min(interval, _POLL) if interval > timedelta(0) else _POLL).total_seconds())


def start_scheduler() -> None:
    """Start this process's cleanup thread (once). It waits while the interval is 0, as an
    admin can change that at any time."""

    global _scheduler
    with _scheduler_lock:
        if _scheduler is None:
            _scheduler = threading.Thread(target=_scheduler_loop, name='cache-cleanup', daemon=True)
            _scheduler.start()


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description='Delete expired and unknown files from the Backtube cache.')
    parser.add_argument('--dry-run', action='store_true', help='report what would be deleted, change nothing')
    args = parser.parse_args(argv)
    report = run_cleanup(dry_run=args.dry_run)
    if not args.dry_run:
        maintenance_store.save_report(JOB, report.as_dict())
    for key, value in report.as_dict().items():
        print(f'{key}: {value}')
    return 1 if report.errors else 0


if __name__ == '__main__':
    raise SystemExit(main())
