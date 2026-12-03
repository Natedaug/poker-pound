"""Shared helper for the pct patch scripts (reconstructed 2026-12-03 after the original was lost; verified by rebuilding pkg/ byte-for-byte)."""
import os
ROOT = os.path.dirname(os.path.abspath(__file__))
P = os.path.join(ROOT, 'pkg', 'index.html')
class Doc:
    def __init__(self, path=P):
        self.path = path
        self.t = open(path, encoding='utf-8').read()
    def save(self):
        open(self.path, 'w', encoding='utf-8').write(self.t)
