# Where .NET and Godot lie on this PC. Read by the scripts here: . v6/tools/env.sh
MISFITS_TOOLS=${MISFITS_TOOLS:-/mnt/work/airaider/airaider-data/tools-v6}
export DOTNET_ROOT=$MISFITS_TOOLS/dotnet PATH=$MISFITS_TOOLS/dotnet:$PATH NUGET_PACKAGES=$MISFITS_TOOLS/nuget
export DOTNET_CLI_TELEMETRY_OPTOUT=1 DOTNET_NOLOGO=1
GODOT=$MISFITS_TOOLS/Godot_v4.8-stable_mono_linux_x86_64/Godot_v4.8-stable_mono_linux.x86_64
