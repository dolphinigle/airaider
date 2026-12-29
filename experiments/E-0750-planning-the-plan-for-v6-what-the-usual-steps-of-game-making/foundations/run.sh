#!/usr/bin/env bash
# Builds and runs the sketch, then tries six things the compiler must refuse. DOTNET = a .NET 10 SDK's dotnet; OUT = a folder for what is built.
set -uo pipefail; cd "$(dirname "$0")"; : "${DOTNET:?}" "${OUT:?}"
if [ "${1:-}" != refusals ]; then "$DOTNET" run --project Try -c Release --artifacts-path "$OUT/art" || echo "THE SKETCH FAILED"; fi
refuse() { # name, file, code, error wanted, [reference to add]
  rm -rf "$OUT/no-$1"; mkdir -p "$OUT/no-$1"; cp -r Directory.Build.props [A-Z]*/ "$OUT/no-$1/"
  printf "%s\n" "$3" > "$OUT/no-$1/$2"
  [ -n "${5:-}" ] && sed -i "s#</ItemGroup>#<ProjectReference Include=\"$5\" /></ItemGroup>#" "$OUT/no-$1/$(dirname "$2")/$(dirname "$2").csproj"
  local said; said=$("$DOTNET" build "$OUT/no-$1/Try" --artifacts-path "$OUT/no-$1/art" 2>&1 | grep -oE "error [A-Z]+[0-9]+: [^[]*" | sort -u | grep "$4" | head -1)
  if [ -n "$said" ]; then echo "refused ($1): $said"; else echo "NOT REFUSED: $1"; fi
}
all='class No { static void X(Misfits.Core.Change x, Misfits.Core.Reading r) { %s; } }'
refuse foreign-pen   Work/No.cs   "$(printf "$all" 'x.Drop(Misfits.Units.UnitsModule.Pen, default)')" 'CS0117\|CS0122' &
refuse second-pen    Work/No.cs   "$(printf "$all" 'new Misfits.Core.TablePen<int, string>(Misfits.Units.UnitsModule.Units, 1)')" 'CS1503\|CS1729' &
refuse unnoted-read  Work/No.cs   "$(printf "$all" 'var s = r.State')" 'CS0117\|CS0122\|CS1061' &
wait
refuse look-upwards  Units/No.cs  "$(printf "$all" 'r.Of(Misfits.Work.WorkModule.Jobs)')" 'CS0234' &
refuse not-named     Week/No.cs   "$(printf "$all" 'r.Of(Misfits.Units.UnitsModule.Units)')" 'CS0234\|CS0012' &
refuse ring          Units/No.cs  'class No { }' 'MSB4006' ../Work/Work.csproj &
wait
