#!/usr/bin/env bash
# Tries what the build must refuse, on a copy of the projects, and says which of it got through.
set -euo pipefail
cd "$(dirname "$0")/.."; . ./env.sh
work=$(mktemp -d); trap 'rm -rf "$work"' EXIT
failed=0

# A copy of the rules and the session with two made-up modules: Low, and High above it.
house() {
    mkdir -p "$work/$1/tools"
    cp -r Directory.Build.props .editorconfig global.json packages "$work/$1/"
    cp -r tools/analyzer "$work/$1/tools/"
    for m in Low High; do mkdir "$work/$1/packages/simulation/$m"; done
    project "$1" Low Core; project "$1" High Core Low
    echo 'namespace Misfits.Low; public static class Shared { public static int One => 1; internal static int Mine => 2; }' > "$work/$1/packages/simulation/Low/Shared.cs"
}
project() {
    local house=$1 name=$2; shift 2
    { echo '<Project Sdk="Microsoft.NET.Sdk"><ItemGroup>'
      for r in "$@"; do echo "<ProjectReference Include=\"../$r/$r.csproj\" />"; done
      echo '</ItemGroup></Project>'; } > "$work/$house/packages/simulation/$name/$name.csproj"
}
build() { dotnet build "$work/$1/packages/$2" -v quiet 2>&1 | grep -oE '[A-Za-z]+\.cs\([0-9]+,[0-9]+\): (error|warning) .*|error (MSB|NETSDK)[0-9]+: .*' | sed 's/ \[.*//' | sort -u > "$work/$1.said" || true; }
# Every line of a file that ends in "// refused: X" must bring an error that holds X; a line without it must bring none.
judge() {
    local house=$1 file=$2 n=0 line
    while IFS= read -r line; do
        n=$((n + 1))
        local said; said=$(grep -E "^$(basename "$file")\($n," "$work/$house.said" || true)
        if [[ $line == *'// refused: '* ]]; then
            if grep -qF -- "${line##*// refused: }" <<< "$said"; then echo "refused      ${line%%// refused*}"; else echo "NOT REFUSED  $line   ($said)"; failed=1; fi
        elif [ -n "$said" ]; then echo "WRONGLY REFUSED  $line   ($said)"; failed=1; fi
    done < "$file"
}

house names; cp tests/refused/Names.cs "$work/names/packages/simulation/High/"
house borders; cp tests/refused/Borders.cs "$work/borders/packages/simulation/Low/"
house ring; project ring Low Core High
build names simulation/High; build borders simulation/Low; build ring simulation/High
judge names tests/refused/Names.cs
judge borders tests/refused/Borders.cs
if grep -q MSB4006 "$work/ring.said"; then echo "refused      a ring of modules"; else echo "NOT REFUSED  a ring of modules"; failed=1; fi
exit $failed
