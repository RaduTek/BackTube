# Changes to YouTube's core script

The layouts from 2009 to 2012 load BackTube's own copy of YouTube's 2012 page script,
`www-core`. This page lists every change made to it, and why. The 2013 layout has
[its own scripts](#the-2013-scripts).

| File, in `static/site_assets/2012/` | What it is |
| --- | --- |
| `js_raw/www-core-vflWYkZkj.js` | The [original](https://s.ytimg.com/yt/jsbin/www-core-vflWYkZkj.js), unmodified |
| `js_src/www-core-vflWYkZkj.js` | The readable version, with the patches below. This is the one the pages load |

`tools/deminify` made the readable version by restoring the formatting and names. That
was done once, and the patches were then made by hand in `js_src/`. **Don't run
`tools/deminify/build.js` for this script again: it overwrites `js_src/` and the
patches with it.**

Mark each change in the script with a `// backtube:` comment, and add it here. To list
them:

```sh
grep -n 'backtube' static/site_assets/2012/js_src/www-core-vflWYkZkj.js
```

## Patches

### Connect the 2009, 2010 and 2011 Flash players to the page

**Where:** `ytPlayerOnYouTubePlayerReady()`, and the new list `backtube$legacyFlashApi`
above it.

**Problem:** the expand/shrink button did nothing in these players. When a Flash player
is ready, this function asks it for the names of its methods with `getApiInterface()`,
and then the page subscribes to the player's events. Only the 2012 and 2013 players
have that method. With the older ones the call threw an error, so the page never
received `SIZE_CLICKED`, or any other event, and could not control the player.

**Change:** if the player has no `getApiInterface()`, use a fixed list of names. Names
the player doesn't have are skipped, because the 2009 and 2010 players lack some of them.

```diff
+    // backtube: every method the 2009 to 2011 Flash players offer to the page. Older ones lack some.
+    var backtube$legacyFlashApi = (
+        "addCueRange addEventListener clearVideo cuePlaylist ... stopVideo unMute"
+    ).split(" ");
     var ytPlayerOnYouTubePlayerReady = function (playerId) {
         var playerRef = yt$player$playerReferences_[playerId];
         var player = goog$dom$getFirstElementChild(goog$dom$getElement(playerRef.target));
-        var playerId = player.getApiInterface();
-        goog$array$forEach(playerId, function (method) {
-            playerRef.api[method] = goog$bind(player[method], player);
+        // backtube: the 2009 to 2011 Flash players have no getApiInterface().
+        var methods = player.getApiInterface ? player.getApiInterface() : backtube$legacyFlashApi;
+        goog$array$forEach(methods, function (method) {
+            if (player[method]) {
+                playerRef.api[method] = goog$bind(player[method], player);
+            }
         });
```

The list holds every name the two SWFs pass to `addCallback()` or
`addExternalCallback()`. It is shortened here; the script has all of it.

In Ruffle the button also needs a style rule, which is in each layout's
`watch.html.j2`: Ruffle's `<ruffle-embed>` element isn't covered by YouTube's rule that
stretches `<embed>` and `<object>` to the size of the player.

### Let IE8 parse the script

**Where:** `yt$www$watch$videoannotation$save_()` and `yt$www$addto$addTo()`.

**Problem:** IE8 stopped with "Expected identifier" and ran none of the script, so
the Flash player didn't load. IE8 doesn't allow reserved words such as `delete` as
property names after a dot. YouTube's original has them in quotes, but restoring the
formatting changed `params["delete"]` to `params.delete`.

**Change:** put the two names back in quotes. A test checks that there are no others.

```diff
-                params.delete = 1;
+                params["delete"] = 1; // backtube: IE8 rejects params.delete
-            urlParams.private = options.privacy;
+            urlParams["private"] = options.privacy; // backtube: IE8 rejects .private
```

### Choose the player version of the embed code

**Where:** `yt$sharing$EmbedShare$initOptions_()` and `yt$sharing$EmbedShare$updateEmbedCode_()`.

**Problem:** the Share panel's embed code has no way to pick a layout's player.

**Change:** the form (`templates/_share/`) has a menu named `embed-version`. The script
puts its value in the embed URL as `version`, and updates the code when it changes.

```diff
+        share.backtubeVersion_ = options["embed-version"];
+        yt$events$listen(share.backtubeVersion_, "change", goog$bind(yt$sharing$EmbedShare$updateEmbedCode_, null, share));
...
+        if (share.backtubeVersion_) { // backtube
+            params.version = share.backtubeVersion_.value;
+        }
```

### Show button menus in full screen

**Where:** `yt$uix$Button.prototype.showMenu()` and `yt$dom$getFullScreenElement()`.

**Problem:** the HTML5 player's quality menu didn't show in full screen. An open menu is
moved to the end of `<body>`, but browsers only show what is inside the full screen
element, which is the player.

**Change:** move the menu, and the mask behind it, into the full screen element if the
button is in there. `yt$dom$getFullScreenElement()` only knew the early names of
`document.fullscreenElement`, so it now tries the current ones first.

```diff
+                var container = yt$dom$getFullScreenElement();
+                if (!container || !goog$dom$contains(container, button)) {
+                    container = document.body;
+                }
...
-                    document.body.appendChild(menu);
+                    container.appendChild(menu);
...
-                    document.body.appendChild(mask);
+                    container.appendChild(mask);
```

### Keep the port in absolute addresses

**Where:** `yt$net$ajax$send()`.

**Problem:** requests with `absoluteUrl`, such as those of the "Add to" menu and the 2012
masthead's panel, left out the port, so they failed on servers that aren't on port 80 or 443.

**Change:** use `document.location.host` instead of `hostname`.

```diff
-            url = document.location.protocol + "//" + document.location.hostname + url;
+            url = document.location.protocol + "//" + document.location.host + url;
```

### Keep the script valid for IE8

The IE8 patch above goes for any new code in this script: it must be valid ES3, so no reserved
words as property names, and no trailing commas in arrays or objects.

### Take a rating back, and close the other panel

**Where:** `yt$www$watch$actions$rate()`, `yt$www$watch$actions$like_()`, and the exported
`yt.www.watch.actions.like`, `unlike` and `addto`.

**Problem:** a rating could be changed but not removed: clicking "Like" again sent another
like, or only closed the panel below it. And the "Add to" panel opened under the one that was
already open.

**Change:** clicking the chosen button again sends `action_indifferent_video`, as the 2013
script does, and unmarks it. "Add to" closes the other panels first, like the other buttons.

## The 2013 scripts

The 2013 layout loads YouTube's scripts of May 1, 2013. Most come from `s.ytimg.com`
unchanged. These two are changed, so BackTube serves its own copies of them:

| File, in `static/site_assets/2013/` | Used by |
| --- | --- |
| `js_src/www-core-vflvRYyqy.js` | Every page but the watch page |
| `js_src/www-watch-extra-vflmh6M8X.js` | The watch page, after the small `www-watch-core` |

The originals are in `js_raw/`. The copies in `js_src/` were formatted, but still have
YouTube's short names. To list the changes:

```sh
grep -n 'backtube' static/site_assets/2013/js_src/*.js
```

- **Older Flash players** (both scripts): the same change as in the 2012 script, for the
  players without `getApiInterface()`. It is in the function that connects a player
  that is ready, `um()` or `pu()`, and in the one that waits for it, which looked for
  that method too.
- **Create the player** (`www-watch-extra`, `yu()`): YouTube's page wrote the player into
  its HTML, and this script then called `yt.player.update()` to connect to it. BackTube's
  page has no player yet, so the script calls `yt.player.embed()` instead. That also
  chooses between HTML5 and Flash.
- **Reserved words** (both scripts): put back in quotes, for IE8.
- **Player version of the embed code** (both scripts): the same change as in the 2012
  script, in the functions that read the form's options, `Ks()` or `tv()`, and that
  write the code, `Hs()` or `qv()`.
- **Button menus in full screen** (both scripts): the same change as in the 2012 script,
  in the function that picks the element to move a menu to, `zn()` or `jh()`. The menu
  is then inside the player, which takes a click as play or pause, so the menu in
  `templates/2013/html5_player_template.html.j2` has the player's class for ignoring
  them, `html5-stop-propagation`.
- **Guide items for lists** (both scripts): after adding a video, the script highlights
  "Watch later" or "Playlists" in the guide. BackTube's guide doesn't have them, which
  caused an error, so `Xr()` and `Yr()`, or `Mn()` and `Nn()`, stop if the item is missing.
