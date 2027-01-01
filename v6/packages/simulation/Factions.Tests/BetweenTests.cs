using Misfits.Calendar;
using Misfits.Core;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.Factions.Tests.Meeting;

namespace Misfits.Factions.Tests;

/// <summary>Wars and pacts between the factions: Factions.md rules 22 to 24.</summary>
public sealed class BetweenTests
{
    private readonly TestGame _game = Met();

    [Fact]
    public void ThreeWeeksAheadAndNotBeforeItsEvent()
    {
        Relation relation = Brews();
        Assert.Equal(_game.Now.Week() + 4, relation.BeginsFrom);
        Fact brews = new RelationBrews(relation.Id);
        Key<Faction> other = _game.Now.Defs<Faction>().First(faction => !relation.Has(faction.Key)).Key;
        Assert.True(IsOf(relation.Kind, relation.B, relation.A));
        Assert.True(IsOf(relation.Kind, relation.A));
        Assert.False(IsOf(relation.Kind, relation.A, other));
        Assert.False(IsOf(_game.Now.Defs<RelationKind>().First(kind => kind.Key != relation.Kind).Key, relation.A));
        Assert.InRange(relation.Weeks, 8, 12);
        Assert.NotEqual(relation.A, relation.B);
        int told = _game.Now.Week();
        while (!Moves().OfType<RelationDue>().Any(due => due.Relation == relation.Id)) _game.NextWeek();
        Assert.Equal(told + 3, _game.Now.Week());
        Assert.Empty(Moves());
        Assert.Null(_game.Now.RunningOf(relation.A));
        _game.SaveAndLoad();
        _game.Do(change => change.BeginRelation(relation.Id));
        int first = _game.Now.Week();
        Assert.Equal(relation.Id, _game.Now.RunningOf(relation.B)!.Id);
        Assert.True(_game.Now.Holds([new InRelation(relation.B, relation.Kind)], Cast.Nobody));
        while (!Moves().OfType<RelationOver>().Any(over => over.Relation == relation.Id)) _game.NextWeek();
        Assert.Equal(first + relation.Weeks - 1, _game.Now.Week());
        // Its work goes on until somebody tells of the end.
        relation = _game.Now.RunningOf(relation.A)!;
        Assert.Equal(_game.Now.Def(relation.Kind).IsConflict, relation.Winner is { } winner && relation.Has(winner));
        _game.Do(change => change.EndRelation(relation.Id));
        Assert.Null(_game.Now.RunningOf(relation.A));

        bool IsOf(Key<RelationKind> kind, params Key<Faction>[] with) => _game.Now.Holds([new ToldOfRelation(kind, [.. with])], Cast.Of(brews));
    }

    [Fact]
    public void NeverMoreThanTwoAndNobodyInTwo()
    {
        const int weeks = 4_000;
        int brewed = 0, free = 0;
        Dictionary<Key<RelationKind>, int> kinds = [];
        for (int week = 0; week < weeks; week++)
        {
            if (_game.Now.Relations().Count < 2) free++;
            foreach (Fact fact in Moves())
                if (fact is RelationDue due) _game.Do(change => change.BeginRelation(due.Relation));
                else if (fact is RelationOver over) _game.Do(change => change.EndRelation(over.Relation));
                else if (fact is RelationBrews brews)
                {
                    brewed++;
                    Key<RelationKind> kind = _game.Now.Relation(brews.Relation)!.Kind;
                    kinds[kind] = kinds.GetValueOrDefault(kind) + 1;
                }
            Assert.InRange(_game.Now.Relations().Count, 0, 2);
            Assert.Equal(_game.Now.Relations().Count * 2, _game.Now.Relations().SelectMany(relation => new[] { relation.A, relation.B }).Distinct().Count());
            _game.NextWeek();
        }
        Assert.InRange(24.0 * brewed / free, 0.7, 1.3);
        Assert.Equal(6, kinds.Count);
    }

    [Fact]
    public void OneInFiveComesFromNowhere()
    {
        Id<Unit>[] all = [.. Enumerable.Range(0, 200).Select(_ => _game.Joins(Standing.Merc))];
        Assert.InRange(all.Count(unit => _game.Now.OriginOf(unit) is null), 22, 60);
        Id<Unit> elf = all.First(unit => _game.Now.OriginOf(unit) == Elves), orc = all.First(unit => _game.Now.OriginOf(unit) == Orcs), stranger = all.First(unit => _game.Now.OriginOf(unit) is null);
        Assert.Equal((Tie.Own, Tie.None, Tie.None), (_game.Now.TieTo(elf, Elves), _game.Now.TieTo(orc, Elves), _game.Now.TieTo(stranger, Elves)));
        _game.Between(Elves, Orcs, TradeWar);
        Assert.Equal((Tie.Own, Tie.AtOdds), (_game.Now.TieTo(elf, Elves), _game.Now.TieTo(orc, Elves)));
    }

    [Fact]
    public void NothingBrewsBeforeWeMeetThem()
    {
        TestGame game = Company.New();
        for (int week = 0; week < 200; week++)
        {
            game.Do(FactionsModule.RelationsMove);
            game.NextWeek();
        }
        Assert.Empty(game.Now.Relations());
    }

    private Seq<Fact> Moves() => _game.Do(FactionsModule.RelationsMove);

    private Relation Brews()
    {
        while (true)
        {
            if (Moves().OfType<RelationBrews>().SingleOrDefault() is { } brews) return _game.Now.Relation(brews.Relation)!;
            _game.NextWeek();
        }
    }
}
