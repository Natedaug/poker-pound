import os,re,glob
R=os.path.dirname(os.path.abspath(__file__))
# ---- ct104 (round 14), lab half: Vega is replaced by Wildman in the Neon Bay and Sovereign City scenes (NPC name + emoji). Idempotent; runs after the lab build. ----
n=0
for f in sorted(glob.glob(os.path.join(R,'pkg','lab3d','*.json'))):
    t=open(f,encoding='utf-8').read()
    if 'Vega' not in t:continue
    u=re.sub(r'("n"\s*:\s*)"Vega"(\s*,\s*"e"\s*:\s*)"(?:\U0001F483|\\ud83d\\udc83)"',lambda m:m.group(1)+'"Wildman"'+m.group(2)+('"\\ud83d\\udc74"' if '\\ud83d' in m.group(0) else '"\U0001F474"'),t)
    u=re.sub(r'("n"\s*:\s*)"Vega"',r'\1"Wildman"',u)
    if u!=t:open(f,'w',encoding='utf-8').write(u);n+=1
print('pct104b: Vega -> Wildman in %d lab scene files'%n)
