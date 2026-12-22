/* Shows the installed Flash Player version on the bug report page. ES3 only: this has to run in old browsers. */
(function () {
    // Plugin API: every browser except Internet Explorer up to 10.
    function fromPlugin() {
        var plugin = navigator.plugins && navigator.plugins['Shockwave Flash'];
        var mime = navigator.mimeTypes && navigator.mimeTypes['application/x-shockwave-flash'];
        var match, version;

        if (!plugin) {
            return '';
        }
        // "Shockwave Flash 11.2 r202"; some browsers also give the full number.
        match = /(\d+)\.(\d+)(?:\s*[rbd](\d+))?/.exec(plugin.description || '');
        version = plugin.version || (match ? match[1] + '.' + match[2] + (match[3] ? '.' + match[3] : '') : 'Unknown version');
        if (/ruffle/i.test((plugin.filename || '') + ' ' + (plugin.description || ''))) {
            version += ' (emulated by Ruffle)';
        } else if (mime && !mime.enabledPlugin) {
            version += ' (disabled)';
        }
        return version;
    }

    // Internet Explorer: "WIN 11,2,202,235".
    function fromActiveX() {
        var control;

        if (typeof ActiveXObject === 'undefined') {
            return '';
        }
        try {
            control = new ActiveXObject('ShockwaveFlash.ShockwaveFlash.7');
        } catch (e) {
            try {
                control = new ActiveXObject('ShockwaveFlash.ShockwaveFlash.6');
                // Reading $version crashes early releases of 6 without this,
                // and the oldest ones throw here instead.
                try {
                    control.AllowScriptAccess = 'always';
                } catch (e2) {
                    return '6.0';
                }
            } catch (e3) {
                try {
                    control = new ActiveXObject('ShockwaveFlash.ShockwaveFlash');
                } catch (e4) {
                    return '';
                }
            }
        }
        try {
            return control.GetVariable('$version').replace(/^\S+\s+/, '').replace(/,/g, '.');
        } catch (e5) {
            return 'Unknown version';
        }
    }

    document.getElementById('bt-flash-version').innerHTML = '';
    document.getElementById('bt-flash-version').appendChild(
        document.createTextNode(fromPlugin() || fromActiveX() || 'Not installed')
    );
})();
