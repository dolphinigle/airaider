using Misfits.Core;
using Misfits.Factions;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Quests;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Training;
using Misfits.Units;
using Misfits.Vacation;
using Misfits.Work;
using Xunit;

namespace Misfits.Week.Tests;

/// <summary>What the biggest company costs.</summary>
public sealed class FullFortTests
{
    private const double MostOfAWeek = 20, MostOfAClick = 1, MostOfAChance = 5, MostOfASave = 1, MostOfAnOldSave = 4;

    [Fact]
    public void EverythingInItIsAtItsFullest()
    {
        TestGame game = FullFort.New();
        Assert.Equal((FullFort.Mercs, FullFort.Thralls), (game.Now.Mercs().Count, game.Now.Thralls().Count));
        Assert.Equal(4, game.Now.OnVacation().Count(guest => game.Now.Unit(guest.Unit).Standing == Standing.Merc));
        Assert.All(game.Now.Defs<BuildingKind>(), building => Assert.Equal(building.HighestTier, game.Now.Standing(building.Key)?.Tier));
        // There are more seats than people, and nobody for some of the rarest skills.
        Assert.InRange(game.Now.WithoutJob().Count, 4, 10);
        // The factions teach the highest of nine buildings.
        Assert.All(game.Now.Defs<UpgradeKind>().Where(upgrade => upgrade.Group != UpgradeGroup.Room), upgrade =>
            Assert.Equal(!upgrade.NeedsBlueprint || game.Now.Defs<Faction>().Any(faction => faction.Crown == upgrade.Building), game.Now.HasUpgrade(upgrade.Key)));
        Assert.All(game.Now.Defs<Faction>(), faction => Assert.True(game.Now.FavourOf(faction.Key) >= Amount.Of(1_000)));
        Assert.Empty(game.Now.WithoutBed(Standing.Merc).Concat(game.Now.WithoutBed(Standing.Thrall)));
    }

    /// <summary>It is found without counting everybody's weeks.</summary>
    [Fact]
    public void TheBestTeacherIsTheFirstOfAllWhoCouldTeach()
    {
        Reading now = FullFort.New().Now;
        int found = 0;
        foreach (Id<Unit> pupil in now.Company())
            foreach ((Key<Skill> skill, OwnSkill own) in now.SkillsOf(pupil))
                foreach (int? goal in new int?[] { null, own.Level + 1, own.Level + 4 })
                {
                    PossibleTeacher? best = now.BestTeacher(pupil, skill, goal);
                    Assert.Equal(now.CouldTeach(pupil, skill, goal).FirstOrDefault(), best);
                    if (best is not null) found++;
                }
        Assert.True(found > 100, $"{found} found");
    }

    [Fact]
    public void NothingInItCostsMuchAndNobodyWhoLeftCostsAnything()
    {
        TestGame full = FullFort.New(), old = FullFort.VeryOld();
        // The first time everything is worked out once.
        full.Must(new EndWeek());
        old.Must(new EndWeek());
        foreach ((double most, Action<TestGame> act) in new (double, Action<TestGame>)[]
        {
            (MostOfAWeek, game => game.Now.Forecast()),
            (MostOfAWeek, game => game.Must(new EndWeek())),
            (MostOfAWeek, WithAQuest),
            (MostOfAClick, game => game.Now.Choices(game.Now.Mercs()[0])),
            (MostOfAClick, game => game.Now.Candidates(Company.Cook)),
            (MostOfAClick, game => game.Now.Choices(new Item(new("book-of-any-skill"), Company.Stars(3)))),
            (MostOfAClick, game => game.Now.If(new TakeOffJob(game.Now.Mercs()[0]), after => after.Now.TurnOf(Company.Kitchen))),
            (MostOfAClick, game => game.Must(new BuyTiles([new(Company.Kitchen, 1)]))),
        })
        {
            double now = MemoryUse.Megabytes(() => act(full)), then = MemoryUse.Megabytes(() => act(old));
            Assert.InRange(now, 0, most);
            Assert.InRange(then, 0, now * 1.1 + 0.05);
        }
    }

    [Fact]
    public void AChanceCostsLittleOnceTheCompanyIsKnown()
    {
        foreach (TestGame game in new[] { FullFort.New(), FullFort.VeryOld() })
        {
            game.Must(new ClearSquad());
            Reading beside = game.Beside();
            foreach (Quest first in game.Now.Board().SkipLast(1)) beside.Get(Chances.OfCard, first.Id);
            double now = MemoryUse.Megabytes(() => Assert.NotNull(beside.Get(Chances.OfCard, game.Now.Board()[^1].Id)));
            Assert.InRange(now, 0, MostOfAChance);
        }
    }

    [Fact]
    public void TheSavesStaySmallAndLoadTheSameGame()
    {
        foreach ((TestGame game, double most) in new[] { (FullFort.New(), MostOfASave), (FullFort.VeryOld(), MostOfAnOldSave) })
        {
            byte[] saved = game.Saved();
            Assert.InRange(saved.Length / 1e6, 0, most);
            Forecast before = game.Now.Forecast();
            game.SaveAndLoad();
            Assert.Equal(before, game.Now.Forecast());
            Assert.Equal(saved, game.Saved());
        }
    }

    private static void WithAQuest(TestGame game)
    {
        FullFort.PlanTheHardest(game);
        Assert.Single(game.Must(new EndWeek()).OfType<QuestEnded>());
    }
}
