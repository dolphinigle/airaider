using Misfits.Packer;
using Xunit;

namespace Misfits.Media.Tests;

public sealed class PackerTests : IDisposable
{
    private readonly Folder _folder = new();
    private int _made;

    public void Dispose() => _folder.Dispose();

    [Fact]
    public void EveryFileComesOutAsItWentIn()
    {
        Pack("packs", File("a", 1, 2, 3), File("b", 4), File("c", 5, 6));
        using var packs = new PackedFiles(_folder["packs"]);
        Assert.Equal([1, 2, 3], packs.Find("set/a")!.Read());
        Assert.Equal([4], packs.Find("set/b")!.Read());
        Assert.Equal([5, 6], packs.Find("set/c")!.Read());
        Assert.Null(packs.Find("set/d"));
    }

    [Fact]
    public void TheSameFilesAlwaysGiveTheSameBytes()
    {
        Wanted[] files = [File("a", 1, 2, 3), File("b", 4), File("c", 5, 6)];
        Pack("one", files);
        Pack("two", [.. files.Reverse()]);
        Assert.Equal(AllBytes("one"), AllBytes("two"));
        Pack("one", files);
        Assert.Equal(AllBytes("two"), AllBytes("one"));
    }

    [Fact]
    public void AChangedFileGoesToTheEndAndNothingElseMoves()
    {
        Pack("packs", File("a", 1, 2), File("b", 4));
        Assert.Equal(1, Pack("packs", File("a", 9), File("b", 4)));
        Assert.Equal([1, 2, 4, 9], System.IO.File.ReadAllBytes(_folder["packs/group-01.pack"]));
        using var packs = new PackedFiles(_folder["packs"]);
        Assert.Equal([9], packs.Find("set/a")!.Read());
    }

    [Fact]
    public void ABuildThatSharesThePacksKeepsThemAsTheyWere()
    {
        Pack("packs", File("a", 1, 2), File("b", 4));
        // Whoever holds the old file open has the same as a build it is linked into.
        using var old = new FileStream(_folder["packs/group-01.pack"], FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete);
        Pack("packs", File("a", 1, 2), File("b", 4), File("c", 7));
        Assert.Equal(3, old.Length);
        Assert.Equal([1, 2, 4, 7], System.IO.File.ReadAllBytes(_folder["packs/group-01.pack"]));
    }

    [Fact]
    public void HowMuchThePacksWillGrowIsKnownBefore()
    {
        Pack("packs", File("a", 1, 2), File("b", 4));
        Assert.Equal(4, new Packer.Packer(_folder["packs"], Quarter).Growth([File("a", 1, 2), File("b", 4, 5, 6), File("c", 7)]));
    }

    [Fact]
    public void AFullPackIsFollowedByTheNext()
    {
        Pack("packs", File("a", 1, 2, 3), File("b", 4, 5, 6), File("c", 7));
        Assert.Equal([1, 2, 3], System.IO.File.ReadAllBytes(_folder["packs/group-01.pack"]));
        Assert.Equal([4, 5, 6, 7], System.IO.File.ReadAllBytes(_folder["packs/group-02.pack"]));
    }

    [Fact]
    public void AFileNoLongerWantedLeavesOnlyTheIndex()
    {
        Pack("packs", File("a", 1), File("b", 2));
        Pack("packs", File("b", 2));
        Assert.Equal([1, 2], System.IO.File.ReadAllBytes(_folder["packs/group-01.pack"]));
        using var packs = new PackedFiles(_folder["packs"]);
        Assert.Null(packs.Find("set/a"));
        Assert.Equal([2], packs.Find("set/b")!.Read());
    }

    [Fact]
    public void ASmallCopyIsMadeOnceAndAgainWhenItsPictureChanges()
    {
        Pack("packs", Small("a", 8));
        Pack("packs", Small("a", 8));
        Assert.Equal(1, _made);
        Pack("packs", Small("a", 12));
        Assert.Equal(2, _made);
        using var packs = new PackedFiles(_folder["packs"]);
        Assert.Equal([3], packs.Find("small/set/a")!.Read());
    }

    private Wanted File(string name, params byte[] bytes) => new(new Named("set/" + name, _folder.Write("from/" + name, bytes)), "group");

    private Wanted Small(string name, params byte[] bytes)
    {
        var file = File(name, bytes);
        return file with { File = file.File with { Small = true } };
    }

    private int Pack(string into, params Wanted[] files) => new Packer.Packer(_folder[into], Quarter, most: 4).Bring(files);

    private byte[] Quarter(byte[] file)
    {
        Interlocked.Increment(ref _made);
        return [(byte)(file[0] / 4)];
    }

    private List<string> AllBytes(string of) =>
        [.. Directory.GetFiles(_folder[of]).Order().Select(f => Path.GetFileName(f) + Convert.ToHexString(System.IO.File.ReadAllBytes(f)))];
}
