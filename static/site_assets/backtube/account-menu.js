/* The menu of the signed-in user on the BackTube pages, which don't load YouTube's scripts.
   Without JavaScript, the button leads to the account page. No syntax or DOM methods newer
   than IE 8. */
(function () {
    var button = document.getElementById('bt-account-button');
    var menu = document.getElementById('bt-account-menu');
    if (!button || !menu) {
        return;
    }

    function show(open) {
        menu.style.display = open ? 'block' : 'none';
        button.className = button.className.replace(/ yt-uix-button-active/g, '') + (open ? ' yt-uix-button-active' : '');
        button.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    function contains(parent, element) {
        while (element && element !== parent) {
            element = element.parentNode;
        }
        return !!element;
    }

    function listen(name, handler) {
        if (document.addEventListener) {
            document.addEventListener(name, handler, false);
        } else {
            document.attachEvent('on' + name, handler);
        }
    }

    button.onclick = function () {
        show(menu.style.display !== 'block');
        return false;
    };
    listen('click', function (event) {
        var target = event.target || event.srcElement;
        if (!contains(button, target) && !contains(menu, target)) {
            show(false);
        }
    });
    listen('keydown', function (event) {
        if (event.keyCode === 27 && menu.style.display === 'block') {
            show(false);
            button.focus();
        }
    });
})();
