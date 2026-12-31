#!/usr/bin/env bash
# Builds a small tree full of faults and makes sure that each one is refused: the borders are kept by the compiler, not by a text.
set -uo pipefail
v6=$(cd "$(dirname "$0")/../.." && pwd); . "$v6/tools/env.sh"
t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
mkdir -p "$t/packages/simulation" "$t/tools/analyzers"
cp "$v6"/{Directory.Build.props,Directory.Build.targets,.editorconfig,global.json} "$t"
cp "$v6/packages/simulation/Directory.Build.props" "$t/packages/simulation"
cp -r "$v6/packages/simulation/Core" "$t/packages/simulation"
cp -r "$v6/tools/analyzers/Analyzers" "$t/tools/analyzers"

project() { # name, what it uses, its code
  local d=$t/packages/simulation/$1 uses=; mkdir -p "$d"
  for u in $2; do uses+="<ProjectReference Include=\"../$u/$u.csproj\" />"; done
  printf '<Project Sdk="Microsoft.NET.Sdk"><ItemGroup>%s</ItemGroup></Project>\n' "$uses" > "$d/$1.csproj"
  printf '%s\n' "$3" > "$d/$1.cs"
  echo "  <Project Path=\"packages/simulation/$1/$1.csproj\" />" >> "$t/list"
}
project Low      "Core"     $'namespace Misfits.Low;\n\npublic sealed class LowThing;'
project Mid      "Core Low" $'namespace Misfits.Mid;\n\npublic sealed class MidThing : Exception;'
project LooksUp  "Core"     $'namespace Misfits.LooksUp;\n\npublic sealed class No { public Misfits.Mid.MidThing? Up { get; init; } }'
project NotNamed "Core Mid" $'namespace Misfits.NotNamed;\n\npublic sealed class No { public Misfits.Low.LowThing? Down { get; init; } }'
project Engine   "Core"     $'namespace Misfits.Engine;\n\npublic sealed class No { public Godot.Node? Node { get; init; } }'
project Decimal  "Core"     $'namespace Misfits.Decimal;\n\npublic sealed class No { public double Half { get; init; } }'
project Clock    "Core"     $'namespace Misfits.Clock;\n\npublic sealed class No { public static long Now => DateTime.Now.Ticks; }'
project Hash     "Core"     $'namespace Misfits.Hash;\n\npublic sealed class No { public static int First(HashSet<int> of) => of.First(); }'
project Null     "Core"     $'namespace Misfits.Null;\n\npublic sealed class No { public string Name { get; init; } }'
project Format   "Core"     $'namespace Misfits.Format;\n\npublic sealed class No  { public  int A { get; init; } }'
{ echo '<Solution>'; cat "$t/list"; echo '</Solution>'; } > "$t/Faults.slnx"
dotnet build "$t/Faults.slnx" -v q -clp:NoSummary > "$t/said" 2>&1

: > "$t/list"
project RingA "RingB" $'namespace Misfits.RingA;\n\npublic sealed class A;'
project RingB "RingA" $'namespace Misfits.RingB;\n\npublic sealed class B;'
dotnet build "$t/packages/simulation/RingA" -v q -clp:NoSummary > "$t/ring" 2>&1

bad=0
refused() { # what, project, error, file
  if grep -E "error $3" "$t/$4" | grep -q "$2"; then echo "  refused: $1"; else echo "  NOT REFUSED: $1 ($2, $3)"; bad=1; fi
}
allowed() { if grep "error" "$t/said" | grep -q "/$1/"; then echo "  WRONGLY REFUSED: $1"; bad=1; fi; }
allowed Low; allowed Mid; allowed Core
refused "a module that looks at one above it" LooksUp CS0234 said
refused "a module it has not named" NotNamed 'CS0234|error CS0012' said
refused "Godot in the rules" Engine CS0246 said
refused "a decimal" Decimal MF1001 said
refused "a clock" Clock MF1002 said
refused "the order of a hash table" Hash MF1003 said
refused "an unmarked null" Null CS8618 said
refused "another format" Format IDE0055 said
refused "a ring" Ring 'MSB4006|NU1108' ring
[ $bad = 0 ] || { echo; cat "$t/said" "$t/ring"; }
exit $bad
