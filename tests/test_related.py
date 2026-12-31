"""The suggestions next to a video (helpers/innertube/related.py)."""

from unittest import mock

import pytest

from helpers.innertube import related, watch
from helpers.store.video import VideoRecord

SEARCH = related._search  # which the tests replace

SONG = {
    'title': 'Pirapus - Avenues [Drum & Bass]', 'channel_name': 'Monstercat Uncaged', 'channel_id': 'UCmonstercat',
    'category_name': 'Music', 'duration': '3:58', 'published_date': 'Jan 2, 2020',
}
SKETCH = {
    'title': 'VCR Hack!', 'channel_name': 'Dane Boe', 'channel_id': 'UCdane',
    'category_name': 'Howto & Style', 'duration': '2:00', 'published_date': 'Feb 25, 2009', 'tags': ['diy'],
}


def _item(video_id, title='Something', channel='Someone', length='3:00', published='2y ago', **extra):
    return {'type': 'video', 'id': video_id, 'title': title, 'channel_name': channel,
            'length_text': length, 'published_text': published, **extra}


def _track(video_id, video_type='OMV', **extra):
    return {'id': video_id, 'title': f'Track {video_id}', 'artists': [{'id': 'UCartist', 'name': 'Artist'}],
            'duration_text': '3:00', 'play_count_text': '1K views', 'play_count': 1000,
            'video_type': video_type, **extra}


def _ids(items):
    return [item['id'] for item in items]


@pytest.fixture(autouse=True)
def sources():
    with mock.patch.object(related.music, 'get_song_radio', return_value=([], False)) as radio, \
         mock.patch.object(related, '_search', return_value=[]) as search, \
         mock.patch.object(related, 'video_store') as store:
        store.get_many.return_value = {}
        yield mock.Mock(radio=radio, search=search, store=store)


def test_leaves_out_trending_videos():
    others = [_item(f'v{n}') for n in range(20)]
    kept, doubtful = related.clean(SKETCH, [
        _item('trending', 'Revelion 2027', published='1d ago'),
        _item('tag', 'DIY Sky Power', published='2d ago'),
        _item('topic', 'My new VCR', published='1d ago'),
        _item('channel', 'Hello', 'Dane Boe', published='1d ago'),
        _item('old', 'Unrelated', published='3y ago'),
        _item('undated', 'Unrelated', published=''),
        {'type': 'playlist', 'id': 'PL1', 'title': 'Unrelated'},
        *others,
    ])
    assert _ids(kept) == ['topic', 'channel', 'old', 'undated', 'PL1', *_ids(others)]
    assert doubtful == []


def test_doubts_the_rest_of_a_list_of_trending_videos():
    kept, doubtful = related.clean(SKETCH, [
        _item('trending', 'Revelion 2027', published='1d ago'),
        _item('old', 'Unrelated', published='3y ago'),
        _item('topic', 'My new VCR', published='3y ago'),
    ])
    assert (_ids(kept), _ids(doubtful)) == (['topic'], ['old'])


def test_doubtful_ones_only_fill_the_first_page(sources):
    items = [_item(f't{n}', 'Revelion', published='1d ago') for n in range(10)] + [_item('old')]
    sources.search.return_value = [_item('found', 'VCR repair')]
    assert _ids(related.first_suggestions('abc', SKETCH, items)) == ['found', 'old']
    sources.search.return_value = [_item(f'f{n}', f'VCR {n}') for n in range(25)]
    assert 'old' not in _ids(related.first_suggestions('abc', SKETCH, items))


def test_keeps_recent_videos_next_to_recent_ones():
    items = [_item('news', 'Something else happened', published='1h ago')]
    assert related.clean({**SKETCH, 'published_date': '2 hours ago'}, items)[0] == items
    assert related.clean({**SONG, 'published_date': '2 hours ago'}, items)[0] == []


def test_leaves_out_compilations_next_to_songs():
    items = [
        _item('mix', 'Best Drum & Bass Mix', length='1:02:20'),
        _item('live', 'Drum & Bass Radio', length='LIVE'),
        _item('label', 'Best of 2023', 'Monstercat Uncaged and 2 more', length='1:30:53'),
        _item('artist', 'Live set', 'A Festival and Pirapus', length='58:01'),
        _item('song', 'Another song'),
    ]
    assert _ids(related.clean(SONG, items)[0]) == ['label', 'artist', 'song']
    assert related.clean({**SONG, 'duration': '1:00:00'}, items)[0] == items
    assert related.clean(SKETCH, items)[0] == items


def test_full_page_needs_nothing_else(sources):
    items = [_item(f'v{n}') for n in range(related.PAGE_SIZE)]
    assert related.first_suggestions('abc', SONG, items) == items
    sources.radio.assert_not_called()
    sources.search.assert_not_called()


def test_song_gets_its_radio(sources):
    tracks = [_track(f'r{n}') for n in range(30)]
    tracks[0] |= {'title': 'Someone - Upload', 'video_type': 'UGC'}
    sources.radio.return_value = ([_track('abc'), _track('kept'), *tracks], True)
    sources.store.get_many.return_value = {'r1': VideoRecord(video_id='r1', title='Known')}

    result = related.first_suggestions('abc', SONG, [_item('kept')])

    assert _ids(result) == ['kept', *(f'r{n}' for n in range(30))]
    assert result[1]['title'] == 'Someone - Upload'
    assert result[2]['title'] == 'Artist - Track r1'
    assert (result[2]['view_count'], result[2]['channel_id']) == (1000, 'UCartist')
    sources.search.assert_not_called()
    stored = _ids(sources.store.merge_many.call_args.args[0])
    assert 'r1' not in stored and 'r2' in stored


def test_song_without_a_radio_is_searched_for(sources):
    sources.radio.return_value = ([_track(f'chart{n}', 'ATV') for n in range(16)], False)
    sources.search.return_value = [_item('found')]
    assert _ids(related.first_suggestions('abc', SONG, [])) == ['found']


def test_other_videos_are_searched_for(sources):
    sources.search.side_effect = [
        [_item('abc', 'VCR Hack!'), _item('copy', 'VCR hack'), _item('one', 'One'), _item('kept')],
        [_item('one', 'One'), _item('two', 'Two')],
    ]
    assert _ids(related.first_suggestions('abc', SKETCH, [_item('kept')])) == ['kept', 'one', 'two']
    assert [call.args[0] for call in sources.search.call_args_list] == ['Dane Boe VCR Hack!', 'VCR Hack!']
    sources.radio.assert_not_called()


def test_failing_sources_leave_the_rest(sources):
    sources.radio.side_effect = RuntimeError
    sources.search.return_value = [_item('found')]
    assert _ids(related.first_suggestions('abc', SONG, [_item('kept')])) == ['kept', 'found']


@pytest.mark.parametrize('trending, token', [(3, 'more'), (19, None)])
def test_list_ends_when_only_trending_videos_follow(trending, token):
    page = [_item(f't{n}', 'Revelion', published='1d ago') for n in range(trending)]
    page += [_item(f'v{n}', f'VCR {n}') for n in range(20 - trending)] + [_item('seen', 'VCR')]
    record = VideoRecord(video_id='abc', **SKETCH)
    with mock.patch.object(watch, 'get_watch_related_innertube', return_value={'related': page, 'related_token': 'more'}), \
         mock.patch.object(watch.video_store, 'get', return_value=record), \
         mock.patch.object(watch.video_store, 'merge_many'), \
         mock.patch.object(watch.feed_store, 'get_entries', return_value=[{'id': 'seen'}]):
        batch = watch._related_fetch_batch('abc')('token')
    assert batch.continuation_token == token
    assert _ids(batch.entries) == [f'v{n}' for n in range(20 - trending)]


def test_category_is_read_from_the_player():
    player = {'microformat': {'playerMicroformatRenderer': {'category': 'Music'}}}
    video = watch.parse_watch_page_video('abc', {}, player)
    assert video['category_name'] == 'Music'
    assert related.is_music(video)


def test_search_results_get_a_view_count():
    entries = [{'type': 'video', 'id': 'one', 'viewcount_text': '4,588 views', 'published_text': '17 years ago'}]
    with mock.patch.object(related.feed_store, 'get_page', return_value=mock.Mock(entries=[])), \
         mock.patch.object(related.feed_resolve, 'resolve_feeditems', return_value=entries), \
         mock.patch.object(related, 'video_store') as store:
        SEARCH('query')
    [details] = store.merge_many.call_args.args[0]
    assert (details['id'], details['view_count']) == ('one', 4588) and details['published_at']
