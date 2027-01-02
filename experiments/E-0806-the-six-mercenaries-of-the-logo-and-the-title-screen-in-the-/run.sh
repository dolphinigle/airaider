#!/usr/bin/env bash
# the splashes, two at a time, each with the picture of the person attached; then Haiku's look
cd "$(dirname "$0")"
printf '%s\n' orc-man~two-handed-heavy-7:orc westerner-man~single-weapon-7:hero wolfkin-man~two-handed-heavy-9:wolfkin elf-woman~bow-7:elf southerner-woman~artistry-7:dancer wolfkin-man~single-weapon-7:title-wolfkin |
  xargs -P 2 -I{} bash -c 'x={}; nice -n 19 ./draw.sh "${x%%:*}" "raw/ref/${x##*:}.png"'
