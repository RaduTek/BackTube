# Development

[Installation](installation.md#standalone) explains how to run BackTube without Docker.

## Tests

```sh
pip install pytest mongomock
pytest
```

## Flash players

The `static/site_assets/<year>/watch_as3-*-backtube.swf` files are YouTube's SWFs of
the same name, patched to accept streams from the server that hosts them, to send
no statistics to YouTube, and to seek correctly in Ruffle. To rebuild one, install
Java and [JPEXS](https://github.com/jindrapetrik/jpexs-decompiler), then run:

```sh
FFDEC="java -jar /path/to/ffdec.jar" tools/flash_player/build.sh 2012
```

[Patching YouTube's Flash players](flash-player-patches.md) explains each patch and
how to patch other player versions.

## YouTube's page script

The layouts up to 2012 use a readable copy of YouTube's 2012 core script,
`static/site_assets/2012/js_src/www-core-vflWYkZkj.js`, with a few changes. The 2013
layout has YouTube's scripts of May 2013; the two that are changed are in
`static/site_assets/2013/js_src/`, and the others load from YouTube.
[Changes to YouTube's core script](core-script-patches.md) lists them.

## Layout screenshots

[Layout screenshots](layout-screenshots.md) lists the pages shown in the version switchers,
and explains how to take their screenshots again.
