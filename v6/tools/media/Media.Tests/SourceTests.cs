using SkiaSharp;
using Xunit;

namespace Misfits.Media.Tests;

public sealed class SourceTests : IDisposable
{
    private readonly Folder _folder = new();

    public void Dispose() => _folder.Dispose();

    [Fact]
    public void AFilesNameBecomesItsKey()
    {
        _folder.Write("art/elf-man--bow-1.webp", 1);
        _folder.Write("art/notes.txt", 2);
        var table = Table("""{ "folder": "here/art", "files": "(.+)--(.+)\\.webp", "key": "people/$1/$2/figures" }""", "people");
        Assert.Equal("people/elf-man/bow-1/figures", Assert.Single(table.List(table.Sets[0])).Key);
        Assert.Equal([1], new LooseFiles(table).Find("people/elf-man/bow-1/figures")!.Read());
    }

    [Fact]
    public void AListGivesNamesToFilesThatHaveNone()
    {
        _folder.Write("art/k-0-0.webp", 1);
        File.WriteAllText(_folder["names.json"], """{ "goods/cheese": "k-0-0" }""");
        var table = Table("""{ "folder": "here/art", "files": "$1.webp", "key": "icons/$1", "names": "names.json" }""", "icons");
        Assert.Equal([1], new LooseFiles(table).Find("icons/goods/cheese")!.Read());
    }

    [Theory]
    [InlineData("a_b.webp", "icons/$1")]
    [InlineData("ab.webp", "relics/$1")]
    public void AWrongKeyStopsEverything(string file, string key)
    {
        _folder.Write("art/" + file, 1);
        var table = Table($$"""{ "folder": "here/art", "files": "(.+)\\.webp", "key": "{{key}}" }""", "icons");
        Assert.Throws<InvalidDataException>(() => table.List(table.Sets[0]));
    }

    [Fact]
    public void TwoFilesWithOneKeyStopEverything()
    {
        _folder.Write("art/a-1.webp", 1);
        _folder.Write("art/a-2.webp", 1);
        var table = Table("""{ "folder": "here/art", "files": "(.+)-.\\.webp", "key": "icons/$1" }""", "icons");
        Assert.Throws<InvalidDataException>(() => table.List(table.Sets[0]));
    }

    [Fact]
    public void WhatWasDrawnInPlayComesFirst()
    {
        _folder.Write("drawn/ab12", 7);
        _folder.Write("art/a.webp", 1);
        var drawn = new DrawnFiles(_folder["drawn"]);
        var files = new MediaFiles(drawn, new LooseFiles(Table("""{ "folder": "here/art", "files": "(.+)\\.webp", "key": "icons/$1" }""", "icons")));
        Assert.Equal([1], files.Find("icons/a")!.Read());
        drawn.Names = new Dictionary<string, string> { ["icons/a"] = "ab12", ["icons/b"] = "gone" };
        Assert.Equal([7], files.Find("icons/a")!.Read());
        Assert.Null(files.Find("icons/b"));
    }

    [Theory]
    [InlineData(100, false)]
    [InlineData(100, true)]
    [InlineData(80, false)]
    [InlineData(80, true)]
    public void APicturesShapeIsReadFromItsStart(int quality, bool clear)
    {
        using var picture = new SKBitmap(37, 21, SKColorType.Rgba8888, clear ? SKAlphaType.Unpremul : SKAlphaType.Opaque);
        using var file = picture.Encode(SKEncodedImageFormat.Webp, quality);
        Assert.Equal((37, 21), Shape.Of(file.ToArray()));
        Assert.Equal((0, 0), Shape.Of("OggS and thirty more letters of a sound"u8));
    }

    private SetTable Table(string from, string set)
    {
        File.WriteAllText(_folder["sets.json"], $$"""{ "places": { "here": "." }, "sets": [{ "set": "{{set}}", "group": "g", "from": [{{from}}] }] }""");
        return SetTable.Read(_folder["sets.json"]);
    }
}
