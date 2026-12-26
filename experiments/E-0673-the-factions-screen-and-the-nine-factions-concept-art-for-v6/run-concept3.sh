# round 12, on Codex, 1536 x 1024 (agreed with the designer, D-1103 points 2671, 2673)
cd "$(dirname "$0")"; B=$(ls ../E-0667*/raw/pics/band.png)
for k in p q; do ./draw.sh bar-$k 1536x1024 raw/pics/plan-bar-p.png raw/pics/bar-c.png "$B" & done; wait
