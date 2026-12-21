#!/bin/bash
# One-shot setup for a fresh workspace. Recreates the exact layout the scripts expect under /home/claude.
set -e
R=$(cd "$(dirname "$0")" && pwd)
mkdir -p /home/claude/studio3d /home/claude/vo /home/claude/aud /home/claude/kokoro /home/claude/remotion-tmp
cp -r $R/studio3d/. /home/claude/studio3d/
cp $R/vo/* /home/claude/vo/; cp $R/aud/* /home/claude/aud/; chmod +x /home/claude/aud/*.sh
cd /home/claude/kokoro
for f in kokoro-v1.0.onnx voices-v1.0.bin; do [ -s $f ] || curl -sL -o $f "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$f"; done
pip install --break-system-packages -q kokoro-onnx soundfile numpy pillow 2>&1 | tail -1
cd /home/claude/studio3d && npm install --no-audit --no-fund --silent 2>&1 | tail -2
[ -d /root/.claude/skills/cartoon-3d-short ] || git clone -q --depth 1 https://github.com/mromidev/claude-animated-shorts.git /root/.claude/skills/cartoon-3d-short
BEATS=$(find / -path "*motion-reel*/scripts/beats.py" 2>/dev/null | head -1)
echo "BEATS=$BEATS" > /home/claude/pipeline.env
ls /usr/bin/google-chrome && echo "setup ok; beats.py at $BEATS"
