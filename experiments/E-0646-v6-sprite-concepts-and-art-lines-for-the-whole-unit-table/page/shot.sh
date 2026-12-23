cd /mnt/work/airaider-splash/pages/pose6/pub
(timeout 40 python3 -m http.server 8792 >/dev/null 2>&1 &); sleep 1; C=$(command -v google-chrome chromium chromium-browser | head -1)
timeout 40 nice $C --headless=new --no-sandbox --disable-gpu --hide-scrollbars --window-size=1300,${2:-3600} --virtual-time-budget=6000 --screenshot=../a.png http://localhost:8792/${1:-index.html} >/dev/null 2>&1
ls -la ../a.png
