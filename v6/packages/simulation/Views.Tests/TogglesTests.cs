using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Views.Tests;

/// <summary>What the Toggles layer and the data view say.</summary>
public sealed class TogglesTests
{
    private static readonly Key<UpgradeKind> First = New().Now.Defs<UpgradeKind>().First(kind => kind.Building == Farm && kind.Group == UpgradeGroup.WorkToggle && kind.Tier == 2).Key;

    [Fact]
    public void AToggleIsForSaleThenRestsThenRunsThenIsOutAndOff()
    {
        TestGame game = Farmstead();
        ToggleView toggle = Shown(game);
        Assert.Equal(ToggleState.ForSale, toggle.State);
        Assert.NotEmpty(toggle.Price);
        game.Must(toggle.Does!);
        Assert.Equal(ToggleState.Resting, Shown(game).State);
        WorkerAt(game, Farm);
        Assert.Equal(ToggleState.On, Shown(game).State);
        Assert.Contains(game.Now.TogglesView(coming: null).Goods, good => good.Good == Shown(game).Good.Key);
        game.Hold((Shown(game).Good.Key.Name, 0));
        Assert.Equal(ToggleState.Out, Shown(game).State);
        game.Must(Shown(game).Does!);
        Assert.Equal(ToggleState.Off, Shown(game).State);
    }

    [Fact]
    public void AHigherTierIsLockedAndMoraleHasNoToggles()
    {
        TestGame game = Farmstead();
        Assert.Equal([ToggleState.ForSale, ToggleState.Locked, ToggleState.Locked], game.Now.TogglesView(coming: null).Buildings.First(one => one.Building == Farm).Toggles.Select(toggle => toggle.State));
        Assert.DoesNotContain(game.Now.TogglesView(coming: null).Buildings, one => one.Building == Dormitory);
    }

    [Fact]
    public void WhatAStepTakesIsWhatTheWeekTakes()
    {
        TestGame game = Farmstead(First);
        WorkerAt(game, Farm);
        ToggleView toggle = Shown(game);
        Assert.Equal(game.Now.TurnOf(Farm)!.Toggles.Single().Takes, toggle.Now.Takes);
        Assert.Null(toggle.Next);
        Assert.Equal([true, false, false], toggle.Steps.Select(step => step.IsChosen));
        Assert.True(toggle.Steps[1].Takes > toggle.Steps[0].Takes);
    }

    [Fact]
    public void EveryRoomHasItsFiveNumbers()
    {
        TestGame game = Farmstead();
        foreach (RoomDataView room in game.Now.RoomData(coming: null)) Assert.Equal(Enum.GetValues<DataOf>(), room.Numbers.Select(number => number.Of));
        Assert.Equal(RoomState.None, Farms(game, DataOf.Work).State);
        WorkerAt(game, Farm);
        Assert.Equal((RoomState.Good, game.Now.TurnOf(Farm)!.Output), (Farms(game, DataOf.Work).State, Farms(game, DataOf.Work).Number));
        Assert.Equal((RoomState.Good, Amount.Zero), (Farms(game, DataOf.Injuries).State, Farms(game, DataOf.Injuries).Number));
    }

    private static void WorkerAt(TestGame game, Key<BuildingKind> building)
    {
        Job job = game.Now.Def(building).Jobs.First(job => job.IsWork);
        game.Must(new GiveJob(game.JoinsPlain(Standing.Merc, job.Skill!.Value.Name, 5), new(building, job.Name)));
    }

    /// <summary>A farm of the second tier with more than enough of everything.</summary>
    private static TestGame Farmstead(params Key<UpgradeKind>[] upgrades)
    {
        TestGame game = With(Farm, tier: 2, upgrades);
        game.Hold([.. game.Now.Defs<Good>().Select(good => (good.Key.Name, 1000.0))]);
        return game;
    }

    private static DataNumber Farms(TestGame game, DataOf what) => game.Now.RoomData(coming: null).First(room => room.Building == Farm).Of(what);

    private static ToggleView Shown(TestGame game) => game.Now.TogglesView(coming: null).Buildings.First(one => one.Building == Farm).Toggles[0];
}
