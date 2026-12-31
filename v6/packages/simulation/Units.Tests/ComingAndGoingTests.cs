using Misfits.Core;
using Misfits.Testing;
using Xunit;
using static Misfits.Units.Tests.UnitGame;

namespace Misfits.Units.Tests;

public sealed class ComingAndGoingTests
{
    private readonly TestGame _game = New();

    [Fact]
    public void WhoIsNotMetYetIsInNoList()
    {
        Id<Unit> unit = _game.Make(1, AMerc)[0];
        Assert.Empty(_game.Now.Here());
        Assert.Equal((Standing.Unmet, null, 0), (_game.Now.Unit(unit).Standing, _game.Now.Unit(unit).Joined, _game.Now.WeeksWithUs(unit)));
        Assert.Equal("units/not-here", _game.Refused(new Dismiss(unit)));
        _game.WaitUntil(4);
        Assert.Equal([new UnitJoined(unit, Standing.Merc, Arrival.Hired)], _game.Do(change => change.Join(unit, Standing.Merc, Arrival.Hired)));
        Assert.Equal(([unit], 4, 4), (_game.Now.Mercs(), _game.Now.Unit(unit).Joined, _game.Now.Unit(unit).StandingSince));
        Assert.Throws<InvalidOperationException>(() => _game.Do(change => change.Join(unit, Standing.Merc, Arrival.Hired)));
    }

    [Fact]
    public void ACaptiveBecomesAThrallAndStaysWhoTheyAre()
    {
        Id<Unit> unit = _game.Joined(Standing.Captive);
        Unit before = _game.Now.Unit(unit);
        _game.WaitUntil(9);
        Assert.Equal([new StandingChanged(unit, Standing.Captive, Standing.Thrall)], _game.Do(change => change.ChangeStanding(unit, Standing.Thrall)));
        Key<Disposition> bears = _game.Now.Def(before.Archetypes[0]).Disposition;
        Assert.Equal(before with { Standing = Standing.Thrall, StandingSince = 9, Disposition = bears }, _game.Now.Unit(unit));
        Assert.Equal((0, 1), (_game.Now.Captives().Count, _game.Now.Thralls().Count));
        _game.Do(change => change.ChangeStanding(unit, Standing.Captive));
        Assert.Equal(before with { StandingSince = 9 }, _game.Now.Unit(unit));
    }

    [Fact]
    public void WhoIsDismissedLeavesAtTheEndOfTheWeek()
    {
        Id<Unit> goes = _game.Joined(Standing.Merc), stays = _game.Joined(Standing.Merc);
        Assert.Equal([new LeavingSet(goes, Departure.Dismissed)], _game.Must(new Dismiss(goes)));
        _game.Must(new Dismiss(stays));
        Assert.Equal((2, Departure.Dismissed), (_game.Now.Mercs().Count, _game.Now.LeavesBy(goes)));
        Assert.Equal("units/leaves-already", _game.Refused(new Dismiss(goes)));
        Assert.Equal([new LeavingTakenBack(stays, Departure.Dismissed)], _game.Must(new Stay(stays)));
        Assert.Equal("units/stays-anyway", _game.Refused(new Stay(stays)));

        _game.WaitUntil(60);
        Assert.Equal([new UnitLeft(goes, Standing.Merc, Departure.Dismissed)], _game.Do(UnitsModule.LeaversGo));
        Assert.Equal([stays], _game.Now.Here());
        Unit who = _game.Now.Unit(goes);
        Assert.Equal((Standing.Gone, 60, Departure.Dismissed), (who.Standing, who.LeftIn, who.LeftBy));
        _game.WaitUntil(90);
        Assert.Equal((59, 89), (_game.Now.WeeksWithUs(goes), _game.Now.WeeksWithUs(stays)));
        Assert.Equal("units/not-here", _game.Refused(new Dismiss(goes)));
        Assert.Empty(_game.Do(UnitsModule.LeaversGo));
    }

    [Fact]
    public void ACaptiveIsLetGoAndAThrallDismissed()
    {
        Id<Unit> captive = _game.Joined(Standing.Captive), thrall = _game.Joined(Standing.Captive), merc = _game.Joined(Standing.Merc);
        _game.Do(change => change.ChangeStanding(thrall, Standing.Thrall));
        Assert.Equal(("units/is-captive", null, null), (_game.Refused(new Dismiss(captive)), _game.Refused(new Dismiss(thrall)), _game.Refused(new Dismiss(merc))));
        Assert.Equal((null, "units/no-captive", "units/no-captive"), (_game.Refused(new LetGo(captive)), _game.Refused(new LetGo(thrall)), _game.Refused(new LetGo(merc))));
        Assert.Equal([new LetGo(captive)], _game.Now.Choices(captive).Select(choice => choice.Command));
        _game.Must(new LetGo(captive));
        Assert.Equal([new Stay(captive)], _game.Now.Choices(captive).Select(choice => choice.Command));
    }

    [Fact]
    public void WhoRetiresComesBackAsTheyWere()
    {
        Id<Unit> unit = _game.Joined(Standing.Merc);
        Unit before = _game.Now.Unit(unit);
        _game.WaitUntil(50);
        _game.Do(change => change.SetLeaving(unit, Departure.Retired));
        Assert.Throws<InvalidOperationException>(() => _game.Do(change => change.SetLeaving(unit, Departure.LetGo)));
        _game.Do(UnitsModule.LeaversGo);
        Assert.Equal((Standing.Retired, 50), (_game.Now.Unit(unit).Standing, _game.Now.Unit(unit).LeftIn));
        Assert.Empty(_game.Now.Here());
        _game.WaitUntil(90);
        Assert.Equal([new UnitJoined(unit, Standing.Merc, Arrival.Retirement)], _game.Do(change => change.Return(unit)));
        Assert.Equal(before with { BackSince = 91, WeeksAway = 40 }, _game.Now.Unit(unit));
        _game.WaitUntil(100);
        Assert.Equal((59, false), (_game.Now.WeeksWithUs(unit), _game.Now.IsNew(unit)));
    }

    [Fact]
    public void WhenTheContactIsCutARetiredOneIsGoneForGood()
    {
        Id<Unit> unit = _game.Joined(Standing.Merc);
        _game.WaitUntil(20);
        _game.Do(change => change.SetLeaving(unit, Departure.Retired));
        _game.Do(UnitsModule.LeaversGo);
        _game.WaitUntil(30);
        Assert.Equal([new UnitLeft(unit, Standing.Retired, Departure.ContactCut)], _game.Do(change => change.Leave(unit, Departure.ContactCut)));
        Assert.Equal((Standing.Gone, 20, Departure.ContactCut, 19), (_game.Now.Unit(unit).Standing, _game.Now.Unit(unit).LeftIn, _game.Now.Unit(unit).LeftBy, _game.Now.WeeksWithUs(unit)));
        Assert.Throws<InvalidOperationException>(() => _game.Do(change => change.Return(unit)));
    }

    [Fact]
    public void WhoWasNeverOneOfUsGoesWithoutAWord()
    {
        Id<Unit> unit = _game.Make(1, AMerc)[0];
        Assert.Empty(_game.Do(change => change.Leave(unit, Departure.TiredOfWaiting)));
        Assert.Equal(Standing.Gone, _game.Now.Unit(unit).Standing);
    }

    [Fact]
    public void SomebodyIsNewForFourWeeks()
    {
        Id<Unit> unit = _game.Joined(Standing.Merc);
        _game.WaitUntil(4);
        Assert.True(_game.Now.IsNew(unit));
        _game.WaitUntil(5);
        Assert.False(_game.Now.IsNew(unit));
    }

    [Fact]
    public void AThousandWhoLeftChangeNothingForThoseWhoAreHere()
    {
        Id<Unit> stays = _game.Joined(Standing.Merc);
        Seq<Id<Unit>> before = _game.Now.Here();
        Id<Unit>[] others = _game.Make(1_000, AMerc);
        _game.Do(change =>
        {
            foreach (Id<Unit> unit in others)
            {
                change.Join(unit, Standing.Merc, Arrival.Hired);
                change.Leave(unit, Departure.Sold);
            }
        });
        Assert.Equal((before, before), (_game.Now.Here(), _game.Now.Mercs()));
        // A paper of long ago still says who it was, and how they looked.
        Assert.Equal(_game.Now.Unit(others[0]).Name.Given, Assert.IsType<Word>(_game.Now.Plainly(new Somebody(others[0]))).Text);
        Assert.NotNull(_game.Now.Def(_game.Now.Unit(others[0]).Look));

        Assert.Equal(1_000, _game.Do(change => change.Forget(others)).Count);
        Assert.Throws<InvalidOperationException>(() => _game.Now.Unit(others[0]));
        Assert.Throws<InvalidOperationException>(() => _game.Do(change => change.Forget([stays])));
        // Forgotten, but their names don't come again.
        HashSet<string> used = [.. _game.All(_game.Make(500, AMerc)).Select(who => who.Name.Given)];
        Assert.Equal(500, used.Count);
    }

    [Fact]
    public void PeopleAndTraitsChangeWhatSomebodyWasBornWith()
    {
        Id<Unit> unit = _game.Make(1, AMerc with { Leans = [new PeopleLean(Surely, new("orc")), new TraitLean(Surely, new("brave")), new TraitLean(Surely, new("strong"))] })[0];
        Key<AttributeKind> strength = new("strength");
        Unit who = _game.Now.Unit(unit);
        Sum<Amount> born = _game.Now.BornAttribute(unit, strength);
        // Orc, brave and strong; whatever else fell to them stands in the reasons too.
        Assert.Superset(new HashSet<string> { "units/peoples/orc/name", "units/traits/brave/name", "units/traits/strong/name" }, born.Why.Select(why => why.Why.Key).ToHashSet());
        Assert.Equal(who.Attributes[strength] + new Amount(born.Why.Sum(why => why.Plus)), born.Total);
    }

    [Fact]
    public void AllOfThemAreSaved()
    {
        Id<Unit> gone = _game.Joined(Standing.Merc), leaves = _game.Joined(Standing.Merc), unmet = _game.Make(1, ACaptive)[0];
        _game.Do(change => change.Leave(gone, Departure.Escaped));
        _game.Must(new Dismiss(leaves));
        _game.Must(new SetShownPeople([Gender.Woman]));
        (string, string)[] before = [.. new[] { gone, leaves, unmet }.Select(Written)];
        _game.SaveAndLoad();
        Assert.Equal(before, new[] { gone, leaves, unmet }.Select(Written));
        Assert.Equal(([leaves], Departure.Dismissed), (_game.Now.Here(), _game.Now.LeavesBy(leaves)));

        (string, string) Written(Id<Unit> unit) => (_game.Now.Unit(unit).ToString().Replace("ImmutableSortedDictionary", ""), string.Join(", ", _game.Now.SkillsOf(unit).Select(skill => skill.ToString()).Concat([_game.Now.AttackOf(unit).ToString()])));
    }
}
