using System.Net;
using Misfits.Builds;
using Misfits.Home;
using Misfits.Starter;
using Xunit;

namespace Misfits.Release.Tests;

public sealed class HomeTests(TwoPcs pcs) : IClassFixture<TwoPcs>
{
    [Theory]
    [InlineData("127.0.0.1", true)]
    [InlineData("192.168.68.50", true)]
    [InlineData("::ffff:192.168.68.50", true)]
    [InlineData("8.8.8.8", false)]
    [InlineData("172.40.0.1", false)]
    [InlineData("2001:db8::1", false)]
    public void OnlyTheHomeNetworkIsAnswered(string who, bool answered) => Assert.Equal(answered, HomeNetwork.Has(IPAddress.Parse(who)));

    [Fact]
    public async Task NoAnswerIsNoError()
    {
        Assert.Null(await HomePc.Find(["http://127.0.0.1:1"]));
        using var second = await HomePc.Find(["http://127.0.0.1:1", pcs.Address]);
        Assert.NotNull(second);
    }

    [Fact]
    public void ANumberIsGivenOnlyOnce()
    {
        pcs.PutUp("0.7.0", ("game", [1]));
        Assert.Throws<InvalidOperationException>(() => pcs.PutUp("0.7.0", ("game", [2])));
    }

    [Theory]
    [InlineData("../secret")]
    [InlineData("a/../../secret")]
    [InlineData("/etc/passwd")]
    [InlineData("")]
    public void NoPathLeadsOutOfItsFolder(string path) => Assert.Throws<UnauthorizedAccessException>(() => PathInside.Of("/tmp/some", path));

    [Fact]
    public async Task ASaveComesHomeAndAgainWhenItChanged()
    {
        var back = new WayBack(pcs.Home, pcs.GameFolder, "OTHER PC");
        var save = Path.Combine(pcs.GameFolder, "saves", "my fort", "1.save");
        var kept = pcs.Store.Received("OTHER PC", "saves/my fort/1.save");
        TwoPcs.Write(save, [1, 2, 3]);
        TwoPcs.Write(Path.Combine(pcs.GameFolder, "shader_cache", "x"), [1]);
        await back.Send();
        Assert.Equal([1, 2, 3], File.ReadAllBytes(kept));
        Assert.False(Directory.Exists(pcs.Store.Received("OTHER PC", "shader_cache")));

        File.Delete(kept);
        await back.Send();
        Assert.False(File.Exists(kept)); // unchanged, so not sent again
        TwoPcs.Write(save, [4, 5]);
        await back.Send();
        Assert.Equal([4, 5], File.ReadAllBytes(kept));
    }

    [Fact]
    public async Task TheStarterRenewsItself()
    {
        TwoPcs.Write(pcs.Store.Starter, [7, 7, 7]);
        var path = Path.Combine(pcs.GameFolder, "PlayFortMisfits.exe");
        TwoPcs.Write(path, [1]);
        var itself = new Itself(path);
        Assert.True(await itself.Renew(pcs.Home));
        Assert.Equal([7, 7, 7], File.ReadAllBytes(path));
        Assert.False(await itself.Renew(pcs.Home));
        Assert.False(File.Exists(path + ".old"));
    }
}
