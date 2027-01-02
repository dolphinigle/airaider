#!/bin/bash
# round 4 (points 4514, 4515): sign, five people, icons, all in the hand of the accepted party sheet
cd "$(dirname "$0")"; export SQ="Square 1:1, 1024x1024 or the nearest size the tool allows." LA="Wide landscape 3:2, 1536x1024 or the nearest size the tool allows."
printf '%s\n' sign-party five-1 five-2 icon-party-sword icon-party-hero icon-party-woman | xargs -P ${P:-6} -I{} bash -c 'case {} in icon*) SHAPE="$SQ" ./draw.sh {} raw/party.png;; sign*) SHAPE="$LA" TR="Set transparent_background true." ./draw.sh {} raw/party.png raw/logo-sign-2.png;; *) SHAPE="$LA" ./draw.sh {} raw/party.png;; esac' >> raw/go5.log 2>&1
