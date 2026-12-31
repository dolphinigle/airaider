using System.Runtime.InteropServices;

namespace Misfits.Starter;

/// <summary>A second name for a file that is there already. .NET 10 has no call of its own for it.</summary>
internal static partial class HardLink
{
    /// <summary>Copies instead where the disk knows no second names.</summary>
    public static void Make(string name, string file)
    {
        var made = OperatingSystem.IsWindows() ? CreateHardLink(name, file, 0) : Link(file, name) == 0;
        if (!made) File.Copy(file, name);
    }

    [LibraryImport("kernel32", EntryPoint = "CreateHardLinkW", StringMarshalling = StringMarshalling.Utf16)]
    [return: MarshalAs(UnmanagedType.Bool)]
    private static partial bool CreateHardLink(string name, string file, nint security);

    [LibraryImport("libc", EntryPoint = "link", StringMarshalling = StringMarshalling.Utf8)]
    private static partial int Link(string file, string name);
}
