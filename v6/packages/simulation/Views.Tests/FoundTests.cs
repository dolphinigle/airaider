using Misfits.Core;
using Misfits.Fort;
using Misfits.Prestige;
using Misfits.Relics;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Views.Tests;

/// <summary>What the Journal remembers across companies.</summary>
public sealed class FoundTests
{
    private readonly TestGame _game = New();

    [Fact]
    public void WhoeverIsOneOfUsIsFoundAndACaptiveIsNot()
    {
        Id<Unit> merc = _game.Joins(Standing.Merc), captive = _game.Joins(Standing.Captive);
        Assert.Equal([$"journal/people/{_game.Now.Unit(merc).Look}"], By(new UnitJoined(merc, Standing.Merc, Arrival.Hired)));
        Assert.Empty(By(new UnitJoined(captive, Standing.Captive, Arrival.Captured)));
    }

    [Fact]
    public void ABuildingIsFoundAtEachTier()
    {
        Assert.Equal(["journal/buildings/farm/1"], By(new BuildingBuilt(Farm, new(0, 1))));
        Assert.Equal(["journal/buildings/farm/3"], By(new TierRaised(Farm, 3)));
    }

    [Fact]
    public void WhatACompanyCollectsGoesIntoItsChapter()
    {
        Assert.Equal(["journal/goods/bread"], By(new CollectionGrew(Measure.GoodsMade, "bread")));
        Assert.Equal(["journal/curios/q001/c1-4-1"], By(new CollectionGrew(Measure.CuriosMet, "q001/c1-4-1")));
        // Kinds of enemies are counted for the Colosseum; the Journal has every drawing of them.
        Assert.Empty(By(new CollectionGrew(Measure.EnemiesBeaten, "bandits/rogue")));
    }

    /// <summary>Whoever adds a fact to By adds it to Facts: the profile asks only for those.</summary>
    [Fact]
    public void AWatchedYearAddsNothingUnasked()
    {
        TestGame game = FullFort.New();
        HashSet<Type> told = [];
        for (int week = 0; week < 3; week++)
            foreach (Fact fact in game.Must(new Week.EndWeek()))
                if (Found.By(game.Now, fact).Any()) told.Add(fact.GetType());
        Assert.NotEmpty(told);
        Assert.Empty(told.Except(Found.Facts));
    }

    /// <summary>A relic that is no longer there, as when the same press sold it, is passed over.</summary>
    [Fact]
    public void WhatIsAlreadyGoneIsPassedOver() => Assert.Empty(By(new RelicGained(new(987654))));

    private Seq<string> By(Fact fact) => Found.By(_game.Now, fact).ToSeq();
}
