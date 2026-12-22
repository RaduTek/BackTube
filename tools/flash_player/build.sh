#!/bin/sh
# Rebuild a patched Flash player from the original YouTube SWF.
#
#   FFDEC="java -jar /path/to/ffdec.jar" tools/flash_player/build.sh <2009|2010|2011|2012|2013> [output.swf] [--trace-errors]
#
# Needs Java, Python 3 and JPEXS Free Flash Decompiler (tested with 26.6.0):
# https://github.com/jindrapetrik/jpexs-decompiler
set -eu

here=$(cd "$(dirname "$0")" && pwd)
version=${1:?usage: build.sh <version> [output.swf] [--trace-errors]}
shift
info=$(python3 "$here/apply_patches.py" "$version" --info)
source=$here/../../static/site_assets/${info% *}
classes=${info#* }
output=${source%.swf}-backtube.swf
case ${1:-} in
    '' | --*) ;;
    *) output=$1; shift ;;
esac
FFDEC=${FFDEC:-ffdec}

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

# $FFDEC is a command with arguments, so it is left unquoted on purpose.
$FFDEC -cli -format script:as -selectclass "$classes" -export script "$work/original" "$source"
python3 "$here/apply_patches.py" "$version" "$work/original/scripts" "$work/patched" "$@"
$FFDEC -cli -importScript "$source" "$work/player.swf" "$work/patched"

# importScript reports compile errors but still writes a file, with the classes that
# failed left as they were: check that every one of them changed.
$FFDEC -cli -format script:as -selectclass "$classes" -export script "$work/check" "$work/player.swf" > /dev/null
(cd "$work/patched" && find . -name '*.as') | while read -r class; do
    if [ ! -f "$work/check/scripts/$class" ] || cmp -s "$work/original/scripts/$class" "$work/check/scripts/$class"; then
        echo "not patched: $class" >&2
        exit 1
    fi
done

mv "$work/player.swf" "$output"
chmod 644 "$output"
echo "wrote $output"
