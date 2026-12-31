"""Retention cleanup of the media and proxy caches (helpers/cleanup.py).

No database: the media store is replaced by a small in-memory fake and the
cache dir is a tmp dir. File ages are set with ``os.utime``.
"""

import copy
import dataclasses
import os
from datetime import datetime, timedelta, timezone
from unittest import mock

import pytest

from config import config
from helpers import cleanup
from helpers.store import maintenance as maintenance_store

NOW = datetime(2026, 12, 21, 15, 0, tzinfo=timezone.utc)
MD5 = 'd41d8cd98f00b204e9800998ecf8427e'


def _ts(days_ago: float) -> int:
    return int((NOW - timedelta(days=days_ago)).timestamp())


def _age(path, days_ago: float):
    os.utime(path, (_ts(days_ago), _ts(days_ago)))


class FakeMedia:
    """In-memory stand-in for helpers.store.media (iter_saved / unset_saved)."""

    def __init__(self, docs):
        self.docs = {doc['_id']: doc for doc in docs}
        self.unset_calls = []

    def iter_saved(self):
        return [copy.deepcopy(doc) for doc in self.docs.values() if doc.get('saved')]

    def unset_saved(self, video_id, quality, saved_at):
        self.unset_calls.append((video_id, quality))
        entry = self.docs[video_id]['saved'].get(quality)
        if entry is None or entry.get('saved_at') != saved_at:
            return False
        del self.docs[video_id]['saved'][quality]
        return True


@pytest.fixture
def cache(tmp_path, monkeypatch):
    patched = dataclasses.replace(
        config,
        cache_dir=str(tmp_path),
        media_retention_days=30,
        proxy_retention_days=30,
        cleanup_grace_hours=6,
    )
    monkeypatch.setattr(cleanup, 'config', patched)
    return tmp_path


def _media(cache, video_id, name, days_ago=0.0, size=100):
    path = cache / 'media' / video_id / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(b'x' * size)
    _age(path, days_ago)
    return path


def _entry(name, days_ago):
    return {'file': name, 'type': 'video/mp4', 'saved_at': _ts(days_ago)}


def _run(fake, dry_run=False):
    with mock.patch.object(cleanup, 'media_store', fake):
        return cleanup.run_cleanup(dry_run=dry_run, now=NOW)


# --- media retention ----------------------------------------------------------------

def test_expired_media_is_deleted_and_saved_entry_unset(cache):
    old = _media(cache, 'old', 'video_medium.mp4', days_ago=40, size=500)
    fake = FakeMedia([{'_id': 'old', 'saved': {'medium': _entry('video_medium.mp4', 40)}, 'views': 3}])
    report = _run(fake)
    assert not old.exists()
    assert not (cache / 'media' / 'old').exists()
    assert fake.docs['old']['saved'] == {}
    assert fake.docs['old']['views'] == 3  # the doc itself stays
    assert report.media_expired == 1 and report.bytes_freed == 500 and report.errors == 0


def test_fresh_media_is_kept(cache):
    path = _media(cache, 'new', 'video_medium.mp4', days_ago=10)
    fake = FakeMedia([{'_id': 'new', 'saved': {'medium': _entry('video_medium.mp4', 10)}}])
    report = _run(fake)
    assert path.exists() and report.media_expired == 0 and fake.unset_calls == []


def test_recent_view_extends_retention(cache):
    path = _media(cache, 'watched', 'video_medium.mp4', days_ago=90)
    fake = FakeMedia([{
        '_id': 'watched',
        'saved': {'medium': _entry('video_medium.mp4', 90)},
        'last_viewed_at': (NOW - timedelta(days=2)).replace(tzinfo=None),  # pymongo returns naive UTC
    }])
    _run(fake)
    assert path.exists()


def test_keep_flag_exempts_from_retention(cache):
    path = _media(cache, 'kept', 'video_medium.mp4', days_ago=400)
    fake = FakeMedia([{'_id': 'kept', 'keep': True, 'saved': {'medium': _entry('video_medium.mp4', 400)}}])
    report = _run(fake)
    assert path.exists() and report.media_expired == 0


def test_only_expired_qualities_go(cache):
    old = _media(cache, 'mix', 'video_small.mp4', days_ago=40)
    new = _media(cache, 'mix', 'video_hd720.mp4', days_ago=1)
    fake = FakeMedia([{'_id': 'mix', 'saved': {
        'small': _entry('video_small.mp4', 40),
        'hd720': _entry('video_hd720.mp4', 1),
    }}])
    _run(fake)
    assert not old.exists() and new.exists()
    assert list(fake.docs['mix']['saved']) == ['hd720']


def test_entry_with_missing_file_is_unset_even_when_kept(cache):
    fake = FakeMedia([{'_id': 'gone', 'keep': True, 'saved': {'medium': _entry('video_medium.mp4', 1)}}])
    report = _run(fake)
    assert fake.docs['gone']['saved'] == {} and report.media_missing == 1


def test_redownload_during_cleanup_is_not_deleted(cache):
    path = _media(cache, 'race', 'video_medium.mp4', days_ago=40)
    fake = FakeMedia([{'_id': 'race', 'saved': {'medium': _entry('video_medium.mp4', 40)}}])
    stale = fake.iter_saved()
    fake.docs['race']['saved']['medium'] = _entry('video_medium.mp4', 0)  # re-saved meanwhile
    fake.iter_saved = lambda: stale
    _run(fake)
    assert path.exists() and 'medium' in fake.docs['race']['saved']


# --- unknown media files --------------------------------------------------------------

def test_unknown_media_older_than_grace_is_deleted(cache):
    orphan = _media(cache, 'nodoc', 'video_medium.mp4', days_ago=1)
    leftover = _media(cache, 'known', 'video_hd720.f136.mp4.part', days_ago=1)
    registered = _media(cache, 'known', 'video_medium.mp4', days_ago=1)
    loose = _media(cache, '.', 'stray.tmp', days_ago=1)
    fake = FakeMedia([{'_id': 'known', 'saved': {'medium': _entry('video_medium.mp4', 1)}}])
    report = _run(fake)
    assert not orphan.exists() and not (cache / 'media' / 'nodoc').exists()
    assert not leftover.exists() and not loose.exists()
    assert registered.exists()
    assert report.media_unknown == 3


def test_unknown_media_within_grace_is_kept(cache):
    in_progress = _media(cache, 'downloading', 'video_medium.f134.mp4.part', days_ago=0.1)
    kept_leftover = _media(cache, 'kept', 'audio_high.temp.m4a', days_ago=0.1)
    fake = FakeMedia([{'_id': 'kept', 'keep': True, 'saved': {}}])
    report = _run(fake)
    assert in_progress.exists() and kept_leftover.exists() and report.media_unknown == 0


def test_database_failure_deletes_nothing(cache):
    orphan = _media(cache, 'nodoc', 'video_medium.mp4', days_ago=100)
    fake = mock.Mock()
    fake.iter_saved.side_effect = RuntimeError('mongo down')
    report = _run(fake)
    assert orphan.exists() and report.errors == 1


# --- proxy ------------------------------------------------------------------------------

def _proxy(cache, name, days_ago, body=True):
    folder = cache / 'proxy_data' / name
    folder.mkdir(parents=True)
    if body:
        (folder / 'body').write_bytes(b'img')
        (folder / 'headers.json').write_text('{}')
        _age(folder / 'body', days_ago)
    _age(folder, days_ago)
    return folder


def test_proxy_retention_and_unknown(cache):
    expired = _proxy(cache, MD5, 40)
    fresh = _proxy(cache, 'a' * 32, 5)
    no_body = _proxy(cache, 'b' * 32, 1, body=False)
    writing = _proxy(cache, 'c' * 32, 0.01, body=False)
    odd = _proxy(cache, 'not-a-hash', 1)
    report = _run(FakeMedia([]))
    assert not expired.exists() and fresh.exists()
    assert not no_body.exists() and writing.exists() and not odd.exists()
    assert report.proxy_expired == 1 and report.proxy_unknown == 2


# --- switches -----------------------------------------------------------------------------

def test_dry_run_changes_nothing(cache):
    old = _media(cache, 'old', 'video_medium.mp4', days_ago=40, size=500)
    orphan = _media(cache, 'nodoc', 'x.mp4', days_ago=40, size=7)
    proxy = _proxy(cache, MD5, 40)
    fake = FakeMedia([{'_id': 'old', 'saved': {'medium': _entry('video_medium.mp4', 40)}}])
    report = _run(fake, dry_run=True)
    assert old.exists() and orphan.exists() and proxy.exists()
    assert fake.unset_calls == [] and 'medium' in fake.docs['old']['saved']
    assert report.media_expired == 1 and report.media_unknown == 1 and report.proxy_expired == 1
    assert report.bytes_freed == 500 + 7 + 5


def test_zero_retention_disables_cleanup(cache, monkeypatch):
    monkeypatch.setattr(cleanup, 'config', dataclasses.replace(
        cleanup.config, media_retention_days=0, proxy_retention_days=0,
    ))
    old = _media(cache, 'old', 'video_medium.mp4', days_ago=400)
    proxy = _proxy(cache, MD5, 400)
    fake = FakeMedia([{'_id': 'old', 'saved': {'medium': _entry('video_medium.mp4', 400)}}])
    _run(fake)
    assert old.exists() and proxy.exists()


# --- scheduling -----------------------------------------------------------------------------

def test_run_if_due_only_runs_when_lease_is_won(cache):
    with mock.patch.object(maintenance_store, 'try_claim', return_value=False), \
         mock.patch.object(cleanup, 'run_cleanup') as run:
        assert cleanup.run_if_due() is None
    run.assert_not_called()

    with mock.patch.object(maintenance_store, 'try_claim', return_value=True), \
         mock.patch.object(maintenance_store, 'save_report') as save, \
         mock.patch.object(cleanup, 'media_store', FakeMedia([])):
        report = cleanup.run_if_due()
    save.assert_called_once_with(cleanup.JOB, report.as_dict())


def test_try_claim_is_conditional_on_next_run_at():
    from pymongo.errors import DuplicateKeyError

    collection = mock.Mock()
    collection.find_one_and_update.return_value = None
    collection.insert_one.side_effect = DuplicateKeyError('dup')
    with mock.patch.object(maintenance_store, 'get_collection', return_value=collection):
        assert not maintenance_store.try_claim('job', timedelta(hours=6), now=NOW)
        query, update = collection.find_one_and_update.call_args.args
        assert query == {'_id': 'job', '$or': [
            {'next_run_at': {'$lte': NOW}},
            {'started_at': {'$lte': NOW - timedelta(hours=6)}},
        ]}
        assert update['$set']['next_run_at'] == NOW + timedelta(hours=6)

        collection.insert_one.side_effect = None
        assert maintenance_store.try_claim('job', timedelta(hours=6), now=NOW)  # first ever run
