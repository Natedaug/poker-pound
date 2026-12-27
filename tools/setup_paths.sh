#!/bin/bash
# Older scripts hard-code /home/claude/work. Point that path at this checkout (CI and fresh machines).
HERE="$(cd "$(dirname "$0")/.." && pwd)"
if [ "$HERE" != "/home/claude/work" ] && [ ! -e /home/claude/work ]; then
  # GitHub's machines do not let the normal user create folders in /home, so ask with sudo there
  mkdir -p /home/claude 2>/dev/null || { sudo mkdir -p /home/claude && sudo chown "$(id -u)" /home/claude; }
  ln -s "$HERE" /home/claude/work
fi
