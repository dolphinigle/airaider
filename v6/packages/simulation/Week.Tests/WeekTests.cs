using Misfits.Asks;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Epithets;
using Misfits.Finds;
using Misfits.Factions;
using Misfits.Fort;
using Misfits.Needs;
using Misfits.Prestige;
using Misfits.Quests;
using Misfits.Relations;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Week.Tests;

public sealed class WeekTests
{
    private static readonly Key<BuildingKind> MessHall = new("mess-hall");

    public static TheoryData<int> Companies => [.. Enumerable.Range(1, 25)];

    /// <summary>The most important test of the module: a hundred weeks.</summary>
    [Theory]
    [MemberData(nameof(Companies))]
    public void TheWeekComesAsForeseen(int number)
    {
        PlayedByChance company = new(number);
        for (int week = 0; week < 4; week++)
        {
            company.PlayAWeek();
            Forecast foreseen = company.Game.Now.Forecast();
            Seq<Fact> told = company.Game.Must(new EndWeek());
            Seq<Fact> ofTheWeek = told.TakeWhile(fact => fact is not WeekEnded).ToSeq();
            Id<Unit>[] inOtherSpirits = [.. LevelsIn(foreseen.Told).Except(LevelsIn(ofTheWeek)).Select(one => one.Unit)];
            Assert.Equal(Foreseeable(foreseen.Told, inOtherSpirits), Foreseeable(ofTheWeek, inOtherSpirits));
            Reading now = company.Game.Now;
            Assert.Equal(foreseen.Stock.Where(IsSomething), now.Everything().Union(foreseen.Stock.Select(one => one.What)).Order().Select(what => new Outlook(what, now.Held(what) - NewsBrought(now, what), now.LastWeek(what))).Where(IsSomething));
        }
    }

    private static bool IsSomething(Outlook one) => one.After != Amount.Zero || one.Page != BookPage.Blank;

    private static IEnumerable<(Id<Unit> Unit, int Level)> LevelsIn(Seq<Fact> told) => told.OfType<SpiritsSet>().Select(set => (set.Unit, set.Level));

    /// <summary>The news is the next week's, and so stands in its book.</summary>
    private static Amount NewsBrought(Reading now, Holding what) => now.ThisWeek(what).Entries.Aggregate(Amount.Zero, (sum, entry) => sum + entry.Amount);

    /// <summary>
    /// Words are asked for somebody under a cover, too, and no forecast tells that there is somebody. Nor does one tell which quests go: it doesn't know of the squad's how it ended.
    /// </summary>
    private static IEnumerable<Fact> Foreseeable(Seq<Fact> told, Id<Unit>[] inOtherSpirits)
    {
        bool isShort = told.OfType<PrestigeShort>().Any(one => one.Covered != Share.All);
        return told.Where(fact => !IsAmongPeople(fact) && !IsOfFactions(fact) && !IsAnEpithet(fact) && fact is not Asked and not QuestGone && !(RisenIn(fact) is { } risen && inOtherSpirits.Contains(risen))).Select(fact => ButForWhatIsHidden(fact, isShort, inOtherSpirits));
    }

    /// <summary>Who rose a level. Whether one comes hangs on what their spirits carry.</summary>
    private static Id<Unit>? RisenIn(Fact fact) => fact switch { SkillLevelRose skill => skill.Unit, LevelRose all => all.Unit, _ => null };

    /// <summary>What people are to each other only shows when the week is over.</summary>
    private static bool IsAmongPeople(Fact fact) => fact.GetType().Assembly == typeof(RelationsModule).Assembly;

    /// <summary>What a faction thinks of us hangs on the quest too.</summary>
    private static bool IsOfFactions(Fact fact) => fact.GetType().Assembly == typeof(FactionsModule).Assembly;

    /// <summary>Nor does who earned a name, and which, and what it wins the fort.</summary>
    private static bool IsAnEpithet(Fact fact) => fact is EpithetEarned or DecorationWon or CollectionGrew { Collection: Measure.Epithets };

    /// <summary>
    /// Nor do the moods it brings. They weigh whole points, so the rest must be as foreseen, unless only a part of all is left. And who is under a cover takes a number, which the
    /// next find then hasn't.
    /// </summary>
    private static Fact ButForWhatIsHidden(Fact fact, bool isShort, Id<Unit>[] inOtherSpirits) => fact switch
    {
        SpiritsSet set => set with { Now = isShort ? Amount.Zero : new((set.Now.Hundredths % 100 + 100) % 100), Level = 0 },
        // How much somebody learns above what their spirits carry, hangs on those.
        XpGained gained when inOtherSpirits.Contains(gained.Unit) => gained with { Xp = Amount.Zero, Why = Unlearned.None },
        FindCame came => came with { Find = default },
        _ => fact,
    };

    [Fact]
    public void TheForecastChangesNothing()
    {
        PlayedByChance company = new(number: 3);
        company.PlayAWeek();
        Forecast first = company.Game.Now.Forecast();
        Assert.NotEmpty(first.Told);
        Assert.Equal((1, first), (company.Game.Now.Week(), company.Game.Now.Forecast()));
    }

    [Fact]
    public void WhatCostsGoldComesBeforeGoldShrinks()
    {
        TestGame game = Company.New();
        Id<Unit>[] paid = [.. Enumerable.Range(0, 10).Select(_ => game.JoinsPlain(Standing.Merc, "lore", 21))];
        game.Hold(("gold", 570));
        game.Must(new EndWeek());
        // 570 - 30 of wages = 540; 2.3% of it is 12.42, in whole gold 12. The other way round it would be 527.
        Assert.Equal((10, Much(528)), (paid.Length, game.Held("gold")));
    }

    [Fact]
    public void WhatIsMadeThisWeekFeedsThisWeek()
    {
        TestGame game = Company.New(MessHall, Farm);
        Id<Unit> farmer = game.JoinsPlain(Standing.Merc, "nature", 1);
        game.Must(new GiveJob(farmer, Farmer));
        Key<Recipe> vegetables = game.Now.Unlocked(Farm).First(recipe => recipe.Makes.Name == "vegetables").Key;
        game.Must(new Paint(Farm, 0, vegetables));
        game.Hold(("vegetables", 0), ("water", 5), ("wood", 5));
        Seq<Fact> told = game.Must(new EndWeek());
        Assert.DoesNotContain(told, fact => fact is WentHungry or NeedShort);
        Assert.Equal(Much(5.25 - 1), game.Held("vegetables"));
    }

    [Fact]
    public void ASkillRisesAsFarAsTheMoraleOfThisWeekAllows()
    {
        TestGame game = Company.New(Farm);
        Id<Unit> farmer = game.JoinsPlain(Standing.Merc, "nature", 3);
        game.Must(new GiveJob(farmer, Farmer));
        game.Must(new Paint(Farm, 0, game.Now.Unlocked(Farm)[0].Key));
        game.Do(change => change.SetCarried(farmer, 2, 2));
        // Rations and going without clothes: next to nothing, so nobody learns above level 1.
        Assert.Equal([(farmer, 1)], game.Now.LevelsNextWeek());
        Seq<Fact> told = game.Must(new EndWeek());
        Assert.Equal(Unlearned.AboveCarried, told.OfType<XpGained>().Single(xp => xp.Unit == farmer).Why);
        game.Do(change => change.GiveMood(farmer, new("my-love"), Amount.Of(900), weeks: 5));
        Assert.True(game.Now.LevelsNextWeek()[0].Level >= 3);
        Assert.Equal(Unlearned.None, game.Must(new EndWeek()).OfType<XpGained>().Single(xp => xp.Unit == farmer).Why);
    }

    [Fact]
    public void WhoeverIsDismissedWorksTheWeekAndIsPaid()
    {
        TestGame game = Company.New(Farm);
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "nature", 5);
        game.Must(new GiveJob(ann, Farmer));
        game.Must(new Paint(Farm, 0, game.Now.Unlocked(Farm)[0].Key));
        game.Hold(("gold", 10));
        game.Do(change => change.SetLeaving(ann, Departure.Dismissed));
        Seq<Fact> told = game.Must(new EndWeek());
        Assert.Contains(told, fact => fact is XpGained xp && xp.Unit == ann);
        Assert.Contains(new WagesPaid(Amount.Of(1)), told);
        Assert.False(game.Now.IsHere(ann));
        Assert.Null(game.Now.SeatOf(ann));
    }

    [Fact]
    public void TooManyAtWorkAreTheOneThingItWaitsFor()
    {
        TestGame game = Company.New(Farm, Kitchen, Smithy, Torture, Watchtower);
        Assert.Null(game.Refused(new EndWeek()));
        Seat[] seats = [Farmer, Cook, Torturer, Laborer, Overseer, new(Smithy, "smith")];
        foreach (Seat seat in seats) game.Must(new GiveJob(game.JoinsPlain(Standing.Merc, game.Now.JobOf(seat)!.Skill!.Value.Name, 1), seat));
        Assert.Equal((Much(1), "week/too-many-at-work"), (game.Now.OverManpower(), game.Refused(new EndWeek())));
    }

    [Fact]
    public void TheNextWeekBeginsWhenThisOneIsOver()
    {
        TestGame game = Company.New();
        Seq<Fact> told = game.Must(new EndWeek());
        Assert.Equal((new WeekEnded(1), new WeekBegan(2), 2), (told.OfType<WeekEnded>().Single(), told[^1], game.Now.Week()));
    }
}
