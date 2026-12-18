#!/usr/bin/env bash
# Records every word in words.js as audio/<word>.mp3 with Piper (US female voice).
# Usage: tools/make-audio.sh <piper-binary> <voice.onnx>      e.g. en_US-lessac-medium.onnx
# Needs ffmpeg. Existing files are kept; delete one to re-record it.
set -euo pipefail
PIPER=$1 MODEL=$2
cd "$(dirname "$0")/.."
# Trim silence but keep a short pad, so quiet final consonants (the t in "ant") survive.
TRIM="silenceremove=start_periods=1:start_threshold=-60dB:detection=peak:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-60dB:detection=peak:start_silence=0.06,areverse"
mkdir -p audio
node -e 'eval(require("fs").readFileSync("words.js","utf8").replace("const TOPICS","globalThis.TOPICS"));
         for (const t of TOPICS) for (const [en] of t.words) console.log(en)' |
while read -r word; do
  out="audio/${word// /-}.mp3"
  [ -f "$out" ] && continue
  echo "$word." | "$PIPER" -m "$MODEL" --length-scale 1.15 --sentence-silence 0 -f /tmp/word.$$.wav >/dev/null 2>&1
  ffmpeg -loglevel error -y -i /tmp/word.$$.wav -af "$TRIM" \
         -ac 1 -b:a 48k "$out"
  echo "$out"
done
rm -f /tmp/word.$$.wav
