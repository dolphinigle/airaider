namespace Misfits.Media.Tests;

/// <summary>A folder of a test's own, gone afterwards.</summary>
public sealed class Folder : IDisposable
{
    private readonly string _path = Directory.CreateTempSubdirectory("media-").FullName;

    public string this[string name] => Path.Combine(_path, name);

    public string Write(string name, params byte[] bytes)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(this[name])!);
        File.WriteAllBytes(this[name], bytes);
        return this[name];
    }

    public void Dispose() => Directory.Delete(_path, recursive: true);
}
