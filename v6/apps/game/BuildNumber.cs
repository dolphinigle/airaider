using System.Reflection;

namespace Misfits.Game;

/// <summary>Which build this is. The number stands in Directory.Build.props, the compiler puts it and the commit into the program.</summary>
public static class BuildNumber
{
    /// <summary>With the commit, for saves and error reports: "0.6.0+8186f95…".</summary>
    public static string Full { get; } = typeof(BuildNumber).Assembly.GetCustomAttribute<AssemblyInformationalVersionAttribute>()!.InformationalVersion;

    /// <summary>What the player sees: "0.6.0".</summary>
    public static string Short { get; } = Full.Split('+')[0];
}
