#!/usr/bin/env python3
"""Builds pkg/lab3d/town.{html,css,js} from lab-src/. Run: python3 lab-src/build_lab.py"""
import glob,hashlib,os,sys
R=os.path.dirname(os.path.abspath(__file__));O=os.path.join(os.path.dirname(R),'pkg','lab3d')
js=''.join(open(f).read() for f in sorted(glob.glob(R+'/js/*.js')))
css=open(R+'/style.css').read()
v=hashlib.md5((js+css).encode()).hexdigest()[:8]
open(O+'/town.js','w').write(js);open(O+'/town.css','w').write(css)
open(O+'/town.html','w').write(open(R+'/shell.html').read().replace('@V@',v))
print('lab built',v,len(js)//1024,'KB js')
