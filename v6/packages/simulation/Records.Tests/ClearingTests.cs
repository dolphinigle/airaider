using Misfits.Calendar;
using Misfits.Core;
using Misfits.Events;
using Misfits.Relations;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Records.Tests;

/// <summary>At a year's end: who is forgotten, and who never is.</summary>
public sealed class ClearingTests
{
    private readonly TestGame _game = New();
    private readonly Id<Unit> _ann, _bera, _eve;

    public ClearingTests()
    {
        (_ann, _bera, _eve) = (_game.Joins(Standing.Merc, "melee"), _game.Joins(Standing.Merc, "melee"), _game.Joins(Standing.Captive, "melee"));
        _game.HasNoFamily();
        _game.Do(change => change.All(RecordState.History, System.Collections.Immutable.ImmutableSortedDictionary<int, Chapter>.Empty));
    }

    [Fact]
    public void WhoeverIsGoneAndNamedByNothingIsForgottenAtTheYearsEnd()
    {
        Leaves(_eve);
        _game.Do(RecordsModule.CloseWeek);
        Assert.True(IsKnown(_eve)); // the year isn't over
        YearEnds();
        Assert.Equal((false, true), (IsKnown(_eve), IsKnown(_bera)));
    }

    [Fact]
    public void AMemoryKeepsThemForAsLongAsSomebodyWhoSharesItStays()
    {
        Share(_eve, _bera);
        Leaves(_eve);
        YearEnds();
        Assert.True(IsKnown(_eve)); // Bera remembers her
        Leaves(_bera);
        YearEnds();
        // The two remember each other, and nobody else does.
        Assert.Equal((false, false), (IsKnown(_eve), IsKnown(_bera)));
        Assert.DoesNotContain(_game.Now.Of(RecordState.History.Table).SelectMany(chapter => chapter.Value.Memories).SelectMany(memory => memory.People), one => one.Unit == _eve || one.Unit == _bera);
    }

    [Fact]
    public void FamilyKeepsThemAndWhomTheyRemember()
    {
        _game.IsParentOf(_game.Joins(Standing.Merc, "melee"), _ann, _bera);
        Share(_eve, _bera);
        Leaves(_eve);
        Leaves(_bera);
        YearEnds();
        Assert.Equal((true, true), (IsKnown(_eve), IsKnown(_bera)));
    }

    [Fact]
    public void AWholeFamilyThatIsGoneGoesWithItsTree()
    {
        _game.IsParentOf(_eve, _bera);
        Leaves(_eve);
        Leaves(_bera);
        YearEnds();
        Assert.Equal((false, false), (IsKnown(_eve), IsKnown(_bera)));
        Assert.Empty(NamedSomewhere().OfType<Id<Person>>());
    }

    [Fact]
    public void WhomAnyPaperNamesStaysForGood()
    {
        _game.IsInThePaper(_game.Now.Defs<Event>()[0].Key, _eve, null);
        Leaves(_eve);
        YearEnds();
        _game.NextWeek();
        YearEnds();
        Assert.True(IsKnown(_eve));
    }

    [Fact]
    public void WhoeverIsRetiredStaysThoughNothingNamesThem()
    {
        _game.Do(change => change.SetLeaving(_bera, Departure.Retired));
        _game.Do(UnitsModule.LeaversGo);
        YearEnds();
        Assert.Equal(Standing.Retired, _game.Now.Unit(_bera).Standing);
    }

    [Fact]
    public void OfAVeryOldCompanyNothingNamesAnybodyForgotten()
    {
        TestGame old = FullFort.VeryOld();
        HashSet<Id<Unit>> known = [.. Known(old)];
        // As many as its papers name are left of all who are gone, and a few more to whom those lead.
        Assert.InRange(known.Count(unit => old.Now.Unit(unit).Standing == Standing.Gone), FullFort.News, FullFort.Gone / 2);
        Assert.DoesNotContain(NamedSomewhere(old).OfType<Id<Unit>>(), unit => !known.Contains(unit));
    }

    private bool IsKnown(Id<Unit> unit) => Known(_game).Contains(unit);

    private static IEnumerable<Id<Unit>> Known(TestGame game) => game.Now.AllThatIsKept().Where(row => row.Value is Unit).Select(row => (Id<Unit>)row.Key!);

    private HashSet<object> NamedSomewhere() => NamedSomewhere(_game);

    private static HashSet<object> NamedSomewhere(TestGame game) => [.. game.Now.AllThatIsKept().SelectMany(row => Mentions.IdsIn(row.Key, row.Value))];

    private void Share(params Id<Unit>[] people) => _game.Do(change => change.Remember(Happening.Healed, people.Select(unit => new Witness(unit, RoleIn.Subject)).ToSeq()));

    private void Leaves(Id<Unit> unit) => _game.Do(change => change.Leave(unit, Departure.Dismissed));

    private void YearEnds()
    {
        while (_game.Now.WeekOfYear(_game.Now.Week()) != _game.Now.WeeksInYear()) _game.NextWeek();
        _game.Do(RecordsModule.CloseWeek);
        _game.NextWeek();
    }
}
