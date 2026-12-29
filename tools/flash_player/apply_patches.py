"""Apply BackTube's edits to the decompiled classes of a watch-page player.

    python apply_patches.py <version> <decompiled scripts dir> <output scripts dir> [--trace-errors]
    python apply_patches.py <version> --info    # SWF path and class names, for build.sh

Writes only the changed classes, ready for JPEXS ``-importScript`` (see build.sh).
Every edit must match exactly once, so a different player build fails loudly
instead of being patched halfway.
"""

import argparse
from pathlib import Path

URL_VALIDATOR = 'com/google/youtube/util/UrlValidator.as'
ENVIRONMENT = 'com/google/youtube/model/Environment.as'
YOUTUBE_ENVIRONMENT = 'com/google/youtube/model/YouTubeEnvironment.as'
REQUEST_LOADER = 'com/google/utils/RequestLoader.as'
VIDEO_STATS = 'com/google/utils/VideoStats.as'
HTTP_PLAYER = 'com/google/youtube/players/HTTPVideoPlayer.as'
SEEKING_STATE = 'com/google/youtube/players/SeekingState.as'
BASE_STATE = 'com/google/youtube/players/BasePlayerState.as'
PLAYER_FACTORY = 'com/google/youtube/players/PlayerFactory.as'
REQUEST_LOADER_2013 = 'com/google/youtube/util/RequestLoader.as'
VIDEO_STATS_V2 = 'com/google/utils/VideoStatsVersion2.as'
STREAMING_STATS = 'com/google/youtube/util/StreamingStats.as'
VIDEO_APPLICATION = 'com/google/youtube/application/VideoApplication.as'

Edits = list[tuple[str, str]]

# --- Shared by several versions -------------------------------------------------------

OWN_ORIGIN_FIELD = (
    '''   public class UrlValidator
   {
''',
    '''   public class UrlValidator
   {
      protected static var ownOrigin:String = "";
''',
)

OWN_ORIGIN_METHODS = '''      public static function trustOriginOf(param1:String) : void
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

'''


def trust_own_origin(old: str, new: str) -> Edits:
    """Also accept the exact origin (scheme, host and port) the SWF was loaded from.

    The player only accepts stream, base and module URLs on Google hosts. ``old`` and
    ``new`` are the last line of ``isTrustedDomain()``, which ends differently in each version.
    """

    signature = '''      public static function isTrustedDomain(param1:String) : Boolean
'''
    return [OWN_ORIGIN_FIELD, (signature, OWN_ORIGIN_METHODS + signature), (old, new)]


# The environment gets the SWF's LoaderInfo before it reads any flashvar.
LEARN_OWN_ORIGIN: Edits = [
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
]

# Background requests (logging, error reports) must not leave BackTube.
IMPORT_URL_VALIDATOR = (
    '''package com.google.utils
{
''',
    '''package com.google.utils
{
   import com.google.youtube.util.UrlValidator;
''',
)
GUARD_SEND = (
    '''            sendToURL(request);
''',
    '''            if(UrlValidator.isOwnOrigin(request.url))
            {
               sendToURL(request);
            }
''',
)
GUARD_LOAD = (
    '''            loader.load(request);
''',
    '''            if(UrlValidator.isOwnOrigin(request.url))
            {
               loader.load(request);
            }
''',
)

# View statistics go to a hard-coded http://s.youtube.com/s.
NO_STATS: Edits = [
    (
        '''         loader.load(param1);
''',
        '',
    ),
]

# NetStream.close() does nothing in Ruffle: pause, or the old stream plays on.
PAUSE_BEFORE_CLOSE = (
    '''            this.streamValue.close();
''',
    '''            this.streamValue.pause();
            this.streamValue.close();
''',
)
# Start every URL on a new NetStream. Calling play() again on one that is still
# downloading mixes both downloads in Ruffle.
NEW_STREAM = (
    '''            if(this.streamValue)
            {
               this.playStream();
''',
    '''            if(this.streamValue)
            {
               this.connectStream();
''',
)
NEW_STREAM_TIME_LOCK = (
    '''               this.streamTimeLock = this.streamValue.time;
               this.playStream();
''',
    '''               this.connectStream();
''',
)

# JPEXS can't compile a NaN default; the constructor only tests isNaN().
NAN_DEFAULT = ('param2:Number = NaN', 'param2:* = undefined')
# When a seek needs a new request, don't request the old URL again first.
RESET_ONLY = (
    '''                  videoPlayer.resetStream();
''',
    '''                  videoPlayer.resetStream(false);
''',
)
# Ruffle sends Buffer.Full for every chunk it downloads. One that arrives between a seek
# and its Seek.Notify made the player take the seek for finished, and never request the
# new position. Remember which stream is seeking, and ignore its Buffer.Full until then.
# Every request gets a new NetStream (see NEW_STREAM), so the mark never outlives it.
SEEKING_STREAM_FIELD = (
    '''   public class BasePlayerState implements IPlayerState
   {
''',
    '''   public class BasePlayerState implements IPlayerState
   {
      public static var seekingStream:Object;
''',
)
MARK_SEEKING_STREAM = (
    '''         if(_loc3_.isMp4 || _loc3_.requiresTimeOffset)
''',
    '''         seekingStream = this.videoPlayerValue.stream;
         if(_loc3_.isMp4 || _loc3_.requiresTimeOffset)
''',
)
WAIT_FOR_SEEK = (
    '''         switch(param1.info.code)
         {
            case "NetConnection.Connect.Success":
''',
    '''         if(BasePlayerState.seekingStream && param1.target == BasePlayerState.seekingStream)
         {
            switch(param1.info.code)
            {
               case "NetStream.Buffer.Full":
                  return;
               case "NetStream.Seek.Notify":
               case "NetStream.Seek.InvalidTime":
               case "NetStream.Seek.Failed":
               case "NetStream.Play.Stop":
                  BasePlayerState.seekingStream = null;
            }
         }
         switch(param1.info.code)
         {
            case "NetConnection.Connect.Success":
''',
)

# The F key toggles full screen, as it already does in 2012 and 2013.
# 2009 handles its keys when they are released. This one gets a KEY_DOWN handler, as in the
# later versions: with KEY_UP, letting go of Ctrl first would make Ctrl+F count as F.
FULLSCREEN_KEY_2009: Edits = [
    (
        '''            stage.addEventListener(KeyboardEvent.KEY_UP,this.onKeyUp,false,0,true);
''',
        '''            stage.addEventListener(KeyboardEvent.KEY_UP,this.onKeyUp,false,0,true);
            stage.addEventListener(KeyboardEvent.KEY_DOWN,this.onKeyDown,false,0,true);
''',
    ),
    (
        '''            stage.removeEventListener(KeyboardEvent.KEY_UP,this.onKeyUp);
''',
        '''            stage.removeEventListener(KeyboardEvent.KEY_UP,this.onKeyUp);
            stage.removeEventListener(KeyboardEvent.KEY_DOWN,this.onKeyDown);
''',
    ),
    (
        '''      protected function onKeyUp(param1:KeyboardEvent) : void
''',
        '''      protected function onKeyDown(param1:KeyboardEvent) : void
      {
         if(param1.keyCode == 70 && !param1.ctrlKey && !param1.altKey && !this.keyboardControlsIgnored)
         {
            this.onFullscreen(null);
         }
      }
      
      protected function onKeyUp(param1:KeyboardEvent) : void
''',
    ),
]
# As NAN_DEFAULT, for the class above: addCueRange() only uses the argument after an isNaN() test.
NAN_DEFAULT_CUE_RANGE = ('param4:Number = NaN', 'param4:* = undefined')
FULLSCREEN_KEY_2010: Edits = [
    NAN_DEFAULT_CUE_RANGE,
    (
        '''               this.seekVideo(this.videoPlayer.getDuration(),true);
               break;
            default:
''',
        '''               this.seekVideo(this.videoPlayer.getDuration(),true);
               break;
            case 70:
               if(!param1.ctrlKey && !param1.altKey)
               {
                  this.onFullscreen(null);
               }
               break;
            default:
''',
    ),
]
# onKeyDown() already ignores keys pressed with Ctrl or Alt in this version.
FULLSCREEN_KEY_2011: Edits = [
    NAN_DEFAULT_CUE_RANGE,
    (
        '''               this.seekVideo(this.videoPlayer.getDuration(),true);
               break;
            default:
''',
        '''               this.seekVideo(this.videoPlayer.getDuration(),true);
               break;
            case 70:
               this.onFullScreen(null);
               break;
            default:
''',
    ),
]

# 2009: send the authkey argument along with get_video_info, as the later versions do.
SEND_AUTHKEY: Edits = [
    (
        '''      public var eurl:String = "";
''',
        '''      public var eurl:String = "";
      public var authKey:String = "";
''',
    ),
    (
        '''            this.interfaceLanguage = param1.hl;
         }
''',
        '''            this.interfaceLanguage = param1.hl;
         }
         if(param1.authkey)
         {
            this.authKey = param1.authkey;
         }
''',
    ),
    (
        '''            _loc3_.hl = this.interfaceLanguage;
         }
''',
        '''            _loc3_.hl = this.interfaceLanguage;
         }
         if(this.authKey)
         {
            _loc3_.authkey = this.authKey;
         }
''',
    ),
]

# 2009 and 2010: every stream restarts its clock at zero, not only MP4 ones.
SEEK_FROM_START = (
    '''         if(_loc3_.isMp4)
         {
            this.videoPlayerValue.stream.seek(param1 - _loc3_.startSeconds);
         }
         else
         {
            this.videoPlayerValue.stream.seek(param1);
         }
''',
    '''         seekingStream = this.videoPlayerValue.stream;
         this.videoPlayerValue.stream.seek(param1 - _loc3_.startSeconds);
''',
)


def also_own_origin(function: str, regexp: str) -> tuple[str, str]:
    """2013: one function per kind of URL, instead of isTrustedDomain()."""

    head = f'''      public static function {function}(param1:String) : Boolean
      {{
'''
    line = f'         return testRegExp({regexp},param1)'
    return head + line + ';', head + line + ' || isOwnOrigin(param1);'


# --- Versions -----------------------------------------------------------------------

# version -> (original SWF, relative to static/site_assets, {class file: edits})
VERSIONS: dict[str, tuple[str, dict[str, Edits]]] = {
    '2009': ('2009/watch_as3-vfl138567.swf', {
        URL_VALIDATOR: trust_own_origin(
            '''"google.org","corp.google.com"];
         return isSubdomain(param1,_loc2_);''',
            '''"google.org","corp.google.com"];
         return isSubdomain(param1,_loc2_) || isOwnOrigin(param1);''',
        ),
        ENVIRONMENT: LEARN_OWN_ORIGIN,
        YOUTUBE_ENVIRONMENT: SEND_AUTHKEY,
        # VideoStats sends through RequestLoader in this version.
        REQUEST_LOADER: [IMPORT_URL_VALIDATOR, GUARD_LOAD],
        HTTP_PLAYER: [
            PAUSE_BEFORE_CLOSE,
            NEW_STREAM,
            WAIT_FOR_SEEK,
            # Don't report each play to /get_video. No argument turns this off.
            (
                '''         if(this.videoData.isPlaybackLoggable())
         {
            dispatchEvent(new LogEvent(LogEvent.PLAYBACK,LogEvent.PLAYBACK));
         }
''',
                '',
            ),
            # As in 2010, only MP4 streams were expected to restart their clock at zero.
            # Also don't add the start time to the time being sought, which includes it.
            (
                '''            _loc1_ = SeekingState(this.state).seekTime;
         }
         if(Boolean(this.videoData) && this.videoData.isMp4)
''',
                '''            _loc1_ = SeekingState(this.state).seekTime;
         }
         else if(this.videoData)
''',
            ),
        ],
        BASE_STATE: [SEEKING_STREAM_FIELD, SEEK_FROM_START],
        SEEKING_STATE: [
            NAN_DEFAULT,
            # When a seek needs a new request, don't request the old URL again first.
            # resetStream() can't be told not to here, but play() starts a new stream.
            (
                '''                  videoPlayer.resetStream();
                  return this.play(videoPlayer.getVideoData());
''',
                '''                  return this.play(videoPlayer.getVideoData());
''',
            ),
        ],
        VIDEO_APPLICATION: FULLSCREEN_KEY_2009,
    }),
    '2010': ('2010/watch_as3-vfl5PVWS5.swf', {
        URL_VALIDATOR: trust_own_origin(
            '''"video.google.com","corp.google.com"];
         return isSubdomain(param1,_loc2_);''',
            '''"video.google.com","corp.google.com"];
         return isSubdomain(param1,_loc2_) || isOwnOrigin(param1);''',
        ),
        ENVIRONMENT: LEARN_OWN_ORIGIN,
        # VideoStats sends through RequestLoader in this version.
        REQUEST_LOADER: [IMPORT_URL_VALIDATOR, GUARD_LOAD],
        HTTP_PLAYER: [
            PAUSE_BEFORE_CLOSE,
            NEW_STREAM,
            WAIT_FOR_SEEK,
            # Don't report each play to /get_video. This version looks for a misspelt
            # not_get_video_log argument, which can't be used: YouTube's page script
            # writes arguments into HTML, where "&not_" turns into a "\u00ac" sign.
            (
                '''         if(videoData.isPlaybackLoggable())
         {
            dispatchEvent(new LogEvent(LogEvent.PLAYBACK,LogEvent.PLAYBACK));
         }
''',
                '',
            ),
            # This version doesn't know requiresTimeOffset, and expects only MP4
            # streams to restart their clock at zero. BackTube's FLVs do too.
            (
                '''            if(videoData.isMp4)
            {
               _loc1_ += videoData.startSeconds;
            }
''',
                '''            _loc1_ += videoData.startSeconds;
''',
            ),
        ],
        BASE_STATE: [SEEKING_STREAM_FIELD, SEEK_FROM_START],
        SEEKING_STATE: [NAN_DEFAULT, RESET_ONLY],
        VIDEO_APPLICATION: FULLSCREEN_KEY_2010,
    }),
    '2011': ('2011/watch_as3-vflYi8Mkr.swf', {
        URL_VALIDATOR: trust_own_origin(
            '''"edgesuite.net"];
         return isSubdomain(param1,_loc2_);''',
            '''"edgesuite.net"];
         return isSubdomain(param1,_loc2_) || isOwnOrigin(param1);''',
        ),
        ENVIRONMENT: LEARN_OWN_ORIGIN,
        REQUEST_LOADER: [IMPORT_URL_VALIDATOR, GUARD_SEND, GUARD_LOAD],
        VIDEO_STATS: NO_STATS,
        HTTP_PLAYER: [PAUSE_BEFORE_CLOSE, NEW_STREAM, WAIT_FOR_SEEK],
        BASE_STATE: [SEEKING_STREAM_FIELD, MARK_SEEKING_STREAM],
        SEEKING_STATE: [NAN_DEFAULT, RESET_ONLY],
        VIDEO_APPLICATION: FULLSCREEN_KEY_2011,
    }),
    '2012': ('2012/watch_as3-vfl9enKfv.swf', {
        URL_VALIDATOR: trust_own_origin(
            'return isSubdomain(param1,_loc2_) || isEmbedLoadingDomain(param1);',
            'return isSubdomain(param1,_loc2_) || isEmbedLoadingDomain(param1) || isOwnOrigin(param1);',
        ),
        ENVIRONMENT: LEARN_OWN_ORIGIN,
        REQUEST_LOADER: [IMPORT_URL_VALIDATOR, GUARD_SEND, GUARD_LOAD],
        VIDEO_STATS: NO_STATS,
        HTTP_PLAYER: [PAUSE_BEFORE_CLOSE, NEW_STREAM_TIME_LOCK, WAIT_FOR_SEEK],
        BASE_STATE: [SEEKING_STREAM_FIELD, MARK_SEEKING_STREAM],
        SEEKING_STATE: [NAN_DEFAULT, RESET_ONLY],
    }),
    # Archived as player-vfl2bX4Ds/watch_as3.swf
    '2013': ('2013/watch_as3-vfl2bX4Ds.swf', {
        URL_VALIDATOR: [
            OWN_ORIGIN_FIELD,
            (
                '''      public static function isTrustedLink(param1:String) : Boolean
''',
                OWN_ORIGIN_METHODS + '''      public static function isTrustedLink(param1:String) : Boolean
''',
            ),
            also_own_origin('isTrustedStreamUrl', 'TRUSTED_STREAM_REGEXP'),
            also_own_origin('isTrustedLoaderUrl', 'TRUSTED_LOADER_REGEXP'),
            (
                'return testRegExp(TRUSTED_IMAGE_REGEXP,param1);',
                'return testRegExp(TRUSTED_IMAGE_REGEXP,param1) || isOwnOrigin(param1);',
            ),
            (
                'return testRegExp(_loc3_,param1);',
                'return testRegExp(_loc3_,param1) || isOwnOrigin(param1) && param1.split("?")[0].substr(-4) == ".swf";',
            ),
            (
                '''         TRUSTED_BASE_REGEXP.lastIndex = 0;
''',
                '''         if(isOwnOrigin(param1))
         {
            return getOrigin(param1) + "/";
         }
         TRUSTED_BASE_REGEXP.lastIndex = 0;
''',
            ),
        ],
        ENVIRONMENT: LEARN_OWN_ORIGIN,
        # Moved to UrlValidator's package, so it needs no import.
        REQUEST_LOADER_2013: [GUARD_SEND, GUARD_LOAD],
        VIDEO_STATS: NO_STATS,
        VIDEO_STATS_V2: NO_STATS,
        STREAMING_STATS: [
            (
                '''         loader.load(_loc3_);
''',
                '',
            ),
        ],
        HTTP_PLAYER: [PAUSE_BEFORE_CLOSE, NEW_STREAM_TIME_LOCK, WAIT_FOR_SEEK],
        BASE_STATE: [SEEKING_STREAM_FIELD, MARK_SEEKING_STREAM],
        SEEKING_STATE: [
            NAN_DEFAULT,
            # play() below makes the request; don't make it twice.
            (
                '''                  videoPlayer.initiatePlayback();
''',
                '''                  videoPlayer.resetStream(false);
''',
            ),
        ],
        # No "tag streaming" (see docs): the experiment that turned it off in 2012 is gone.
        PLAYER_FACTORY: [
            (
                'AppendBytesNetStream.isStreamingAvailable() && param2.autoQuality && !param1.partnerId;',
                'false;',
            ),
        ],
    }),
}

# Debug builds of 2011 and 2012 only: errors the player swallows (and would report to
# YouTube). 2013 traces them already, and 2009 and 2010 have no such handler.
TRACE_ERRORS_IN = ('2011', '2012')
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
    parser.add_argument('version', choices=VERSIONS)
    parser.add_argument('source', type=Path, nargs='?')
    parser.add_argument('output', type=Path, nargs='?')
    parser.add_argument('--trace-errors', action='store_true')
    parser.add_argument('--info', action='store_true')
    args = parser.parse_args()

    swf, classes = VERSIONS[args.version]
    if args.info:
        print(swf, ','.join(name.removesuffix('.as').replace('/', '.') for name in classes))
        return
    if not args.source or not args.output:
        parser.error('source and output directories are required')

    for name, edits in classes.items():
        edits = list(edits)
        if args.trace_errors and args.version in TRACE_ERRORS_IN and name == TRACE_ERRORS[0]:
            edits.append(TRACE_ERRORS[1:])
        text = (args.source / name).read_text('utf-8').replace('\r\n', '\n')
        target = args.output / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(patch(text, edits, name), 'utf-8')
        print(f'patched {name}')


if __name__ == '__main__':
    main()
