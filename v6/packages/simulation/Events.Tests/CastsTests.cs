using Misfits.Core;
using Misfits.Relations;
using Misfits.Retirement;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;

namespace Misfits.Events.Tests;

/// <summary>Who plays in an event, and by which of its stories it is told.</summary>
public sealed class CastsTests
{
    private readonly TestGame _game = Company.New(Company.Farm, Company.Kitchen).HasReadAll();

    /// <summary>All that is asked of them is so, the story is written for such as them, and they are here.</summary>
    [Fact]
    public void WhoPlaysFitsAndIsHere()
    {
        for (int number = 0; number < 8; number++) _game.Joins(number % 4 == 3 ? Standing.Thrall : Standing.Merc);
        Id<Unit> you = _game.Now.Mercs()[0], away = _game.Now.Thralls()[0];
        _game.Becomes(you, who => who with { IsAvatar = true });
        _game.Do(change => change.SetDuty(away, new(DutyKind.Escaped)));
        int told = 0;
        _game.Do(change =>
        {
            foreach ((int number, Event row) in change.Now.Defs<Event>().Where(row => row.Comes == Comes.Random).Index())
            {
                if (Casts.Find(change.Now, change.Dice("test", number), row, of: null) is not { } telling) continue;
                told++;
                Assert.Null(telling.Story.Off);
                Assert.True(telling.A != telling.B || telling.A is null);
                foreach ((Played? played, Gender? gender, Id<Unit>? who, StoryPart part) in new[] { (row.Cast.A, telling.Story.A, telling.A, StoryPart.A), (row.Cast.B, telling.Story.B, telling.B, StoryPart.B) })
                {
                    Assert.Equal(played is null, who is null);
                    if (who is not { } unit) continue;
                    Unit one = change.Now.Unit(unit);
                    Assert.Equal((gender ?? one.Gender, true, true), (one.Gender, change.Now.IsHere(unit), unit != away));
                    Assert.Equal(played switch { Played.Merc => Standing.Merc, Played.Thrall => Standing.Thrall, Played.Captive => Standing.Captive, _ => one.Standing }, one.Standing);
                    if (row.Romantic.Contains(part)) Assert.NotEqual(you, unit);
                    if (unit == you && part == StoryPart.A) Assert.False(telling.Story.NotForAvatar);
                }
                if (telling.A != you) Assert.False(telling.Story.OnlyForAvatar);
            }
        });
        Assert.InRange(told, 500, 6_000);
    }

    /// <summary>The one part for somebody who isn't here any more.</summary>
    [Fact]
    public void AHomeIsVisitedWhereOneOfOursRetiredTo()
    {
        Id<Unit>[] retire = [.. Enumerable.Range(0, 12).Select(_ => _game.Joins(Standing.Merc))];
        Id<Unit> bob = _game.Joins(Standing.Merc);
        Event[] visits = [.. _game.Now.Defs<Event>().Where(row => row.Cast.A == Played.Retired && row.When.Count == 1)];
        _game.Do(change => Assert.All(visits, row => Assert.Null(Casts.Find(change.Now, change.Dice("test", 1), row, of: null))));
        _game.Do(change =>
        {
            foreach (Id<Unit> unit in retire) change.SetLeaving(unit, Departure.Retired);
        });
        _game.Do(UnitsModule.LeaversGo);
        _game.Do(change =>
        {
            Telling[] told = [.. visits.Select(row => Casts.Find(change.Now, change.Dice("test", 1), row, of: null)).OfType<Telling>()];
            Assert.NotEmpty(told);
            Assert.All(told, telling => Assert.Equal((((RetiredLivesIn)telling.Row.When[0]).Home, telling.Row.Cast.B is null ? null : bob), (change.Now.EpilogueOf(telling.A!.Value)!.Home, telling.B)));
        });
    }

    /// <summary>Only the player says whom their own person loves, and so nobody else may love that one.</summary>
    [Fact]
    public void WhoIsMarriedToYouIsNobodysLover()
    {
        Id<Unit> you = _game.Joins(Standing.Merc), yours = _game.Joins(Standing.Merc);
        _game.Becomes(you, who => who with { IsAvatar = true });
        _game.Do(change => change.Marry(you, yours));
        Event[] romantic = [.. _game.Now.Defs<Event>().Where(row => row.Comes == Comes.Random && row.Romantic.Contains(StoryPart.A) && row.Cast is { A: Played.Merc or Played.Either, B: null })];
        Assert.NotEmpty(romantic);
        _game.Do(change => Assert.All(romantic, row => Assert.Null(Casts.Find(change.Now, change.Dice("test", 1), row, of: null))));
    }
}
