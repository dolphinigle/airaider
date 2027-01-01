using Misfits.Builds;
using Misfits.Starter;
using Xunit;

namespace Misfits.Release.Tests;

public sealed class FetchTests(TwoPcs pcs) : IClassFixture<TwoPcs>, IDisposable
{
    private const int Piece = BuildFile.PieceLength;

    private static readonly byte[] Game = TwoPcs.Bytes(1000, 1);
    private static readonly byte[] Pack = TwoPcs.Bytes((2 * Piece) + 500, 2);

    public void Dispose()
    {
        foreach (var folder in new[] { pcs.HomeFolder, Path.GetDirectoryName(pcs.Here.Fetching)! })
            if (Directory.Exists(folder)) Directory.Delete(folder, recursive: true);
    }

    [Fact]
    public async Task AFirstBuildIsFetchedWhole()
    {
        pcs.PutUp("0.6.0", ("FortMisfits.exe", Game), ("packs/a b.pack", Pack), ("empty", []));
        Assert.Equal(Game.Length + Pack.Length, await pcs.FetchNewest());
        Assert.Equal(Game, pcs.Installed("0.6.0", "FortMisfits.exe"));
        Assert.Equal(Pack, pcs.Installed("0.6.0", "packs/a b.pack"));
        Assert.Empty(pcs.Installed("0.6.0", "empty"));
    }

    [Fact]
    public async Task OfAPackThatGrewOnlyTheNewPiecesAreFetched()
    {
        pcs.PutUp("0.6.0", ("game", Game), ("pack", Pack));
        await pcs.FetchNewest();
        byte[] grown = [.. Pack, .. TwoPcs.Bytes(Piece, 3)];
        pcs.PutUp("0.6.1", ("game", Game), ("pack", grown));
        Assert.Equal(500 + Piece, await pcs.FetchNewest());
        Assert.Equal(grown, pcs.Installed("0.6.1", "pack"));
        Assert.Equal(Pack, pcs.Installed("0.6.0", "pack"));
    }

    [Fact]
    public async Task AFileThatMovedIsNotFetchedAgain()
    {
        pcs.PutUp("0.6.0", ("old/pack", Pack));
        await pcs.FetchNewest();
        pcs.PutUp("0.6.1", ("new/pack", Pack));
        Assert.Equal(0, await pcs.FetchNewest());
        Assert.Equal(Pack, pcs.Installed("0.6.1", "new/pack"));
    }

    [Fact]
    public async Task ABrokenFetchGoesOnWhereItStopped()
    {
        pcs.PutUp("0.6.0", ("pack", Pack));
        byte[] half = [.. Pack.AsSpan(0, Piece), .. TwoPcs.Bytes(700, 9)]; // the first piece came whole, the second did not
        TwoPcs.Write(Path.Combine(pcs.Here.Fetching, "pack"), half);
        // The first piece is asked for no more, but it counts: the number reaches the whole size.
        Assert.Equal(Pack.Length, await pcs.FetchNewest());
        Assert.Equal(Pack, pcs.Installed("0.6.0", "pack"));
        Assert.False(Directory.Exists(pcs.Here.Fetching));
    }

    [Fact]
    public async Task WhatArrivesDamagedIsNotInstalled()
    {
        pcs.PutUp("0.6.0", ("game", Game));
        var newest = (await pcs.Home.Newest())!;
        File.WriteAllBytes(pcs.Store.FileOf("0.6.0", "game"), TwoPcs.Bytes(1000, 8));
        await Assert.ThrowsAsync<InvalidDataException>(() => new Fetch(pcs.Home, pcs.Here, () => long.MaxValue, (_, _) => { }).Run(newest));
        Assert.Empty(pcs.Here.All);
    }

    [Fact]
    public async Task WithTooLittleRoomNothingIsFetchedAndTheBuildHereStays()
    {
        pcs.PutUp("0.6.0", ("game", Game));
        await pcs.FetchNewest();
        pcs.PutUp("0.6.1", ("game", Game), ("pack", Pack));
        var newest = (await pcs.Home.Newest())!;
        Task Run(long room) => new Fetch(pcs.Home, pcs.Here, () => room, (_, _) => { }).Run(newest);
        await Assert.ThrowsAsync<NoRoomException>(() => Run(Fetch.Spare + Pack.Length - 1));
        Assert.False(Directory.Exists(pcs.Here.Fetching));
        Assert.Equal("0.6.0", pcs.Here.All.Single().Version);
        await Run(Fetch.Spare + Pack.Length);
        Assert.Equal("0.6.1", pcs.Here.All[0].Version);
    }

    [Fact]
    public async Task ABuildWithAMissingFileIsFetchedAgain()
    {
        pcs.PutUp("0.6.0", ("game", Game), ("pack", Pack));
        await pcs.FetchNewest();
        File.Delete(Path.Combine(pcs.Here.FolderOf("0.6.0"), "game"));
        Assert.Empty(pcs.Here.All);
        await pcs.FetchNewest();
        Assert.Equal(Game, pcs.Installed("0.6.0", "game"));
    }

    [Fact]
    public async Task TheBuildBeforeStaysAndOlderOnesGo()
    {
        foreach (var version in new[] { "0.6.8", "0.6.9", "0.6.10" })
        {
            pcs.PutUp(version, ("game", TwoPcs.Bytes(1000, version.GetHashCode(StringComparison.Ordinal))));
            await pcs.FetchNewest();
        }
        Assert.Equal(["0.6.10", "0.6.9"], pcs.Here.All.Select(build => build.Version));
        Assert.False(Directory.Exists(pcs.Here.FolderOf("0.6.8")));
        Assert.False(Directory.Exists(Path.Combine(pcs.HomeFolder, "builds", "0.6.8")));
    }

    [Fact]
    public async Task ABuildChosenAgainIsTheFirstOne()
    {
        pcs.PutUp("0.6.0", ("game", Game));
        await pcs.FetchNewest();
        pcs.PutUp("0.6.1", ("game", Pack));
        await pcs.FetchNewest();
        pcs.Here.Choose(pcs.Here.All[1]);
        Assert.Equal("0.6.0", pcs.Here.All[0].Version);
    }
}
