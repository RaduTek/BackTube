#!/bin/sh
# Rebuild the patched 2012 Flash player from the original YouTube SWF.
#
#   FFDEC="java -jar /path/to/ffdec.jar" tools/flash_player/build.sh [output.swf] [--trace-errors]
#
# Needs Java, Python 3 and JPEXS Free Flash Decompiler (tested with 26.6.0):
# https://github.com/jindrapetrik/jpexs-decompiler
set -eu

here=$(cd "$(dirname "$0")" && pwd)
assets=$here/../../static/site_assets/2012
source=$assets/watch_as3-vfl9enKfv.swf
output=${1:-$assets/watch_as3-vfl9enKfv-backtube.swf}
[ $# -gt 0 ] && shift
FFDEC=${FFDEC:-ffdec}

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

# $FFDEC is a command with arguments, so it is left unquoted on purpose.
$FFDEC -cli -format script:as \
    -selectclass com.google.youtube.util.UrlValidator,com.google.youtube.model.Environment,com.google.utils.RequestLoader,com.google.utils.VideoStats,com.google.youtube.players.HTTPVideoPlayer,com.google.youtube.players.SeekingState \
    -export script "$work/original" "$source"
python3 "$here/apply_patches.py" "$work/original/scripts" "$work/patched" "$@"
$FFDEC -cli -importScript "$source" "$work/player.swf" "$work/patched"

# importScript reports compile errors but still writes a file: verify the result.
$FFDEC -cli -format script:as -selectclass com.google.youtube.util.UrlValidator,com.google.utils.RequestLoader \
    -export script "$work/check" "$work/player.swf" > /dev/null
grep -q 'function isOwnOrigin' "$work/check/scripts/com/google/youtube/util/UrlValidator.as"
grep -q 'isOwnOrigin' "$work/check/scripts/com/google/utils/RequestLoader.as"

mv "$work/player.swf" "$output"
chmod 644 "$output"
echo "wrote $output"
