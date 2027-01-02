using Misfits.Core;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Units;
using Misfits.Work;
using Xunit;

namespace Misfits.Quests.Tests;

/// <summary>Whom Auto takes: Quests.md rules 39 and 40.</summary>
public sealed class AutoTests : Going
{
    [Fact]
    public void ItFillsTheFreePlacesOnly()
    {
        Assert.Equal("quests/none-picked", _game.Refused(_game.Auto()));
        Id<Unit> strong = Fighter("melee", 14);
        Picks(Of(Fight(20), Treasure(50)), _cid);
        _game.Must(new Pack(_cid, Rope));
        _game.Must(_game.Auto());
        Assert.Equal([strong, _ann, _cid], Squad.Order().OrderBy(unit => unit != strong).ThenBy(unit => unit != _ann).ThenBy(unit => unit));
        Assert.Equal(Rope, _game.Now.PlanNow().Squad.Single(goer => goer.Unit == _cid).Item);
        Assert.Equal("quests/squad-is-full", _game.Refused(_game.Auto()));
    }

    [Fact]
    public void WhatWasFoundForAnotherSquadIsRefused()
    {
        Picks(Of(Fight(20), Treasure(50)));
        AutoSquad early = _game.Auto();
        Id<Unit> late = Fighter("melee", 1);
        _game.Must(new PutInSquad(late, 1));
        Assert.Equal("quests/squad-has-changed", _game.Refused(early));
        _game.Hurt(_ann, 3);
        _game.Must(new ClearSquad());
        Assert.Equal("quests/laid-up", _game.Refused(early));
    }

    [Fact]
    public void ItTakesWhoeverThereIs()
    {
        _game.Hurt(_ann, 3);
        Picks(Of(Fight(20), Treasure(50)));
        _game.Must(_game.Auto());
        Assert.Equal([_bob, _cid], Squad.Order());
        Assert.Equal("quests/nobody-could-go", _game.Refused(_game.Auto()));
    }

    [Fact]
    public void WhereNobodyCanGoItSaysSo()
    {
        foreach (Id<Unit> unit in new[] { _ann, _bob, _cid }) _game.Hurt(unit, 3);
        Picks(Of(Prize(Gold(10)), Fight(20), Treasure(50)));
        Assert.Empty(_game.Beside().Get(Fitting.OfCard, _card.Id)!);
        Assert.Equal("quests/nobody-could-go", _game.Refused(_game.Auto()));
    }

    [Fact]
    public void MeleeStandsInFrontAndRangedAtTheBack()
    {
        Id<Unit> shooter = Fighter("ranged", 14), front = Fighter("melee", 14), wizard = Fighter("magic", 14);
        Assert.Equal([front, wizard, shooter], Chosen(Of(Fight(20), Treasure(50))));
    }

    [Fact]
    public void AGateNeedsWhoeverCanOpenIt()
    {
        foreach (int _ in Enumerable.Range(0, 7)) Fighter("melee", 12);
        Assert.DoesNotContain(_cid, Chosen(Of(Fight(20), Treasure(50))));
        Assert.Contains(_cid, Chosen(Of(Hazard(Holds.Gate, "cooking"), Fight(20), Treasure(50))));
    }

    [Fact]
    public void AMercGoesWithTheThralls()
    {
        foreach (int _ in Enumerable.Range(0, 7)) Fighter("melee", 14, Standing.Thrall);
        Id<Unit>[] squad = Chosen(Of(Fight(20), Treasure(50)));
        Assert.Single(squad, unit => _game.Now.Unit(unit).Standing == Standing.Merc);
        Assert.True(_game.Now.IsSquadReady(_game.Now.PlanNow().Quest!.Value));
    }

    [Fact]
    public void WhoeverLiesInTheInfirmaryStaysThereWhileOthersCanGo()
    {
        Key<BuildingKind> infirmary = new("infirmary");
        _game.Do(change => change.Place(infirmary, 1, change.Now.PlacesFor(infirmary)[0]));
        Id<Unit> best = Fighter("melee", 14);
        _game.Hurt(best, 1);
        _game.Must(new GiveJob(best, new(infirmary, _game.Now.Def(infirmary).Jobs.First(job => !job.IsWork).Name)));
        Quest card = Of(Fight(20), Treasure(50));
        Assert.Equal([_ann, _bob, _cid], Chosen(card).Order());
        _game.Hurt(_bob, 3);
        Assert.Equal([_ann, _cid, best], Chosen(card).Order());
    }

    [Fact]
    public void WhomTheEnemyFearsIsWorthMore()
    {
        Id<Unit>[] many = [.. Enumerable.Range(0, 7).Select(_ => Fighter("melee", 12))];
        Id<Unit> wizard = Fighter("magic", 11);
        Place place = _game.Now.Defs<Place>().First(place => _game.Now.Def(place.Enemy).WeakTo is not null);
        Key<DamageKind> weakTo = _game.Now.Def(place.Enemy).WeakTo!.Value;
        _game.FightsWith(wizard, _game.Now.AttackOf(wizard) with { Element = weakTo }, "magic");
        Assert.Contains(wizard, Chosen(Of(Fight(80), Treasure(50)) with { Place = place.Key }));
    }

    private Id<Unit>[] Squad => [.. _game.Now.PlanNow().Squad.Select(goer => goer.Unit)];

    private Id<Unit>[] Chosen(Quest card)
    {
        Picks(card);
        _game.Must(new ClearSquad());
        _game.Must(_game.Auto());
        return Squad;
    }

    private Id<Unit> Fighter(string skill, int level, Standing standing = Standing.Merc)
    {
        Id<Unit> unit = _game.JoinsPlain(standing, skill, level);
        _game.FightsWith(unit, new(new(skill), Star.Lowest, new("attack"), []) { Style = _game.Now.Defs<Style>()[0].Key }, skill);
        return unit;
    }
}
