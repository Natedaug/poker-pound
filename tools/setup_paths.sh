#!/bin/bash
# Older scripts hard-code /home/claude/work. Point that path at this checkout (CI and fresh machines).
HERE="$(cd "$(dirname "$0")/.." && pwd)"
if [ "$HERE" != "/home/claude/work" ] && [ ! -e /home/claude/work ]; then
  mkdir -p /home/claude && ln -s "$HERE" /home/claude/work
fi
