/*
 * What YouTube's own scripts don't do for signed-in users: the buttons of 2009 to 2011,
 * "Watch Later" on the thumbnails up to 2012, naming who a reply is for in 2013, and deleting
 * comments. It sends the same
 * requests as those scripts (pages/library.py).
 *
 * Buttons say what they do with data-bt-action. Written for the browsers of the time: no
 * syntax or DOM methods newer than IE 8.
 */
(function () {
    var token = document.getElementById('bt-library-js').getAttribute('data-token');

    function post(url, values, onDone) {
        var parts = ['session_token=' + encodeURIComponent(token)];
        for (var name in values) {
            if (values.hasOwnProperty(name)) {
                parts.push(name + '=' + encodeURIComponent(values[name]));
            }
        }
        var xhr = window.XMLHttpRequest ? new XMLHttpRequest() : new ActiveXObject('Microsoft.XMLHTTP');
        xhr.open('POST', url, true);
        xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
        xhr.onreadystatechange = function () {
            if (xhr.readyState === 4) {
                var text = xhr.responseText || '';
                // XML answers have a code, JSON ones a status
                onDone(xhr.status === 200 && (text.charAt(0) !== '<' || text.indexOf('<return_code>0<') !== -1), text);
            }
        };
        xhr.send(parts.join('&'));
    }

    function problem(text) {
        var match = /<error_message><!\[CDATA\[([\s\S]*?)\]\]>/.exec(text) || /"errors":\s*\["([^"]*)"/.exec(text);
        var element = document.createElement('div');
        element.innerHTML = match ? match[1] : 'Something went wrong. Try again later.'; // escaped by the server
        return element.innerText || element.textContent;
    }

    function setLabel(button, label) {
        var spans = button.getElementsByTagName('span');
        var target = spans.length ? spans[spans.length - 1] : button;
        target.innerHTML = '';
        target.appendChild(document.createTextNode(label));
    }

    function showResult(button, message, failed) {
        var spans = button.parentNode.getElementsByTagName('span');
        for (var i = 0; i < spans.length; i++) {
            if (/(^| )bt-result( |$)/.test(spans[i].className)) {
                spans[i].className = 'bt-result' + (failed ? ' bt-result-error' : '');
                spans[i].innerHTML = '';
                spans[i].appendChild(document.createTextNode(message));
                return;
            }
        }
    }

    function currentVideo(button) {
        return button.getAttribute('data-video-id') || (window.playnav ? playnav.currentVideo() : '');
    }

    var actions = {
        subscribe: function (button, done) {
            var channel = button.getAttribute('data-channel-id');
            var on = button.getAttribute('data-subscribed') === '1';
            var url = on ? '/subscription_ajax?action_remove_subscriptions=1' : '/subscription_ajax?action_create_subscription_to_user=1';
            post(url, on ? { s: channel } : { u: channel }, function (ok, text) {
                done();
                if (!ok) {
                    window.alert(problem(text));
                    return;
                }
                // Channel pages have two of these buttons
                var all = document.getElementsByTagName(button.tagName);
                for (var i = 0; i < all.length; i++) {
                    if (all[i].getAttribute('data-bt-action') === 'subscribe' && all[i].getAttribute('data-channel-id') === channel) {
                        all[i].setAttribute('data-subscribed', on ? '0' : '1');
                        setLabel(all[i], on ? 'Subscribe' : 'Unsubscribe');
                    }
                }
            });
        },

        'watch-later': function (button, done) {
            var added = button.getAttribute('data-added') === '1';
            var action = added ? 'action_delete_from_watch_later_list' : 'action_add_to_watch_later_list';
            post('/addto_ajax?' + action + '=1', { video_ids: button.getAttribute('data-video-ids') }, function (ok, text) {
                done();
                if (!ok) {
                    window.alert(problem(text));
                    return;
                }
                button.setAttribute('data-added', added ? '0' : '1');
                var title = added ? 'Watch Later' : 'Added to Watch Later. Click to remove';
                button.title = title;
                button.setAttribute('data-tooltip-text', title);
                button.className = button.className.replace(/ bt-added/g, '') + (added ? '' : ' bt-added');
                button.style.opacity = added ? '' : '0.6';
            });
        },

        /* Adds to the list in data-list, or to the playlist chosen beside the button. */
        add: function (button, done) {
            var list = button.getAttribute('data-list');
            var values = { video_ids: currentVideo(button) };
            var action = 'action_add_to_favorites';
            var name = 'Favorites';
            if (!list) {
                var select = button.parentNode.getElementsByTagName('select')[0];
                var input = button.parentNode.getElementsByTagName('input')[0];
                name = input.value;
                if (name || !select || !select.value) {
                    action = 'action_add_to_new_playlist';
                    values.new_playlist_name = name;
                } else {
                    action = 'action_add_to_playlist';
                    values.playlist_id = select.value;
                    name = select.options[select.selectedIndex].text;
                }
            }
            post('/addto_ajax?' + action + '=1', values, function (ok, text) {
                done();
                showResult(button, ok ? 'Added to ' + name : problem(text), !ok);
                if (!ok || action !== 'action_add_to_new_playlist') {
                    return;
                }
                input.value = '';
                var id = /<list_id><!\[CDATA\[(\w+)/.exec(text);
                if (select && id) {
                    var option = document.createElement('option');
                    option.value = id[1];
                    option.appendChild(document.createTextNode(name));
                    select.insertBefore(option, select.firstChild);
                    select.value = id[1];
                }
            });
        },

        /* The rating links of 2009. Clicking the chosen one takes it back. */
        rate: function (button, done) {
            var chosen = /bt-chosen/.test(button.className);
            var action = chosen ? 'indifferent' : button.getAttribute('data-rating');
            var url = '/watch_actions_ajax?action_' + action + '_video=1&video_id=' + encodeURIComponent(button.getAttribute('data-video-id'));
            post(url, {}, function (ok, text) {
                done();
                if (!ok) {
                    window.alert(problem(text));
                    return;
                }
                var links = button.parentNode.getElementsByTagName('a');
                for (var i = 0; i < links.length; i++) {
                    var on = links[i] === button && !chosen;
                    links[i].className = links[i].className.replace(/ ?bt-chosen/, '') + (on ? ' bt-chosen' : '');
                    links[i].style.fontWeight = on ? 'bold' : '';
                }
            });
        },

        'delete-comment': function (button, done) {
            if (!window.confirm('Delete this comment?')) {
                done();
                return;
            }
            post('/comment_servlet?remove_comment=1', { comment_id: button.getAttribute('data-comment-id') }, function (ok, text) {
                done();
                if (!ok) {
                    window.alert(problem(text));
                    return;
                }
                var comment = button;
                while (comment && !/(^| )(comment|watch-comment-entry)( |$)/.test(comment.className || '')) {
                    comment = comment.parentNode;
                }
                if (comment) {
                    comment.parentNode.removeChild(comment);
                }
            });
        }
    };

    function onClick(event) {
        event = event || window.event;
        var element = event.target || event.srcElement;
        while (element && element.getAttribute && !element.getAttribute('data-bt-action')) {
            element = element.parentNode;
        }
        if (!element || !element.getAttribute) {
            return;
        }
        if (event.preventDefault) {
            event.preventDefault();
        } else {
            event.returnValue = false;
        }
        if (element.getAttribute('data-busy')) {
            return;
        }
        element.setAttribute('data-busy', '1');
        actions[element.getAttribute('data-bt-action')](element, function () {
            element.removeAttribute('data-busy');
        });
    }

    /* 2013 doesn't say who a reply is for, as 2012 did. It runs after the page script has
       opened the form. */
    function nameInReply(event) {
        var element = event.target;
        while (element && element.getAttribute && element.getAttribute('data-action') !== 'reply') {
            element = element.parentNode;
        }
        while (element && !/(^| )comment( |$)/.test(element.className || '')) {
            element = element.parentNode;
        }
        var text = element && element.getElementsByTagName ? element.getElementsByTagName('textarea')[0] : null;
        if (text && !text.value && element.getAttribute('data-author')) {
            text.value = '@' + element.getAttribute('data-author').replace(/^@/, '') + ' ';
        }
    }

    if (document.addEventListener) {
        document.addEventListener('click', function (event) {
            window.setTimeout(function () {
                nameInReply(event);
            }, 0);
        }, false);
        document.addEventListener('click', onClick, false);
    } else {
        document.attachEvent('onclick', onClick);
    }
})();
