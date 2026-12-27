#!/usr/bin/env bash
# the final concept pictures, two takes a country, eight at once
cd "$(dirname "$0")"; for c in plains forest riverlands savanna hills mountains waterside marsh taiga tundra desert volcanic; do for t in a b; do echo f-$c-$t raw/earth/f-$c.png; done; done | xargs -P 8 -L 1 bash -c './draw.sh $0 1672x941 $1'; echo all
