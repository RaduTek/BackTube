/*
 * The navigator of channel pages from before the 2012 redesign: tabs, player and grid
 * views, playlists, sorting, search and paging without leaving the page. The server
 * renders everything (pages/channel_navigator.py); this fetches it and shows it.
 *
 * Handlers return false once they have done a link's job. Otherwise the browser follows
 * the link, which leads to the same thing. What is shown is also in the address, as
 * "#p/u/3/VIDEO", so that Back works. Written for the browsers of the time: no
 * syntax or DOM methods newer than IE 8.
 */
var playnav = (function () {
    var BODY_HEIGHT = 595;

    var ajaxUrl;
    var state;            // what is shown: view, tab, list, sort, query, page
    var holders = {};     // state key -> loaded list, kept for coming back to it
    var requested = {};   // state key -> true while the list is loading
    var videoId = '';
    var playerLoaded = false;
    var playerRequests = 0;
    var commentsVideoId = '';

    var start;            // state and video without anything in the address
    var currentHash = ''; // the address that is shown
    var videoAt = {};     // address -> video that was there, for those that don't name one

    function byId(id) {
        return document.getElementById(id);
    }

    function hasClass(element, name) {
        return (' ' + element.className + ' ').indexOf(' ' + name + ' ') !== -1;
    }

    function toggleClass(element, name, on) {
        if (!element || hasClass(element, name) === on) {
            return;
        }
        element.className = on
            ? element.className + ' ' + name
            : (' ' + element.className + ' ').replace(' ' + name + ' ', ' ').replace(/^\s+|\s+$/g, '');
    }

    function divs(parent, className) {
        var found = [];
        var all = parent.getElementsByTagName('div');
        for (var i = 0; i < all.length; i++) {
            if (hasClass(all[i], className)) {
                found.push(all[i]);
            }
        }
        return found;
    }

    /* Clicks that open a new tab or window are the browser's. */
    function opensElsewhere(event) {
        return !!event && (event.ctrlKey || event.metaKey || event.shiftKey || event.button === 1);
    }

    function request(method, params, onSuccess, onError) {
        var url = ajaxUrl + '&box_method=' + method;
        for (var name in params) {
            url += '&' + name + '=' + encodeURIComponent(params[name]);
        }
        var xhr = new XMLHttpRequest();
        xhr.onreadystatechange = function () {
            if (xhr.readyState !== 4) {
                return;
            }
            if (xhr.status === 200) {
                onSuccess(xhr.responseText);
            } else {
                onError();
            }
        };
        xhr.open('GET', url, true);
        xhr.send(null);
    }

    // --- Lists ------------------------------------------------------------------

    function listParams(page) {
        return {
            view: state.view, tab: state.tab, list: state.list,
            sort: state.sort, query: state.query, page: page
        };
    }

    function stateKey() {
        return [state.view, state.tab, state.list, state.sort, state.query, state.page].join('|');
    }

    /* Lets the list scroll in the space its header leaves. */
    function resizeList(holder) {
        var body = divs(holder, 'scrollbox-body')[0];
        var header = divs(holder, 'scrollbox-header')[0];
        body.style.height = (BODY_HEIGHT - (header ? header.offsetHeight : 0)) + 'px';
    }

    function markCurrentVideo() {
        var items = divs(byId('playnav-body'), 'playnav-video');
        for (var i = 0; i < items.length; i++) {
            toggleClass(items[i], 'playnav-item-selected', items[i].getAttribute('data-video-id') === videoId);
        }
    }

    function showHeader() {
        var tabs = ['all', 'uploads', 'playlists'];
        var current = state.tab === 'user' ? 'playlists' : state.tab;
        for (var i = 0; i < tabs.length; i++) {
            toggleClass(byId('playnav-navbar-tab-' + tabs[i]), 'navbar-tab-selected', tabs[i] === current);
        }
        toggleClass(byId('playview-icon'), 'view-button-selected', state.view === 'play');
        toggleClass(byId('gridview-icon'), 'view-button-selected', state.view === 'grid');
    }

    function showList(fallbackUrl) {
        var key = stateKey();
        for (var other in holders) {
            holders[other].style.display = other === key ? 'block' : 'none';
        }
        var isLoaded = !!holders[key];
        byId('playnav-' + state.view + '-loading').style.display = isLoaded ? 'none' : 'block';
        showHeader();
        if (isLoaded) {
            resizeList(holders[key]);
            markCurrentVideo();
        } else if (!requested[key]) {
            loadList(key, fallbackUrl);
        }
    }

    function loadList(key, fallbackUrl) {
        var content = byId('playnav-' + state.view + '-content');
        requested[key] = true;
        request('load_playlist', listParams(state.page), function (html) {
            var holder = document.createElement('div');
            holder.className = 'playnav-playlist-holder';
            holder.style.display = 'none';
            holder.innerHTML = html;
            content.appendChild(holder);
            holders[key] = holder;
            delete requested[key];
            // Another list may have been chosen in the meantime
            if (stateKey() === key) {
                showList();
            }
        }, function () {
            delete requested[key];
            if (stateKey() === key) {
                byId('playnav-' + state.view + '-loading').style.display = 'none';
                if (fallbackUrl) {
                    window.location.href = fallbackUrl;
                }
            }
        });
    }

    function openList(link, event) {
        // Pages without a navigator, like the feed, have its tabs as plain links
        if (!state || opensElsewhere(event)) {
            return true;
        }
        var tab = link.getAttribute('data-tab');
        navigate({
            tab: tab,
            list: link.getAttribute('data-list') || '',
            sort: link.getAttribute('data-sort') || defaultSort(tab),
            query: link.getAttribute('data-query') || ''
        }, link.href);
        return false;
    }

    function defaultSort(tab) {
        return { uploads: 'dd', playlists: 'pn' }[tab] || '';
    }

    function search(form) {
        navigate({
            tab: 'uploads',
            list: '',
            sort: defaultSort('uploads'),
            query: form.query.value.replace(/^\s+|\s+$/g, '')
        });
        return false;
    }

    function loadMore(link, event) {
        if (!state || opensElsewhere(event)) {
            return true;
        }
        var label = link.getElementsByTagName('span')[0];
        if (hasClass(link, 'playnav-loading-more')) {
            return false;
        }
        toggleClass(link, 'playnav-loading-more', true);
        label.innerHTML = 'Loading...';
        request('load_playlist_page', listParams(link.getAttribute('data-page')), function (html) {
            var more = link.parentNode;
            var page = document.createElement('div');
            page.className = 'scrollbox-page';
            page.innerHTML = html;
            more.parentNode.parentNode.appendChild(page);
            more.parentNode.removeChild(more);
            markCurrentVideo();
        }, function () {
            toggleClass(link, 'playnav-loading-more', false);
            label.innerHTML = 'Load more';
        });
        return false;
    }

    function showView() {
        var view = state.view;
        toggleClass(byId('playnav-playview'), 'playnav-show', view === 'play');
        toggleClass(byId('playnav-playview'), 'playnav-hide', view !== 'play');
        toggleClass(byId('playnav-gridview'), 'playnav-show', view === 'grid');
        toggleClass(byId('playnav-gridview'), 'playnav-hide', view !== 'grid');
        // Hiding a plugin would restart it, so the player only moves out of sight
        toggleClass(byId('playnav-player'), 'playnav-player-away', view !== 'play');
        if (view !== 'play') {
            pausePlayer();
        }
    }

    function selectView(link, event) {
        if (!state || opensElsewhere(event)) {
            return true;
        }
        navigate({ view: link.getAttribute('data-view') }, link.href);
        return false;
    }

    // --- Moving around ------------------------------------------------------------

    /* Shows a state and a video. Only loads what isn't there yet. */
    function show(target, id, autoplay, fallbackUrl) {
        var isNewView = target.view !== state.view;
        state = target;
        if (isNewView) {
            showView();
        }
        if (id !== videoId) {
            videoId = id;
            playerLoaded = false;
            commentsVideoId = '';
            clearPlayer();
            loadInfo('/watch?v=' + id);
        }
        showList(fallbackUrl);
        if (state.view === 'play') {
            if (videoId && !playerLoaded) {
                loadPlayer(autoplay);
            }
            fitDescription();
        }
    }

    /* Goes to the current state with some changes, and to a video of its list if given. */
    function navigate(changes, fallbackUrl, id, index) {
        var target = {
            view: state.view, tab: state.tab, list: state.list,
            sort: state.sort, query: state.query, page: state.page
        };
        for (var name in changes) {
            target[name] = changes[name];
        }
        if (changes.tab) {
            target.page = 1;
        }
        var oldKey = stateKey();
        videoAt[currentHash] = videoId;
        show(target, id || videoId, !!id, fallbackUrl);
        // Pages only have an address in the query, which stays as it is
        if (id || stateKey() !== oldKey) {
            window.location.hash = buildHash(id, index);
            currentHash = getHash();
        }
    }

    // --- Addresses ------------------------------------------------------------------

    /*
     * The original script's: view/tab, view/c/playlist, and either with /index/video.
     * Videos on the All tab have the list they are from: p/a/u/index/video. Sort and
     * search weren't in there. They follow an "&", which the original ignored.
     */
    var VIEWS = { p: 'play', g: 'grid' };
    var TABS = { a: 'all', u: 'uploads', p: 'playlists', c: 'user' };

    /* Not location.hash, which old versions of Firefox decode. */
    function getHash() {
        var url = window.location.href;
        var start = url.indexOf('#');
        return start === -1 ? '' : url.substr(start + 1);
    }

    function letter(names, value) {
        for (var key in names) {
            if (names[key] === value) {
                return key;
            }
        }
    }

    function buildHash(id, index) {
        var parts = [letter(VIEWS, state.view), letter(TABS, state.tab)];
        if (state.list) {
            parts.push(encodeURIComponent(state.list));
        }
        if (id) {
            if (state.tab === 'all') {
                parts.push('u');
            }
            parts.push(index, id);
        }
        var hash = parts.join('/');
        if (state.sort !== defaultSort(state.tab)) {
            hash += '&sort=' + encodeURIComponent(state.sort);
        }
        if (state.query) {
            hash += '&query=' + encodeURIComponent(state.query);
        }
        return hash;
    }

    /* The state and video of an address, or null if it isn't one of the navigator's. */
    function parseHash(hash) {
        var params = {};
        var sections = hash.split('&');
        var parts = sections[0].split('/');
        try {
            for (var i = 0; i < parts.length; i++) {
                parts[i] = decodeURIComponent(parts[i]);
            }
            for (i = 1; i < sections.length; i++) {
                var separator = sections[i].indexOf('=');
                params[sections[i].substr(0, separator)] = decodeURIComponent(sections[i].substr(separator + 1));
            }
        } catch (e) {
            return null;
        }

        // Links to a video alone: v/video
        var isVideoLink = parts[0] === 'v';
        var view = 'play';
        if (/^[pg]$/.test(parts[0]) && parts.length > 1) {
            view = VIEWS[parts.shift()];
        }
        var tab = !isVideoLink && /^[aupc]$/.test(parts[0]) ? TABS[parts[0]] : '';
        var id = parts.length > 2 || isVideoLink ? parts[parts.length - 1] : '';
        if (!/^[\w\-]{11}$/.test(id)) {
            id = '';
        }
        var list = tab === 'user' ? parts[1] || '' : '';
        if (tab === 'user' && !list) {
            tab = 'playlists';
        }
        if (!tab) {
            // Tabs that are gone, like favorites, may still name a video
            if (!id) {
                return null;
            }
            tab = 'all';
        }
        return {
            state: {
                view: view, tab: tab, list: list, page: 1,
                sort: params.sort || defaultSort(tab),
                query: tab === 'uploads' && params.query || ''
            },
            videoId: id
        };
    }

    /* Follows the address after Back, Forward or a change by hand. */
    function followHash() {
        var hash = getHash();
        if (hash === currentHash) {
            return;
        }
        var target = hash ? parseHash(hash) : start;
        if (!target) {
            return;
        }
        videoAt[currentHash] = videoId;
        currentHash = hash;
        var named = hash && target.videoId;
        show(target.state, named || videoAt[hash] || start.videoId, !!named);
    }

    // --- Player -----------------------------------------------------------------

    function pausePlayer() {
        var holder = byId('playnav-player');
        var elements = [holder.getElementsByTagName('video')[0], byId('movie_player')];
        for (var i = 0; i < elements.length; i++) {
            try {
                (elements[i].pauseVideo || elements[i].pause).call(elements[i]);
            } catch (e) {
                // There is only one of the two, and a plugin may not be ready
            }
        }
    }

    function clearPlayer(html) {
        var holder = byId('playnav-player');
        var video = holder.getElementsByTagName('video')[0];
        if (video) {
            // Removed elements go on playing and downloading
            video.pause();
            video.removeAttribute('src');
            video.load();
        }
        holder.innerHTML = '<div id="watch-player">' + (html || '') + '</div>';
        byId('playnav-player-restricted').style.display = 'none';
    }

    function showPlayerError(message) {
        clearPlayer();
        byId('playnav-restricted-title').innerHTML = '';
        byId('playnav-restricted-title').appendChild(document.createTextNode(message));
        byId('playnav-player-restricted').style.display = 'block';
    }

    /* Same rule as _player_config.html.j2: without H.264 there is only the Flash player. */
    function playsMp4() {
        if (/android 2\.2/i.test(navigator.userAgent)) {
            return true;
        }
        var video = document.createElement('video');
        return !!(video.canPlayType && video.canPlayType('video/mp4; codecs="avc1.42001E, mp4a.40.2"'));
    }

    function writePlayer(player) {
        clearPlayer();
        playerLoaded = true;
        yt.setConfig(player.config_vars);
        yt.playerConfig = player.fallback_config && !playsMp4() ? player.fallback_config : player.player_config;
        yt.playerConfig.args.ssl = location.protocol === 'https:' ? '1' : '0';
        yt.setConfig({ PLAYER_REFERENCE: yt.player.embed('watch-player', yt.playerConfig, false) });
    }

    function loadPlayer(autoplay) {
        var id = videoId;
        var number = ++playerRequests;
        playerLoaded = true;
        clearPlayer('<div class="playnav-player-loading">' + spinner() + '</div>');
        request('get_video_metadata_ajax', { video_id: id, autoplay: autoplay ? 1 : 0 }, function (text) {
            if (number !== playerRequests) {
                return;
            }
            if (state.view !== 'play') {
                // It would play out of sight. Coming back to the player loads it again.
                clearPlayer();
                playerLoaded = false;
                return;
            }
            var data = window.JSON ? JSON.parse(text) : eval('(' + text + ')');
            if (data.player) {
                writePlayer(data.player);
            } else {
                showPlayerError(data.error || 'This video is unavailable.');
            }
        }, function () {
            if (number === playerRequests) {
                showPlayerError('This video is unavailable.');
            }
        });
    }

    function playVideo(link, event) {
        if (!state || opensElsewhere(event)) {
            return true;
        }
        var id = link.getAttribute('data-video-id');
        var index = 0;
        var items = divs(holders[stateKey()], 'playnav-video');
        while (index < items.length - 1 && items[index].getAttribute('data-video-id') !== id) {
            index++;
        }
        playerLoaded = false; // clicking the current video starts it again
        navigate({ view: 'play' }, '', id, index);
        return false;
    }

    // --- Panels under the player --------------------------------------------------

    function spinner() {
        return divs(byId('playnav-play-loading'), 'image-holder-inner')[0].innerHTML;
    }

    /* Fills a panel, unless the video changed before the answer came. */
    function loadPanel(name, url, onLoaded) {
        var id = videoId;
        var panel = byId('playnav-panel-' + name);
        panel.innerHTML = spinner();
        request('load_popup_' + name, { video_id: id }, function (html) {
            if (id === videoId) {
                panel.innerHTML = html;
                if (onLoaded) {
                    onLoaded();
                }
            }
        }, function () {
            if (id === videoId) {
                panel.innerHTML = '';
                var link = document.createElement('a');
                link.href = url;
                link.appendChild(document.createTextNode('Go to the video page'));
                panel.appendChild(link);
            }
        });
    }

    function showPanel(name) {
        var panels = ['info', 'comments', 'favorite', 'share', 'playlists', 'flag'];
        for (var i = 0; i < panels.length; i++) {
            toggleClass(byId('playnav-panel-' + panels[i]), 'hid', panels[i] !== name);
            toggleClass(byId('playnav-panel-tab-' + panels[i]), 'panel-tab-selected', panels[i] === name);
        }
        byId('playnav-video-panel-inner').scrollTop = 0;
    }

    function selectPanel(link) {
        if (!state) {
            return true;
        }
        var name = link.getAttribute('data-panel');
        if (videoId) {
            showPanel(name);
            if (name === 'comments' && commentsVideoId !== videoId) {
                commentsVideoId = videoId;
                loadPanel('comments', '/watch?v=' + videoId);
            } else if (name === 'share') {
                byId('playnav-share-link').value = 'http://youtu.be/' + videoId;
            }
        }
        return false;
    }

    function loadInfo(url) {
        showPanel('info');
        loadPanel('info', url, fitDescription);
    }

    /* Offers "(more info)" if the description is cut off. */
    function fitDescription() {
        var description = byId('playnav-curvideo-description');
        var container = byId('playnav-curvideo-description-container');
        if (description && container.offsetHeight) {
            byId('playnav-curvideo-description-more-holder').style.display =
                description.offsetHeight > container.offsetHeight ? 'block' : 'none';
        }
    }

    function toggleDescription(expand) {
        byId('playnav-curvideo-description-container').style.height = expand ? 'auto' : '';
        byId('playnav-curvideo-description-more-holder').style.display = expand ? 'none' : 'block';
        byId('playnav-curvideo-description-less').style.display = expand ? 'inline' : 'none';
        return false;
    }

    function init(options) {
        ajaxUrl = options.ajaxUrl;
        videoId = options.videoId;
        state = options.state;
        start = { state: state, videoId: videoId };
        holders[stateKey()] = byId('playnav-initial-list');
        resizeList(byId('playnav-initial-list'));
        markCurrentVideo();
        fitDescription();

        followHash();
        // The grid view loads the player on the way to the player view
        if (state.view === 'play' && videoId && !playerLoaded) {
            loadPlayer(false);
        }
        if ('onhashchange' in window) {
            window.onhashchange = followHash;
        } else {
            window.setInterval(followHash, 200);
        }
    }

    return {
        init: init,
        openList: openList,
        search: search,
        loadMore: loadMore,
        selectView: selectView,
        playVideo: playVideo,
        selectPanel: selectPanel,
        toggleDescription: toggleDescription,
        currentVideo: function () {
            return videoId;
        }
    };
})();
