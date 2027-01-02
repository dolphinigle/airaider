#!/bin/bash
# ./quiet.sh stop    all writing of point 4339 rests, nothing paid is lost; comes back when the last call has ended (up to about five minutes)
# ./quiet.sh start   it goes on where it was
cd "$(dirname "$0")"; X=$(realpath ../E-0754*); on() { systemctl --user is-active -q $1; }
run() { u=$1; d=$2; shift 2; on $u && return; systemctl --user reset-failed $u 2>/dev/null; systemd-run --user --unit=$u --nice=19 -p CPUWeight=10 --working-directory="$d" bash -c "$*"; }
if [ "$1" = stop ]; then
  touch raw/g5/STOP raw/g4s/STOP  # talk.py starts no new call and lets the running ones end
  pgrep -f '^python3 -u talk.py g4s' > /dev/null || systemctl --user stop airaider-lines-shout 2>/dev/null  # it still waits for the expressions: nothing is under way
  systemctl --user stop airaider-expr 2>/dev/null  # at most four Haiku calls are asked again, about a cent
  while on airaider-lines-all || on airaider-lines-shout; do sleep 2; done; echo "all is quiet $(date +%H:%M)"
elif [ "$1" = start ]; then
  rm -f raw/g5/STOP raw/g4s/STOP raw/groups.log
  run airaider-expr "$X" 'python3 -u expr.py run --lanes 4 >> raw/expr-g4.log 2>&1'
  [ -e raw/g5.ok ] || run airaider-lines-all "$PWD" 'exec bash groups.sh'
  grep -qs '^== done [0-9:]* short' raw/g4s.log || run airaider-lines-shout "$PWD" 'while systemctl --user is-active -q airaider-expr; do sleep 20; done; python3 -u talk.py g4s shout --lanes 4 >> raw/g4s.log 2>&1'
  systemctl --user list-units 'airaider-lines*' airaider-expr.service --no-legend
else echo "stop or start"; fi
