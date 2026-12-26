# round 8, on Codex, four at a time; bar-d2 is a second try of bar-d
cd "$(dirname "$0")"; I=../../docs/img/concept-art/paper/icons-on-paper.jpg; cp prompts/bar-d.txt prompts/bar-d2.txt
./draw.sh bar-d 1536x1024 raw/pics/plan-bar-d.png raw/pics/bar-c.png & ./draw.sh bar-d2 1536x1024 raw/pics/plan-bar-d.png raw/pics/bar-c.png & ./draw.sh bar-e 1536x1024 raw/pics/plan-bar-e.png raw/pics/bar-c.png & wait
