/* Version switcher on the settings page. ES3 and jQuery 1.x only: this has to run in IE8. */
(function ($) {
    var SLIDE_MS = 400;

    // Outer sizes of a thumbnail, border included, and the space between two.
    var SMALL = { width: 190, height: 133, font: 12 };
    var BIG = { width: 460, height: 322, font: 18 };
    var GAP = 16;

    $(function () {
        var $stage = $('#bt-versions');
        var $strip = $stage.find('.bt-versions-strip');
        var $items = $strip.children('li');
        var $prev = $stage.find('.bt-versions-prev');
        var $next = $stage.find('.bt-versions-next');
        var $submit = $stage.find('.bt-versions-submit');
        var current = $stage.attr('data-current');
        var selected = -1;
        var sizes = [];     // per item, from 0 (small) to 1 (big); they add up to 1
        var margin = 0;
        var $slide = $({ t: 0 });

        if (!$items.length) {
            return;
        }

        function between(from, to, t) {
            return from + (to - from) * t;
        }

        function setItemSize(index, width) {
            var size = (width - SMALL.width) / (BIG.width - SMALL.width);
            var height = Math.round(between(SMALL.height, BIG.height, size));
            var $item = $items.eq(index);

            $item.css({ width: width + 'px', marginTop: Math.round((BIG.height - height) / 2) + 'px' });
            $item.find('img').css({ width: width - 2 + 'px', height: height - 2 + 'px' });
            $item.find('.bt-versions-name').css('fontSize', between(SMALL.font, BIG.font, size) + 'px');
        }

        function draw() {
            var spare = BIG.width - SMALL.width;
            var i, extra;

            // Whole pixels, with the selected item taking what the others leave,
            // so the total width is the same in every frame.
            for (i = 0; i < $items.length; i++) {
                if (i !== selected) {
                    extra = Math.round((BIG.width - SMALL.width) * sizes[i]);
                    spare -= extra;
                    setItemSize(i, SMALL.width + extra);
                }
            }
            setItemSize(selected, SMALL.width + spare);
            $strip.css('marginLeft', Math.round(margin) + 'px');
        }

        function select(index, animate) {
            var $item = $items.eq(index);
            var $radio = $item.find('input');
            var fromSizes, fromMargin, toMargin;

            if (index < 0 || index >= $items.length || index === selected) {
                return;
            }

            $slide.stop(true);
            selected = index;
            $items.removeClass('selected');
            $item.addClass('selected');

            // Start from what is on screen, which may be the middle of a slide.
            // The strip begins at the middle of the viewport, so this margin
            // centers the item at any window width.
            fromSizes = sizes.slice(0);
            fromMargin = margin;
            toMargin = -(index * (SMALL.width + GAP) + GAP / 2 + BIG.width / 2);

            function step(t) {
                for (var i = 0; i < $items.length; i++) {
                    sizes[i] = between(fromSizes[i] || 0, i === index ? 1 : 0, t);
                }
                margin = between(fromMargin, toMargin, t);
                draw();
            }

            if (animate) {
                $slide[0].t = 0;
                $slide.animate({ t: 1 }, { duration: SLIDE_MS, step: step });
            } else {
                step(1);
            }

            $radio.prop('checked', true);
            $prev.toggleClass('disabled', index === 0).attr('aria-disabled', String(index === 0));
            $next.toggleClass('disabled', index === $items.length - 1)
                .attr('aria-disabled', String(index === $items.length - 1));

            var isCurrent = $radio.val() === current;
            $submit.toggleClass('yt-uix-button-primary', !isCurrent)
                .toggleClass('yt-uix-button-default', isCurrent);
            $submit.find('.yt-uix-button-content')
                .text((isCurrent ? 'Go to ' : 'Switch to ') + $item.attr('data-label'));
        }

        // Focusable by click but not by Tab, so the arrow keys also work after a click
        // on a thumbnail or the background, which can't take the focus themselves.
        $stage.addClass('bt-versions-js').attr('tabindex', '-1');

        $prev.click(function () { select(selected - 1, true); });
        $next.click(function () { select(selected + 1, true); });
        $items.click(function (event) {
            event.preventDefault();
            select($items.index(this), true);
        });
        $stage.keydown(function (event) {
            if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
                return;
            }
            if (event.which === 37 || event.which === 39) {
                event.preventDefault();
                select(selected + (event.which === 37 ? -1 : 1), true);
            }
        });

        select(Math.max($items.index($items.has('input:checked')), 0), false);
    });
})(jQuery);
