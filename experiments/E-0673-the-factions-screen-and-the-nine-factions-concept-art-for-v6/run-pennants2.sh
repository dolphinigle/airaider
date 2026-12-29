#!/usr/bin/env bash
cd "$(dirname "$0")"; B=$(ls ../E-0691-*/raw/pics/banners9.png)
./draw.sh pen-closed-2 1024x1536 raw/pics/ref-pen-closed.png "$B" & ./draw.sh pen-open-2 1024x1536 raw/pics/ref-pen-open.png "$B" & wait
