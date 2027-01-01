using Misfits.Core;
using Misfits.Factions;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;

namespace Misfits.Finds.Tests;

/// <summary>The buildings that look for people, and their notices: Finds.md rule 15.</summary>
public sealed class SearchingTests
{
    private static readonly Key<BuildingKind> Inn = new("inn"), Market = new("captive-market");
    private static readonly Seat Recruiter = new(Inn, "recruiter"), Trafficker = new(Market, "trafficker");
    private static readonly Key<Skill> Cooking = new("cooking");

    [Fact]
    public void WhoeverWorksThereFindsOneAWeek()
    {
        TestGame game = Company.With(Inn, 4);
        Id<Unit> recruiter = game.JoinsPlain(Standing.Merc, "leadership", 12);
        game.Must(new GiveJob(recruiter, Recruiter));
        WorkAWeek(game);
        Find find = Assert.Single(game.Now.Unopened());
        Assert.Equal((FindKind.Recruit, Inn), (find.Kind, find.From.Building));
        Assert.Equal([recruiter], find.From.BroughtBy);
    }

    [Fact]
    public void NobodyThereNobodyFound()
    {
        TestGame game = Company.With(Inn, 4);
        WorkAWeek(game);
        Assert.Empty(game.Now.Unopened());
    }

    [Fact]
    public void ACaptiveNeedsAPen()
    {
        TestGame game = Company.With(Market, 1);
        game.Must(new GiveJob(game.JoinsPlain(Standing.Merc, "leadership", 5), Trafficker));
        WorkAWeek(game);
        Assert.Equal(FindKind.Captive, game.Now.Unopened().Single().Kind);
        while (Captives.Pens.FreePens(game.Now) > 0) game.Joins(Standing.Captive);
        WorkAWeek(game);
        Assert.Single(game.Now.Unopened());
    }

    [Fact]
    public void ANoticeAsksOnlyForWhatItCan()
    {
        TestGame game = Company.With(Inn, 4);
        Assert.Equal("finds/asks-for-no-skill", game.Refused(Asks(Cooking)));
        Assert.Equal("finds/asks-for-no-people", game.Refused(new SetWish(Inn, Wish.None with { Genders = [Gender.Man] })));
        game = Company.With(Inn, 4, new Key<UpgradeKind>("inn/mercs-wanted-sign"));
        game.Must(Asks(Cooking));
        Assert.True(game.Now.Holds([new WishIsSet(LeanWish.Skill)], Cast.Nobody));
        Assert.False(game.Now.Holds([new WishIsSet(LeanWish.People)], Cast.Nobody));
        Assert.Null(game.Refused(new SetWish(Inn, Wish.None)));
    }

    [Fact]
    public void TheSkillAskedForStandsInPlaceOfTheSureOne()
    {
        TestGame game = Company.With(Inn, 4, new Key<UpgradeKind>("inn/mercs-wanted-sign"));
        game.Must(Asks(Cooking));
        Find[] finds = game.Come(400, new(FindKind.Recruit, Star.Of(3)), Looting.Gift with { Building = Inn });
        Assert.All(finds, find => Assert.True(find.Leans is [SkillLean { Skill: var skill, AtLeast.Halves: 6 }] && skill == Cooking));
        Assert.InRange(finds.Count(find => find.Leans[0].Strength.Name == "probably"), 360, 400); // but for those who surely have it
        Assert.InRange(finds.Count(find => game.Now.SkillsOf(find.Unit!.Value) is var skills && skills.TryGetValue(Cooking, out OwnSkill? own) && own.Star >= Star.Of(3)), 280, 345);
        // Only of those it finds itself.
        Assert.Contains(game.Come(20, new(FindKind.Recruit, Star.Of(3))), find => find.Leans is [SkillLean { Skill: var skill }] && skill != Cooking);
        // With one star there is no sure one: it stands there with the fewest.
        Assert.All(game.Come(5, new(FindKind.Recruit, Star.Lowest), Looting.Gift with { Building = Inn }), find => Assert.Equal(Company.Stars(1.5), Assert.IsType<SkillLean>(find.Leans.Single()).AtLeast));
    }

    [Theory]
    [InlineData(80, "inn/races-wanted-notice")]
    [InlineData(95, "inn/races-wanted-notice", "inn/sketched-notice")]
    [InlineData(99, "inn/races-wanted-notice", "inn/sketched-notice", "inn/painted-notice")]
    public void PeoplesAndGendersByTheBestNotice(int percent, params string[] notices)
    {
        TestGame game = Company.With(Inn, 4, [.. notices.Select(notice => new Key<UpgradeKind>(notice))]);
        game.Do(change =>
        {
            foreach (string faction in new[] { "elven-woods", "wolfkin-tribes" }) change.GiveFirst(new(faction), new(FirstKind.PeopleBlueprint));
        });
        game.Must(new SetWish(Inn, new(null, [new("elf"), new("wolfkin")], [Gender.Woman], ForAll: true)));
        Find[] finds = game.Come(500, new(FindKind.Recruit, Star.Of(2)));
        PeopleLean[] peoples = [.. finds.Select(find => find.Leans.OfType<PeopleLean>().Single())];
        Assert.All(peoples, lean => Assert.Equal(Share.Percent(percent), game.Now.Def(lean.Strength).Chance));
        Assert.InRange(peoples.Count(lean => lean.People.Name == "elf"), 200, 300);
        Assert.InRange(finds.Count(find => game.Now.Unit(find.Unit!.Value).Gender == Gender.Woman), 5 * (percent + (100 - percent) / 2) - 45, 500);
        // Promised otherwise, it asks in vain; and captives are not its business.
        Assert.Equal("orc", game.Comes(new(FindKind.Recruit, Star.Of(2)) { Leans = [new PeopleLean(new("guaranteed"), new("orc"))] }).Leans.OfType<PeopleLean>().Single().People.Name);
        Assert.Empty(game.Comes(new(FindKind.Captive, Star.Of(2))).Leans.OfType<PeopleLean>());
        // Not for all: only for its own.
        game.Must(new SetWish(Inn, new(null, [new("elf")], [], ForAll: false)));
        Assert.Empty(game.Comes(new(FindKind.Recruit, Star.Of(2))).Leans.OfType<PeopleLean>());
    }

    private static SetWish Asks(Key<Skill> skill) => new(Inn, Wish.None with { Skill = skill });

    private static void WorkAWeek(TestGame game)
    {
        foreach (Step step in game.Now.Run().ToArray()) game.Do(step);
        game.NextWeek();
        game.Do(FindsModule.NewcomersCome);
    }
}
