"""Apply BackTube's edits to the decompiled classes of the 2012 watch-page player.

    python apply_patches.py <decompiled scripts dir> <output scripts dir> [--trace-errors]

Writes only the changed classes, ready for JPEXS ``-importScript`` (see build.sh).
Every edit must match exactly once, so a different player build fails loudly
instead of being patched halfway.
"""

import argparse
from pathlib import Path

URL_VALIDATOR = 'com/google/youtube/util/UrlValidator.as'
ENVIRONMENT = 'com/google/youtube/model/Environment.as'
REQUEST_LOADER = 'com/google/utils/RequestLoader.as'
VIDEO_STATS = 'com/google/utils/VideoStats.as'
HTTP_PLAYER = 'com/google/youtube/players/HTTPVideoPlayer.as'
SEEKING_STATE = 'com/google/youtube/players/SeekingState.as'

# class file -> [(old, new), ...]
EDITS: dict[str, list[tuple[str, str]]] = {
    # The player only accepts stream, base and module URLs on Google hosts. Also
    # accept the exact origin (scheme, host and port) the SWF was loaded from.
    URL_VALIDATOR: [
        (
            '''   public class UrlValidator
   {
''',
            '''   public class UrlValidator
   {
      protected static var ownOrigin:String = "";
''',
        ),
        (
            '''      public static function isTrustedDomain(param1:String) : Boolean
''',
            '''      public static function trustOriginOf(param1:String) : void
      {
         ownOrigin = getOrigin(param1);
      }

      public static function isOwnOrigin(param1:String) : Boolean
      {
         return ownOrigin != "" && getOrigin(param1) == ownOrigin;
      }

      protected static function getOrigin(param1:String) : String
      {
         var _loc2_:Array = param1 ? param1.match(new RegExp("^https?:\\\\/\\\\/[^\\\\/\\\\?\\\\#]+","i")) : null;
         return _loc2_ ? String(_loc2_[0]).toLowerCase() : "";
      }

      public static function isTrustedDomain(param1:String) : Boolean
''',
        ),
        (
            'return isSubdomain(param1,_loc2_) || isEmbedLoadingDomain(param1);',
            'return isSubdomain(param1,_loc2_) || isEmbedLoadingDomain(param1) || isOwnOrigin(param1);',
        ),
    ],
    # The environment gets the SWF's LoaderInfo before it reads any flashvar.
    ENVIRONMENT: [
        (
            '''   import com.google.youtube.event.ExternalEvent;
''',
            '''   import com.google.youtube.event.ExternalEvent;
   import com.google.youtube.util.UrlValidator;
''',
        ),
        (
            '''            this.contextValue = param1;
''',
            '''            this.contextValue = param1;
            UrlValidator.trustOriginOf(param1.url);
''',
        ),
    ],
    # Background requests (logging, error reports) must not leave BackTube.
    REQUEST_LOADER: [
        (
            '''package com.google.utils
{
''',
            '''package com.google.utils
{
   import com.google.youtube.util.UrlValidator;
''',
        ),
        (
            '''            sendToURL(request);
''',
            '''            if(UrlValidator.isOwnOrigin(request.url))
            {
               sendToURL(request);
            }
''',
        ),
        (
            '''            loader.load(request);
''',
            '''            if(UrlValidator.isOwnOrigin(request.url))
            {
               loader.load(request);
            }
''',
        ),
    ],
    # View statistics go to a hard-coded http://s.youtube.com/s.
    VIDEO_STATS: [
        (
            '''         loader.load(param1);
''',
            '',
        ),
    ],
    HTTP_PLAYER: [
        # NetStream.close() does nothing in Ruffle: pause, or the old stream plays on.
        (
            '''            this.streamValue.close();
''',
            '''            this.streamValue.pause();
            this.streamValue.close();
''',
        ),
        # Start every URL on a new NetStream. Calling play() again on one that is
        # still downloading mixes both downloads in Ruffle.
        (
            '''               this.streamTimeLock = this.streamValue.time;
               this.playStream();
''',
            '''               this.connectStream();
''',
        ),
    ],
    # When a seek needs a new request, don't request the old URL again first.
    SEEKING_STATE: [
        # JPEXS can't compile a NaN default; the constructor only tests isNaN().
        ('param2:Number = NaN', 'param2:* = undefined'),
        (
            '''                  videoPlayer.resetStream();
''',
            '''                  videoPlayer.resetStream(false);
''',
        ),
    ],
}

# Debug builds only: errors the player swallows (and would report to YouTube).
TRACE_ERRORS = (
    ENVIRONMENT,
    '''      public function handleError(param1:Error, param2:RequestVariables = null) : void
      {
''',
    '''      public function handleError(param1:Error, param2:RequestVariables = null) : void
      {
         trace("PLAYER ERROR " + param1 + "\\n" + param1.getStackTrace());
''',
)


def patch(source: str, edits: list[tuple[str, str]], name: str) -> str:
    for old, new in edits:
        if source.count(old) != 1:
            raise SystemExit(f'{name}: expected exactly one match for:\n{old}')
        source = source.replace(old, new)
    return source


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--trace-errors', action='store_true')
    args = parser.parse_args()

    for name, edits in EDITS.items():
        edits = list(edits)
        if args.trace_errors and name == TRACE_ERRORS[0]:
            edits.append(TRACE_ERRORS[1:])
        text = (args.source / name).read_text('utf-8').replace('\r\n', '\n')
        target = args.output / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(patch(text, edits, name), 'utf-8')
        print(f'patched {name}')


if __name__ == '__main__':
    main()
