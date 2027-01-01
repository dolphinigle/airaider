using Misfits.Core;
using Misfits.Finds;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Views.Tests;

/// <summary>What lies unopened, and what is shown as it is opened.</summary>
public sealed class FortuneTests
{
    private static readonly Key<Strength> Sure = new("guaranteed");
    private static readonly Source FromQuest = new(Line.Of("test/from"), WeWereThere: true), FromPrison = new(Line.Of("test/from"), WeWereThere: false) { Building = Prison };
    private readonly TestGame _game = New(Prison);

    [Fact]
    public void TheBestStandsFirstWithWhatIsPromisedAndWhereItComesFrom()
    {
        Comes(new(FindKind.Captive, Star.Lowest), FromPrison);
        Comes(new(FindKind.Recruit, Star.Of(4)) { Leans = [new SkillLean(Sure, new("melee"), Star.Of(4)), new PeopleLean(Sure, new("elf"))] }, FromQuest);
        FortuneView page = _game.Now.FortuneView();
        Assert.Equal((2, 5, 0), (page.Finds.Count, page.AtOnce, page.Waiting));
        FindView best = page.Finds[0], other = page.Finds[1];
        Assert.Equal((FindKind.Recruit, Star.Of(4), SourceKind.Quest), (best.Kind, best.Star, best.From.Kind));
        Assert.Equal([Share.All, Share.All], best.Leans.Select(lean => lean.Chance));
        Assert.Contains(best.Cover.Of, new[] { "melee", "elf" });
        Assert.Equal((SourceKind.Building, "prison", null), (other.From.Kind, other.From.Of, other.Cover.Of));
    }

    [Fact]
    public void TheCoversOfManyAreOfEachKindInTurnAndStayTheSame()
    {
        for (int i = 0; i < 40; i++) Comes(new(FindKind.Recruit, Star.Of(3)) { Leans = [new SkillLean(Sure, new("melee"), Star.Of(3)), new PeopleLean(Sure, new("elf"))] }, FromQuest);
        FindView[] before = [.. _game.Now.FortuneView().Finds];
        Assert.Equal(4, before.Select(find => find.Cover).Distinct().Count());
        _game.Must(new Week.EndWeek());
        // Somebody else may have come with the week.
        Assert.Equal(before, _game.Now.FortuneView().Finds.Where(find => before.Any(one => one.Id == find.Id)));
    }

    [Fact]
    public void OpenedEachShowsWhatItWas()
    {
        Comes(new(FindKind.Recruit, Star.Of(4)), FromQuest);
        Comes(new(FindKind.Captive, Star.Of(2)), FromQuest);
        Comes(new(FindKind.Relic, Star.Of(3)) { Level = 10 }, FromQuest);
        Comes(new(FindKind.Chest, Star.Of(5)), FromQuest);
        FortuneView before = _game.Now.FortuneView();
        RevealView shown = Open(before.Finds);
        Assert.Equal(before.Finds.Select(find => find.Id), shown.Finds.Select(find => find.Covered.Id));
        PersonRevealed recruit = shown.Finds.OfType<PersonRevealed>().Single(one => one.Covered.Kind == FindKind.Recruit), captive = shown.Finds.OfType<PersonRevealed>().Single(one => one.Covered.Kind == FindKind.Captive);
        Assert.Equal((Standing.Merc, Standing.Captive), (recruit.Who.Standing, captive.Who.Standing));
        Assert.True(recruit.Star >= Star.Of(4) && recruit.Who.Skills.Count > 0 && recruit.Who is { Spirits: null, Captive: null });
        RelicRevealed relic = Assert.Single(shown.Finds.OfType<RelicRevealed>());
        Assert.NotEmpty(relic.Bonuses);
        Assert.All(relic.Bonuses, bonus => Assert.True(bonus.Plus is not null ^ bonus.Share is not null));
        ChestRevealed chest = Assert.Single(shown.Finds.OfType<ChestRevealed>());
        Assert.InRange(chest.Ours.Count + chest.StillCovered.Count, 1, 3);
        // What was still covered in the chest waits now, and the two people do too.
        FortuneView after = _game.Now.FortuneView();
        Assert.Equal(chest.StillCovered, after.Finds);
        Assert.Equal(2, after.Waiting);
    }

    [Fact]
    public void WithoutAnythingOpenedThereIsNothingToShow() => Assert.Null(_game.Now.RevealView([]));

    private RevealView Open(Seq<FindView> finds)
    {
        Seq<Fact> told = _game.Must(new OpenFinds(finds.Select(find => find.Id).ToSeq()));
        return _game.Now.RevealView(told)!;
    }

    private void Comes(NewFind wanted, Source from) => _game.Do(change => change.AddCovered(wanted, from));
}
