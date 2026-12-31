/* Quick layout switcher: a tab on the left edge of every layout's pages, which opens a
   vertical carousel of versions. ES3 without libraries only: this has to run in IE8, and
   beside every layout's own scripts and styles. */
(function () {
    var EDGE = 50;          // px from the left edge within which the cursor shows the tab
    var HIDE_MS = 2000;     // how long the tab stays after the cursor has left
    var OPEN_MS = 250;      // has to match the transitions in the styles
    var SLIDE_MS = 400;
    var WHEEL_MS = 150;     // at most one step per this time, as touchpads send many events

    var IMAGE_RATIO = 322 / 460;
    var BIG_WIDTH = 340;
    var SMALL_SCALE = 0.55;
    var LABEL_HEIGHT = 28;
    var GAP = 12;

    var IMAGES = '/site_assets/backtube/layout-overlay';  // .png and @2x.png, rendered from .svg
    var SCREENSHOTS = '/site_assets/backtube/versions/';

    var CSS = [
        '#bt-overlay-root, #bt-overlay-root div, #bt-overlay-root span, #bt-overlay-root button, #bt-overlay-root a, #bt-overlay-root img, #bt-overlay-root form {',
        '  -moz-box-sizing: border-box; box-sizing: border-box; float: none; margin: 0; padding: 0; border: 0;',
        '  font: normal 13px/18px arial, sans-serif; letter-spacing: normal; text-align: center; text-indent: 0; text-shadow: none; text-transform: none; }',
        '#bt-overlay-root button { min-width: 0; min-height: 0; -webkit-box-shadow: none; box-shadow: none; -webkit-border-radius: 0; border-radius: 0; cursor: pointer; }',

        '#bt-overlay-root .bt-overlay-tab, #bt-overlay-root .bt-overlay-arrow { background: transparent url(' + IMAGES + '.png) no-repeat; }',
        '@media (-webkit-min-device-pixel-ratio: 1.25), (min-resolution: 1.25dppx) {',
        '  #bt-overlay-root .bt-overlay-tab, #bt-overlay-root .bt-overlay-arrow { background-image: url(' + IMAGES + '@2x.png); background-size: 100px 104px; } }',

        '#bt-overlay-root .bt-overlay-tab { position: fixed; top: 50%; left: -40px; z-index: 2147483645; width: 32px; height: 104px; margin-top: -52px;',
        '  -webkit-transition: left 0.15s; transition: left 0.15s; }',
        '#bt-overlay-root .bt-overlay-tab.bt-overlay-shown { left: 0; }',

        '#bt-overlay-root .bt-overlay-shade { display: none; position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 2147483646;',
        '  background: #000; opacity: 0; filter: alpha(opacity=60); -webkit-transition: opacity 0.25s; transition: opacity 0.25s; }',
        '#bt-overlay-root .bt-overlay-shade.bt-overlay-shown { opacity: 0.6; }',

        '#bt-overlay-root .bt-overlay-panel { display: none; position: fixed; top: 0; bottom: 0; left: -420px; z-index: 2147483647; width: 400px; max-width: 100%; overflow: hidden;',
        '  color: #eff4fa; background: #2c2c2c; background-image: radial-gradient(circle 480px at 50% 50%, rgba(255,255,255,0.15), rgba(0,0,0,0.15));',
        '  -webkit-box-shadow: 0 0 12px #000; box-shadow: 0 0 12px #000; -webkit-transition: left 0.25s; transition: left 0.25s; }',
        '#bt-overlay-root .bt-overlay-panel.bt-overlay-shown { left: 0; }',
        '#bt-overlay-root .bt-overlay-panel:focus { outline: none; }',
        '#bt-overlay-root .bt-overlay-title { position: absolute; top: 14px; left: 44px; right: 44px; color: #eff4fa; font-size: 16px; font-weight: bold; }',
        '#bt-overlay-root .bt-overlay-close { position: absolute; top: 8px; right: 8px; width: 30px; height: 30px; color: #eff4fa; background: transparent; font-size: 22px; line-height: 30px; }',
        '#bt-overlay-root .bt-overlay-arrow { position: absolute; left: 50%; width: 60px; height: 32px; margin-left: -30px; }',
        '#bt-overlay-root .bt-overlay-prev { top: 44px; background-position: -40px 0; }',
        '#bt-overlay-root .bt-overlay-next { bottom: 86px; background-position: -40px -40px; }',
        '#bt-overlay-root .bt-overlay-close:hover { background: #444; }',
        '#bt-overlay-root .bt-overlay-arrow.bt-overlay-disabled { cursor: default; opacity: 0.2; filter: alpha(opacity=20); }',

        '#bt-overlay-root .bt-overlay-viewport { position: absolute; top: 84px; right: 0; bottom: 126px; left: 0; overflow: hidden; }',
        '#bt-overlay-root .bt-overlay-item { position: absolute; left: 50%; overflow: hidden; cursor: pointer; }',
        '#bt-overlay-root .bt-overlay-item img { display: block; width: 100%; border: 1px solid #000; opacity: 0.6; filter: alpha(opacity=60); -ms-interpolation-mode: bicubic; -webkit-transition: opacity 0.4s; transition: opacity 0.4s; }',
        '#bt-overlay-root .bt-overlay-item span { display: block; height: 28px; color: #eff4fa; line-height: 28px; }',
        '#bt-overlay-root .bt-overlay-item:hover img, #bt-overlay-root .bt-overlay-selected img { opacity: 1; filter: none; }',
        '#bt-overlay-root .bt-overlay-selected { cursor: default; }',
        '#bt-overlay-root .bt-overlay-selected span { font-size: 16px; font-weight: bold; }',

        // The settings page's button: YouTube's "primary" one, or the "default" one for the current version.
        '#bt-overlay-root .bt-overlay-buttons { position: absolute; right: 0; bottom: 40px; left: 0; }',
        '#bt-overlay-root .bt-overlay-submit { height: 2.95em; padding: 0 0.91em; border: 1px solid; border-color: #304ea6 #304ea6 #000; outline: 0;',
        '  color: #fff; font-size: 11px; font-weight: bold; line-height: normal; white-space: nowrap; *overflow: visible; text-shadow: 0 1px 0 rgba(0,0,0,0.45);',
        '  -webkit-border-radius: 3px; border-radius: 3px; -webkit-box-shadow: inset 0 1px 0 rgba(255,255,255,0.45); box-shadow: inset 0 1px 0 rgba(255,255,255,0.45);',
        gradient('#6891e7', '#304ea6') + ' }',
        '#bt-overlay-root .bt-overlay-submit:hover { ' + gradient('#304ea6', '#557cd1', '7%') + ' }',
        '#bt-overlay-root .bt-overlay-submit:active { border-color: #999 #ccc #aaa; -webkit-box-shadow: inset 0 1px 3px rgba(0,0,0,0.75); box-shadow: inset 0 1px 3px rgba(0,0,0,0.75);',
        gradient('#304ea6', '#6891e7') + ' }',
        '#bt-overlay-root .bt-overlay-submit.bt-overlay-current { border-color: #ccc #ccc #aaa; color: #555; text-shadow: 0 1px 0 #fff;',
        '  -webkit-box-shadow: inset 0 0 1px #fff; box-shadow: inset 0 0 1px #fff;',
        gradient('#ffffff', '#e0e0e0') + ' }',
        '#bt-overlay-root .bt-overlay-submit.bt-overlay-current:hover { border-color: #999; -webkit-box-shadow: 0 1px 2px rgba(0,0,0,0.25), inset 0 0 3px #fff; box-shadow: 0 1px 2px rgba(0,0,0,0.25), inset 0 0 3px #fff; }',
        '#bt-overlay-root .bt-overlay-submit.bt-overlay-current:active { border-color: #999 #aaa #ccc; -webkit-box-shadow: inset 0 1px 2px #aaa; box-shadow: inset 0 1px 2px #aaa;',
        gradient('#e6e6e6', '#dcdcdc') + ' }',
        '#bt-overlay-root .bt-overlay-submit:focus, #bt-overlay-root .bt-overlay-submit.bt-overlay-current:focus { -webkit-box-shadow: 0 0 5px #4496e7; box-shadow: 0 0 5px #4496e7; }',
        '#bt-overlay-root .bt-overlay-links { position: absolute; right: 0; bottom: 12px; left: 0; }',
        '#bt-overlay-root .bt-overlay-links a { color: #aaa; font-size: 11px; text-decoration: underline; }',
        '#bt-overlay-root .bt-overlay-links a:hover { color: #eff4fa; }',
        '@media print { #bt-overlay-root { display: none; } }'
    ].join('\n');

    function gradient(from, to, end) {
        var stops = '(top, ' + from + ' 0, ' + to + ' ' + (end || '100%') + '); ';

        return 'background: ' + to + '; background-image: -moz-linear-gradient' + stops +
            'background-image: -webkit-linear-gradient' + stops +
            'background-image: linear-gradient' + stops.replace('top', 'to bottom') +
            'filter: progid:DXImageTransform.Microsoft.Gradient(GradientType=0,StartColorStr=' + from + ',EndColorStr=' + to + ');';
    }

    var script = document.getElementById('bt-overlay-js');
    var layouts = JSON.parse(script.getAttribute('data-layouts'));  // [value, label] pairs
    var current = script.getAttribute('data-current');
    var pageType = script.getAttribute('data-page');  // empty if there are only screenshots of the home page
    var reducedMotion = !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var items = [];
    var currentIndex = 0;
    var selected = 0;
    var position = 0;       // the selected index, with fractions during a slide
    var isOpen = false;
    var focused = false;    // whether the keyboard is on the tab
    var lastFocus = null;
    var hiddenPlayers = []; // Flash players, with the visibility they had
    var hideTimer = null;
    var closeTimer = null;
    var slideTimer = null;
    var lastWheel = 0;

    function on(target, type, handler, capture) {
        if (target.addEventListener) {
            target.addEventListener(type, handler, capture || false);
        } else {
            target.attachEvent('on' + type, function () { handler(window.event); });
        }
    }

    function prevent(event) {
        if (event.preventDefault) {
            event.preventDefault();
        } else {
            event.returnValue = false;
        }
    }

    function stop(event) {
        if (event.stopPropagation) {
            event.stopPropagation();
        } else {
            event.cancelBubble = true;
        }
    }

    function toggleClass(element, name, add) {
        var classes = (' ' + element.className + ' ').replace(' ' + name + ' ', ' ');
        element.className = (classes + (add ? name : '')).replace(/^\s+|\s+$/g, '');
    }

    function create(tag, name, parent, text) {
        var element = document.createElement(tag);
        if (name) {
            element.className = 'bt-overlay-' + name;
        }
        if (text) {
            element.appendChild(document.createTextNode(text));
        }
        parent.appendChild(element);
        return element;
    }

    function createButton(name, parent, text, label) {
        var button = document.createElement('button');
        button.setAttribute('type', 'button');  // before it is in a form, for IE8
        button.className = 'bt-overlay-' + name;
        if (text) {
            button.appendChild(document.createTextNode(text));
        }
        if (label) {
            button.title = label;
            button.setAttribute('aria-label', label);
        }
        parent.appendChild(button);
        return button;
    }

    function createField(name, value) {
        var field = document.createElement('input');
        field.type = 'hidden';
        field.name = name;
        field.value = value;
        form.appendChild(field);
        return field;
    }

    // Elements

    var style = document.createElement('style');
    style.type = 'text/css';
    if (style.styleSheet) {
        style.styleSheet.cssText = CSS;
    } else {
        style.appendChild(document.createTextNode(CSS));
    }
    document.getElementsByTagName('head')[0].appendChild(style);

    var root = document.createElement('div');
    root.id = 'bt-overlay-root';

    var tab = createButton('tab', root, '', 'BackTube');
    tab.setAttribute('aria-haspopup', 'dialog');
    tab.setAttribute('aria-expanded', 'false');

    var shade = create('div', 'shade', root);
    var panel = create('div', 'panel', root);
    panel.tabIndex = -1;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', 'Choose your YouTube');

    // The settings page's form, which saves the version and returns to this page.
    var form = create('form', '', panel);
    form.method = 'post';
    form.action = '/backtube';
    createField('next', location.pathname + location.search);
    var layoutField = createField('layout', current);

    create('div', 'title', form, 'Choose your YouTube');
    var closeButton = createButton('close', form, '\u00d7', 'Close');
    var prev = createButton('arrow bt-overlay-prev', form, '', 'Previous version');
    var viewport = create('div', 'viewport', form);
    var next = createButton('arrow bt-overlay-next', form, '', 'Next version');
    var submit = createButton('submit', create('div', 'buttons', form), ' ');
    submit.setAttribute('aria-live', 'polite');
    var settings = create('a', '', create('div', 'links', form), 'All BackTube settings');
    settings.href = '/backtube';

    function addItem(index) {
        var item = create('div', 'item', viewport);
        var image = create('img', '', item);
        image.alt = '';
        create('span', '', item, layouts[index][1]);
        on(item, 'click', function () { select(index, true); });
        items.push({ element: item, image: image });
        if (layouts[index][0] === current) {
            currentIndex = index;
        }
    }

    // Of the same type of page as this one, or else of the home page.
    function loadScreenshot(image, layout) {
        var home = SCREENSHOTS + layout + '.jpg';

        if (pageType) {
            image.onerror = function () {
                image.onerror = null;
                image.src = home;
            };
        }
        image.src = pageType ? SCREENSHOTS + layout + '-' + pageType + '.jpg' : home;
    }

    for (var i = 0; i < layouts.length; i++) {
        addItem(i);
    }

    // Carousel

    function draw() {
        var height = viewport.clientHeight;
        var big = Math.min(BIG_WIDTH, viewport.clientWidth - 40, (height * 0.7 - LABEL_HEIGHT) / IMAGE_RATIO);
        var before = Math.floor(position);
        var top = 0;
        var boxes = [];
        var i, size, width, imageHeight, offset;

        big = Math.max(big, 60);
        for (i = 0; i < items.length; i++) {
            size = Math.max(0, 1 - Math.abs(i - position));  // from 0 (small) to 1 (big)
            width = big * (SMALL_SCALE + (1 - SMALL_SCALE) * size);
            imageHeight = width * IMAGE_RATIO;
            boxes.push({ top: top, width: width, imageHeight: imageHeight, middle: top + (imageHeight + LABEL_HEIGHT) / 2 });
            top += imageHeight + LABEL_HEIGHT + GAP;
        }

        // Center the selected item, or the point between two during a slide.
        offset = boxes[before].middle;
        if (before + 1 < boxes.length) {
            offset += (boxes[before + 1].middle - offset) * (position - before);
        }
        for (i = 0; i < items.length; i++) {
            items[i].element.style.top = Math.round(height / 2 + boxes[i].top - offset) + 'px';
            items[i].element.style.width = Math.round(boxes[i].width) + 'px';
            items[i].element.style.marginLeft = -Math.round(boxes[i].width / 2) + 'px';
            items[i].image.style.height = Math.round(boxes[i].imageHeight) + 'px';
        }
    }

    function slide() {
        var from = position;
        var start = new Date().getTime();

        clearInterval(slideTimer);
        slideTimer = setInterval(function () {
            var t = Math.min((new Date().getTime() - start) / SLIDE_MS, 1);
            position = from + (selected - from) * (0.5 - Math.cos(t * Math.PI) / 2);
            if (t === 1) {
                position = selected;
                clearInterval(slideTimer);
            }
            draw();
        }, 16);
    }

    function setDisabled(button, disabled) {
        toggleClass(button, 'bt-overlay-disabled', disabled);
        button.setAttribute('aria-disabled', String(disabled));
    }

    function select(index, animate) {
        var isCurrent = index === currentIndex;

        if (index < 0 || index >= items.length) {
            return;
        }
        selected = index;
        for (var i = 0; i < items.length; i++) {
            toggleClass(items[i].element, 'bt-overlay-selected', i === index);
        }
        setDisabled(prev, index === 0);
        setDisabled(next, index === items.length - 1);
        toggleClass(submit, 'bt-overlay-current', isCurrent);
        submit.firstChild.nodeValue = (isCurrent ? 'Return to ' : 'Switch to ') + layouts[index][1];
        layoutField.value = layouts[index][0];

        if (animate && !reducedMotion) {
            slide();
        } else {
            clearInterval(slideTimer);
            position = index;
            draw();
        }
    }

    // Tab and panel

    function showTab() {
        clearTimeout(hideTimer);
        hideTimer = null;
        toggleClass(tab, 'bt-overlay-shown', true);
    }

    function hideTabSoon() {
        if (hideTimer === null && !isOpen && !focused) {
            hideTimer = setTimeout(function () {
                hideTimer = null;
                toggleClass(tab, 'bt-overlay-shown', false);
            }, HIDE_MS);
        }
    }

    // Flash draws over everything else on the page in many browsers. Not with "display",
    // which would restart the player.
    function hidePlayers() {
        var tags = ['object', 'embed', 'ruffle-object', 'ruffle-embed', 'ruffle-player'];
        var i, j, players;

        if (hiddenPlayers.length) {  // reopened before they were back
            return;
        }
        for (i = 0; i < tags.length; i++) {
            players = document.getElementsByTagName(tags[i]);
            for (j = 0; j < players.length; j++) {
                hiddenPlayers.push({ element: players[j], visibility: players[j].style.visibility });
                players[j].style.visibility = 'hidden';
            }
        }
    }

    function showPlayers() {
        for (var i = 0; i < hiddenPlayers.length; i++) {
            hiddenPlayers[i].element.style.visibility = hiddenPlayers[i].visibility;
        }
        hiddenPlayers = [];
    }

    function open() {
        if (isOpen) {
            return;
        }
        isOpen = true;
        lastFocus = document.activeElement;
        clearTimeout(closeTimer);
        showTab();
        tab.setAttribute('aria-expanded', 'true');
        for (var i = 0; i < items.length; i++) {
            if (!items[i].image.getAttribute('src')) {
                loadScreenshot(items[i].image, layouts[i][0]);
            }
        }
        hidePlayers();
        shade.style.display = panel.style.display = 'block';
        select(currentIndex, false);  // also makes the browser apply the styles that the transitions start from
        toggleClass(shade, 'bt-overlay-shown', true);
        toggleClass(panel, 'bt-overlay-shown', true);
        // Opened with the mouse, the button only gets the focus, and its glow, once a key is used.
        (focused ? submit : panel).focus();
    }

    function close() {
        if (!isOpen) {
            return;
        }
        isOpen = false;
        clearInterval(slideTimer);
        tab.setAttribute('aria-expanded', 'false');
        toggleClass(shade, 'bt-overlay-shown', false);
        toggleClass(panel, 'bt-overlay-shown', false);
        closeTimer = setTimeout(function () {
            shade.style.display = panel.style.display = 'none';
            showPlayers();
        }, OPEN_MS);
        document.activeElement.blur();
        if (lastFocus && lastFocus !== document.body && lastFocus.focus) {
            try {
                lastFocus.focus();
            } catch (e) {}  // IE8, if the element is hidden by now
        }
        hideTabSoon();
    }

    // Capturing, because parts of the pages keep their mouse events to themselves.
    on(document, 'mousemove', function (event) {
        if (event.clientX <= EDGE) {
            showTab();
        } else {
            hideTabSoon();
        }
    }, true);
    on(document, 'mouseout', function (event) {
        if (!event.relatedTarget && !event.toElement) {  // out of the window
            hideTabSoon();
        }
    }, true);

    // A click doesn't move the focus to the tab, so it is only there for the keyboard.
    on(tab, 'mousedown', prevent);
    on(tab, 'focus', function () { focused = true; showTab(); });
    on(tab, 'blur', function () { focused = false; hideTabSoon(); });
    on(tab, 'click', open);
    on(shade, 'click', close);
    on(closeButton, 'click', close);
    on(prev, 'click', function () { select(selected - 1, true); });
    on(next, 'click', function () { select(selected + 1, true); });
    on(submit, 'click', function () {
        if (selected === currentIndex) {
            close();
        } else {
            form.submit();
        }
    });

    on(root, 'keydown', function (event) {
        var target = event.target || event.srcElement;

        if (!isOpen) {
            return;
        }
        stop(event);  // the player has shortcuts of its own
        if (event.altKey || event.ctrlKey || event.metaKey) {
            return;
        }
        if (event.keyCode === 27) {
            prevent(event);
            close();
        } else if (event.keyCode === 38 || event.keyCode === 40) {
            prevent(event);
            select(selected + (event.keyCode === 38 ? -1 : 1), true);
            submit.focus();
        } else if (event.keyCode === 9 && (target === (event.shiftKey ? closeButton : settings) || event.shiftKey && target === panel)) {
            prevent(event);  // keep the focus in the panel
            (event.shiftKey ? settings : closeButton).focus();
        }
    });
    // A click on the panel's background takes the focus off its buttons.
    on(document, 'keydown', function (event) {
        if (isOpen && event.keyCode === 27) {
            close();
        }
    });
    on(panel, 'mousedown', prevent);

    function wheel(event) {
        var delta = event.deltaY || -event.wheelDelta || 0;
        var now = new Date().getTime();

        if (event.ctrlKey) {  // zoom
            return;
        }
        prevent(event);  // the page behind stays where it is
        if (delta && now - lastWheel >= WHEEL_MS) {
            lastWheel = now;
            select(selected + (delta < 0 ? -1 : 1), true);
        }
    }
    on(panel, 'onwheel' in panel ? 'wheel' : 'mousewheel', wheel);

    on(window, 'resize', function () {
        if (isOpen) {
            draw();
        }
    });
    on(window, 'pageshow', function (event) {
        if (event.persisted) {  // back to a page that was left by switching
            close();
        }
    });

    document.body.appendChild(root);
})();
