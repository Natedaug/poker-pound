set -e
cd /home/claude/work
cp pkg/index.pre-ct3.html pkg/index.html
python3 pct3.py
sed -i 's#/^rd\[1-4\]\$/#/^rd[1-6]$/#g' pkg/index.html
python3 pct4.py
python3 pct5.py
python3 pct6.py
python3 pct7.py
python3 pct8.py
python3 pct9.py
python3 pct10.py
python3 pct12.py
python3 pct13.py
python3 pct14b.py
python3 pct15.py
python3 pct16.py
python3 pct17.py
python3 pct18.py
python3 pct19.py
python3 pct20.py
python3 pct21.py
python3 pct22.py
python3 pct23.py
python3 pct24.py
python3 pct25.py
python3 pct26.py
python3 pct27.py
python3 pct28.py
python3 pct29.py
python3 pct30.py

python3 pct14.py
python3 post31.py
