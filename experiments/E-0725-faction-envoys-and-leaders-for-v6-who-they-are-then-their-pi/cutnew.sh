#!/usr/bin/env bash
# cut every sheet drawn since its last cut, then line up its two work pictures (align.py), rebuild the page
cd "$(dirname "$0")"; n=(); for f in raw/pics/sheet-*-*man[0-9].png; do i=${f##*/sheet-}; i=${i%.png}; [[ raw/sprites/$i-idle.png -nt $f ]] || n+=("$i"); done
(( ${#n[@]} )) && python3 cutsheets.py "${n[@]}" | cut -c1-60; (( ${#n[@]} )) && python3 align.py "${n[@]}"; python3 envoys.py | tail -1; ls raw/envoys/sp-*[0-9].webp | wc -l
