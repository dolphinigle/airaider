#!/usr/bin/env bash
cd "$(dirname "$0")"; { for i in plains-a forest-a jungle-a riverlands-b savanna-b mountains-a waterside-b taiga-a tundra-a desert-a volcanic-b; do echo t-${i%-*} raw/pics/f-${i}f.png; done; echo t-marsh raw/pics/f-marsh-af.png raw/pics/f-marsh-bf.png; } | xargs -P 8 -L 1 bash -c './draw.sh $0 1672x941 "$@"'
