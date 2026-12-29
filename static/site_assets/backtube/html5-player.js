/*
 * What the players of 2009 and 2010 do and the script of the 2012 player doesn't:
 *  - the name (2010) or colour (2009) of the quality on its button
 *  - the upright volume slider and the end screen of 2009
 * The parts are found in the player's template, so it works for whichever player there is.
 */
(function () {
    // Browsers without this can't play the HTML5 player's videos either
    if (!document.addEventListener) {
        return;
    }

    var PANEL_STEP = 95; // from one video of the end screen to the next
    var PANEL_HEIGHT = 84;
    var SCROLL_PERIOD = 3000;
    var SCROLL_DURATION = 1000;
    var QUALITY_LABELS = {
        highres: 'Original', hd1080: '1080p', hd720: '720p', large: '480p', medium: '360p', small: '240p', light: '144p'
    };

    function hasClass(element, name) {
        return (' ' + element.className + ' ').indexOf(' ' + name + ' ') >= 0;
    }

    function toggleClass(element, name, on) {
        if (hasClass(element, name) !== on) {
            element.className = on ? element.className + ' ' + name
                : (' ' + element.className + ' ').replace(' ' + name + ' ', ' ').replace(/^\s+|\s+$/g, '');
        }
    }

    /* `element` or the nearest element around it with a class. */
    function closest(element, name) {
        while (element && element.nodeType === 1) {
            if (typeof element.className === 'string' && hasClass(element, name)) {
                return element;
            }
            element = element.parentNode;
        }
        return null;
    }

    function find(parent, name) {
        return parent.getElementsByClassName(name)[0] || null;
    }

    // Media events don't bubble, but they can be caught on their way down.
    function onMedia(names, handler) {
        for (var i = 0; i < names.length; i++) {
            document.addEventListener(names[i], function (event) {
                var player = closest(event.target, 'html5-video-player');
                if (player) {
                    handler(player, event.target);
                }
            }, true);
        }
    }

    // --- Quality ----------------------------------------------------------------

    onMedia(['loadstart', 'loadedmetadata', 'playing'], function (player) {
        var button = find(player, 'html5-quality-button');
        var quality = player.getPlaybackQuality && player.getPlaybackQuality();
        if (button && quality) {
            button.setAttribute('data-quality-label', QUALITY_LABELS[quality] || '');
            toggleClass(player, 'quality-hd', /^(hd|highres)/.test(quality));
        }
    });

    // --- Volume -------------------------------------------------------------------

    function volumeRange(slider) {
        var track = find(slider, 'volume-popup-track');
        return { top: track.offsetTop, length: track.offsetHeight - find(slider, 'volume-popup-handle').offsetHeight };
    }

    function showVolume(player, video) {
        var slider = find(player, 'volume-popup-slider');
        if (slider) {
            var range = volumeRange(slider);
            var volume = video.muted ? 0 : video.volume;
            find(slider, 'volume-popup-handle').style.top = range.top + Math.round((1 - volume) * range.length) + 'px';
        }
    }

    onMedia(['loadstart', 'loadedmetadata', 'volumechange'], showVolume);

    document.addEventListener('mousedown', function (event) {
        var slider = closest(event.target, 'volume-popup-slider');
        if (!slider || event.button) {
            return;
        }
        var player = closest(slider, 'html5-video-player');

        function move(event) {
            var range = volumeRange(slider);
            var handle = find(slider, 'volume-popup-handle');
            var y = event.clientY - slider.getBoundingClientRect().top - slider.clientTop - range.top - handle.offsetHeight / 2;
            var volume = Math.round(100 * (1 - Math.max(0, Math.min(1, y / range.length))));
            if (player.isMuted()) {
                player.unMute();
            }
            player.setVolume(volume);
            event.preventDefault();
            event.stopPropagation();
        }

        function release(event) {
            document.removeEventListener('mousemove', move, true);
            document.removeEventListener('mouseup', release, true);
            toggleClass(slider.parentNode, 'dragging', false);
        }

        document.addEventListener('mousemove', move, true);
        document.addEventListener('mouseup', release, true);
        toggleClass(slider.parentNode, 'dragging', true);
        move(event);
    }, true);

    // --- End screen -----------------------------------------------------------------

    var endscreen = null; // of the player that is showing one

    function playerArgs() {
        return window.yt && yt.playerConfig && yt.playerConfig.args || {};
    }

    /* The related videos, which the page gives the player as a list of query strings. */
    function relatedVideos() {
        var videos = [];
        var entries = playerArgs().rvs ? playerArgs().rvs.split(',') : [];
        for (var i = 0; i < entries.length; i++) {
            var video = {};
            var pairs = entries[i].split('&');
            for (var j = 0; j < pairs.length; j++) {
                var pair = pairs[j].split('=');
                video[pair[0]] = decodeURIComponent((pair[1] || '').replace(/\+/g, ' '));
            }
            if (video.id) {
                videos.push(video);
            }
        }
        return videos;
    }

    function pad(number) {
        return (number < 10 ? '0' : '') + number;
    }

    function formatTime(seconds) {
        seconds = Math.round(seconds) || 0;
        var hours = Math.floor(seconds / 3600);
        var minutes = Math.floor(seconds / 60) % 60;
        return (hours ? hours + ':' + pad(minutes) : minutes) + ':' + pad(seconds % 60);
    }

    function addLine(panel, name, label, text) {
        var line = document.createElement('span');
        line.className = 'endscreen-video-' + name;
        if (label) {
            line.appendChild(document.createElement('b')).appendChild(document.createTextNode(label));
        }
        line.appendChild(document.createTextNode(text));
        panel.appendChild(line);
    }

    function createPanel(video) {
        var panel = document.createElement('a');
        panel.className = 'endscreen-video';
        // An embedded player goes on to the video's own embed page, with the same options
        panel.setAttribute('data-video-id', video.id);
        panel.href = playerArgs().el === 'embedded'
            ? '/embed/' + encodeURIComponent(video.id) + '?autoplay=1'
                + location.search.replace(/^\?/, '&').replace(/&(start|autoplay)=[^&]*/g, '')
            : '/watch?v=' + encodeURIComponent(video.id) + '&feature=endscreen';
        var image = document.createElement('img');
        image.alt = '';
        image.src = '//i.ytimg.com/vi/' + encodeURIComponent(video.id) + '/default.jpg';
        panel.appendChild(image);
        addLine(panel, 'title', '', video.title || '');
        addLine(panel, 'duration', '', formatTime(video.length_seconds));
        addLine(panel, 'author', 'From:', video.author || '');
        addLine(panel, 'views', 'Views:', video.view_count || '');
        if (video.featured === '1') {
            addLine(panel, 'featured', '', 'Featured Video');
        }
        return panel;
    }

    /* Show the videos from `endscreen.first` on, and one more for the list to scroll to. */
    function drawEndscreen() {
        var screen = endscreen;
        var videos = screen.videos;
        var space = screen.holder.parentNode.clientHeight - PANEL_STEP;
        screen.height = space;
        screen.count = Math.max(0, Math.floor(space / PANEL_STEP));
        var paged = screen.count > 0 && Math.floor(videos.length / screen.count) > 1;
        screen.scrolls = screen.count > 0 && videos.length > screen.count;

        screen.holder.innerHTML = '';
        screen.holder.style.top = PANEL_STEP + Math.floor((space - PANEL_STEP * screen.count) / 2) + 'px';
        screen.holder.style.height = Math.max(0, screen.count * PANEL_STEP - (PANEL_STEP - PANEL_HEIGHT)) + 'px';
        screen.list = document.createElement('div');
        screen.list.className = 'endscreen-suggestions-list';
        var shown = Math.min(videos.length, screen.count + (screen.scrolls ? 1 : 0));
        for (var i = 0; i < shown; i++) {
            screen.list.appendChild(createPanel(videos[(screen.first + i) % videos.length]));
        }
        screen.holder.appendChild(screen.list);
        find(screen.player, 'endscreen-prev').style.display = paged ? 'block' : 'none';
        find(screen.player, 'endscreen-next').style.display = paged ? 'block' : 'none';
    }

    function moveEndscreen(by) {
        var length = endscreen.videos.length;
        endscreen.first = ((endscreen.first + by) % length + length) % length;
        drawEndscreen();
    }

    function restartTimer() {
        clearInterval(endscreen.timer);
        clearTimeout(endscreen.scroll);
        endscreen.timer = setInterval(function () {
            if (!endscreen.scrolls || endscreen.hovered) {
                return;
            }
            toggleClass(endscreen.list, 'scrolling', true);
            endscreen.scroll = setTimeout(function () { moveEndscreen(1); }, SCROLL_DURATION);
        }, SCROLL_PERIOD);
    }

    function hideEndscreen() {
        if (endscreen) {
            clearInterval(endscreen.timer);
            clearTimeout(endscreen.scroll);
            endscreen.holder.innerHTML = '';
            endscreen = null;
        }
    }

    function showEndscreen(player) {
        var holder = find(player, 'endscreen-suggestions');
        hideEndscreen();
        if (!holder) {
            return;
        }
        endscreen = { player: player, holder: holder, videos: relatedVideos(), first: 0, hovered: false };
        // The player's script shows the end screen in answer to the same event
        setTimeout(function () {
            if (endscreen && endscreen.player === player) {
                drawEndscreen();
                restartTimer();
            }
        }, 0);
    }

    onMedia(['ended'], showEndscreen);
    onMedia(['loadstart', 'emptied', 'playing', 'seeking'], hideEndscreen);

    // Full screen and "Large player" change the room there is, the latter without an event.
    setInterval(function () {
        if (endscreen && endscreen.list && !hasClass(endscreen.list, 'scrolling')
                && endscreen.holder.parentNode.clientHeight - PANEL_STEP !== endscreen.height) {
            drawEndscreen();
        }
    }, 250);

    document.addEventListener('mouseover', function (event) {
        if (endscreen) {
            endscreen.hovered = !!closest(event.target, 'endscreen-suggestions');
        }
    }, true);

    document.addEventListener('click', function (event) {
        // The page's script looks for the Share button of the 2012 page. That of 2009 has tabs.
        if (endscreen && window.selectWatchTab && closest(event.target, 'html5-share-button')) {
            event.stopPropagation();
            selectWatchTab('share');
            document.getElementById('watch-tab-share').scrollIntoView(false);
            return;
        }
        var button = endscreen && closest(event.target, 'endscreen-page');
        if (button) {
            moveEndscreen(hasClass(button, 'endscreen-next') ? endscreen.count : -endscreen.count);
            restartTimer();
            return;
        }
        // Opening a page would end full screen
        var panel = endscreen && closest(event.target, 'endscreen-video');
        if (panel && document.body.getAttribute('data-player-size') === 'fullscreen') {
            event.preventDefault();
            endscreen.player.loadVideoById(panel.getAttribute('data-video-id'));
        }
    }, true);
})();
