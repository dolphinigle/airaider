using Misfits.Core;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Views.Tests;

public sealed class PickingTests
{
    [Fact]
    public void FiltersOfOneGroupAddUpAndGroupsNarrow()
    {
        TestGame game = New();
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "melee", 5), bob = game.JoinsPlain(Standing.Merc, "cooking", 4), tom = game.JoinsPlain(Standing.Thrall, "melee", 3);
        game.Hurt(bob, 1);
        Assert.Equal([ann, bob], Shown(PersonFilter.Mercs));
        Assert.Equal([ann, bob, tom], Shown(PersonFilter.Mercs, PersonFilter.Thralls));
        Assert.Equal([ann], Shown(PersonFilter.Mercs, PersonFilter.Melee));
        Assert.Equal([bob], Shown(PersonFilter.Hurt));

        IEnumerable<Id<Unit>> Shown(params PersonFilter[] filters) => game.Now.Roster().By(PickedBy.Everybody with { Filters = [.. filters] }).Select(person => person.Unit);
    }

    [Fact]
    public void WhoLacksTheSkillComesLastAndIsPale()
    {
        TestGame game = New();
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "cooking", 9), bob = game.JoinsPlain(Standing.Merc, "smithing", 2), tom = game.JoinsPlain(Standing.Thrall, "smithing", 6);
        SortBy smithing = new(SortKind.Skill, "smithing");
        Seq<PersonView> shown = game.Now.Roster().By(new([], smithing));
        Assert.Equal([tom, bob, ann], shown.Select(person => person.Unit));
        Assert.Equal([false, false, true], shown.Select(person => person.Lacks(smithing)));
    }

    /// <summary>However much they know: the list comes with the newest first.</summary>
    [Fact]
    public void TheNewestStaysFirst()
    {
        TestGame game = New(Prison);
        Id<Unit> old = game.JoinsPlain(Standing.Captive, "melee", 8);
        game.NextWeek();
        Id<Unit> late = game.JoinsPlain(Standing.Captive, "melee", 1);
        Assert.Equal([late, old], game.Now.CaptiveList().By(new([], new(SortKind.Newest))).Select(person => person.Unit));
    }

    /// <summary>A captive joins when they become one of us, not when they are caught (D-1103 point 4777).</summary>
    [Fact]
    public void WhoeverJoinedFirstStandsFirst()
    {
        TestGame game = New();
        Id<Unit> caught = game.JoinsPlain(Standing.Captive, "melee", 9), first = game.JoinsPlain(Standing.Merc, "melee", 1);
        game.NextWeek();
        game.Do(change => change.ChangeStanding(caught, Standing.Thrall));
        Id<Unit> late = game.JoinsPlain(Standing.Merc, "melee", 20);
        Assert.Equal([first, caught, late], game.Now.Roster().By(new([], new(SortKind.Joined))).Select(person => person.Unit));
    }

    [Fact]
    public void WhoWorksTogetherStandsTogether()
    {
        Seq<PersonView> shown = FullFort.New().Now.Roster().By(new([], new(SortKind.Place)));
        string[] places = [.. shown.Select(person => person.Place?.Name ?? "")];
        // As often as another place begins, there is a place: none begins twice.
        Assert.Equal(places.Distinct().Count(), 1 + places.Zip(places.Skip(1)).Count(pair => pair.First != pair.Second));
    }

    [Fact]
    public void AFilterIsTurnedOnAndOff() =>
        Assert.Equal(PickedBy.Everybody, PickedBy.Everybody.Turned(PersonFilter.Idle).Turned(PersonFilter.Idle));
}
