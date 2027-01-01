using Misfits.Core.Tests.World;
using Xunit;

namespace Misfits.Core.Tests;

public sealed class BonusTests
{
    private static readonly Amount Ten = Amount.Of(10);

    [Theory]
    [InlineData(100, 0, 100_000, 1100)] // plus 1
    [InlineData(0, 6_000, 100_000, 1060)] // 6% more
    [InlineData(100, 6_000, 100_000, 1166)] // the plus first, then the share
    [InlineData(0, 6_000, 0, 0)] // times 0 beats everything
    [InlineData(0, -150_000, 100_000, 0)] // never less than nothing because of shares
    [InlineData(-1100, 50_000, 100_000, -100)] // below zero no share counts
    [InlineData(-1100, 50_000, 50_000, -100)] // and nothing makes half of it
    public void ANumberIsRaised(long plus, long share, long times, long gives)
    {
        Game game = WithCookInKitchen();
        game.Must(new SetGift(new(Line.Of("gift"), new AllRooms()) { Plus = plus, Share = new(share), Times = new(times) }));
        Assert.Equal(new(gives), game.Reading.Raise(LanguageModule.Output, Game.Kitchen, Ten).Total);
    }

    [Fact]
    public void SharesAreAddedUpBeforeTheyCountAndTheReasonsAreKept()
    {
        Game game = WithCookInKitchen(new BonusRow("Output") { Share = Share.Percent(10) }, new BonusRow("Output") { Share = Share.Percent(20) });
        game.Must(new SetGift(new(Line.Of("gift"), new AllRooms()) { Share = Share.Percent(30) }));
        Sum<Amount> sum = game.Reading.Raise(LanguageModule.Output, Game.Kitchen, Ten);
        Assert.Equal(Amount.Of(16), sum.Total);
        Assert.Equal(["gift", "cook", "cook"], sum.Why.Select(bonus => bonus.Why.Key));
    }

    [Fact]
    public void ABonusForOneBuildingLeavesTheOthersAlone()
    {
        Game game = WithCookInKitchen(new BonusRow("UnitWork") { Of = "kitchen", Share = Share.Percent(10) }, new BonusRow("UnitWork") { Share = Share.Percent(1) });
        Assert.Equal(Share.Percent(111), game.Reading.Raise(LanguageModule.UnitWork, new(Game.Ann, Game.KitchenDef), Share.All).Total);
        Assert.Equal(Share.Percent(101), game.Reading.Raise(LanguageModule.UnitWork, new(Game.Ann, new("smithy")), Share.All).Total);
    }

    [Fact]
    public void ABonusMayHangOnACondition()
    {
        Game game = WithCookInKitchen(new BonusRow("UnitWork") { Share = Share.Percent(10), When = [new HasSkill(LanguageModule.A, "cooking")] });
        Assert.Equal(Share.Percent(110), game.Reading.Raise(LanguageModule.UnitWork, new(Game.Ben, Game.KitchenDef), Share.All).Total);
        Assert.Equal(Share.All, game.Reading.Raise(LanguageModule.UnitWork, new(Game.Cid, Game.KitchenDef), Share.All).Total);
    }

    [Fact]
    public void WhatSomebodyBringsAlongIsAskedOnlyForThem()
    {
        LanguageModule words = new() { AllBring = [new BonusRow("UnitWork") { Share = Share.Percent(10) }] };
        Game game = new(words);
        Assert.Equal(Share.Percent(110), game.Reading.Raise(LanguageModule.UnitWork, new(Game.Ann, Game.KitchenDef), Share.All).Total);
        Assert.Equal([Game.Ann], words.Asked);
    }

    [Fact]
    public void TheSizeOfABonusMayItselfBeRaised()
    {
        Game game = WithCookInKitchen(new BonusRow("Strength") { Share = Share.Percent(50), When = [new HasSkill(LanguageModule.A, "smithing")] });
        game.Must(new SetGift(new(Line.Of("gift"), new AllRooms()) { Share = Share.Percent(10) }));
        Assert.Equal(new(1150), game.Reading.Raise(LanguageModule.Output, Game.Kitchen, Ten).Total);
    }

    [Fact]
    public void ABonusForSomebodyElseWorksNothingOutAgainHere()
    {
        Game game = WithCookInKitchen();
        Derived<Id<Room>, Amount> output = new("output with bonuses", (reading, room) => reading.Raise(LanguageModule.Output, room, Ten).Total);
        game.Reading.Get(output, Game.Kitchen);
        int runs = 0;
        Derived<TheGame, Amount> above = new("above", (reading, _) =>
        {
            runs++;
            return reading.Get(output, Game.Kitchen);
        });
        game.Reading.Get(above);
        game.Must(new SetGift(new(Line.Of("gift"), new ThatUnit(Game.Cid)) { Plus = 100 }));
        game.Reading.Get(above);
        Assert.Equal(1, runs);
    }

    private static Game WithCookInKitchen(params BonusRow[] cooksHave)
    {
        Game game = new(new LanguageModule { CooksHave = cooksHave.ToSeq() });
        game.Must(new GiveJob(Game.Ann, Game.Kitchen));
        return game;
    }
}
