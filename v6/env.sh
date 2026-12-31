# Source this before calling dotnet or Godot by hand. Everything v6 is built with lies in one folder outside the repo.
# Another machine: set MISFITS_TOOLS.
: "${MISFITS_TOOLS:=/mnt/work/airaider/airaider-data/tools-v6}"
export MISFITS_TOOLS
export DOTNET_ROOT=$MISFITS_TOOLS/dotnet PATH=$MISFITS_TOOLS/dotnet:$PATH NUGET_PACKAGES=$MISFITS_TOOLS/nuget
export DOTNET_CLI_TELEMETRY_OPTOUT=1 DOTNET_NOLOGO=1
export GODOT=$MISFITS_TOOLS/Godot_v4.8-stable_mono_linux_x86_64/Godot_v4.8-stable_mono_linux.x86_64
