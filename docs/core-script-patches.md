# Changes to YouTube's core script

Both layouts load BackTube's own copy of YouTube's 2012 page script, `www-core`. This
page lists every change made to it, and why.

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

The same goes for any new code in this script: it must be valid ES3, so no reserved
words as property names, and no trailing commas in arrays or objects.
