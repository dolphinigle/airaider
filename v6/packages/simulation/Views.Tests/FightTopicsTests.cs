using Misfits.Core;
using Misfits.Fight;
using Misfits.Items;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Views.Tests;

/// <summary>What the popups of everything about a fight say.</summary>
public sealed class FightTopicsTests
{
    private static readonly TestGame Game = FullFort.New();

    [Fact]
    public void AKindOfDamageShowsWhoIsWeakToItAndWhoDealsIt()
    {
        Reading now = Game.Now;
        int dealers = 0;
        foreach (DamageKind kind in now.Defs<DamageKind>())
        {
            TopicView view = Of(new Topic.OfDamage(kind.Key));
            Assert.Equal(Math.Max(1, now.Defs<EnemyKind>().Count(type => type.WeakTo == kind.Key || type.Resists == kind.Key)), view.Facts.Count);
            Assert.All(view.Who, who => Assert.Equal(kind.Key, now.FighterOf(who.Who.Unit).Element));
            dealers += view.Who.Count;
        }
        Assert.Equal(now.Company().Count(), dealers);
    }

    [Fact]
    public void EverythingAboutAFightHasItsPopupAndWhatIsPressedInItToo()
    {
        Reading now = Game.Now;
        HashSet<Topic> seen = [];
        Queue<Topic> open = new([
            .. now.Defs<DamageKind>().Select(one => new Topic.OfDamage(one.Key)), .. now.Defs<EnemyKind>().Select(one => new Topic.OfEnemyType(one.Key)), .. now.Defs<Move>().Select(one => new Topic.OfMove(one.Key)),
            .. now.Defs<Mod>().Select(one => new Topic.OfChange(one.Key)), .. now.Defs<FoeMod>().Select(one => new Topic.OfFoeMod(one.Key)), .. now.Defs<BattleItem>().Select(one => new Topic.OfBattleItem(one.Key)),
        ]);
        while (open.TryDequeue(out Topic? thing))
        {
            if (!seen.Add(thing)) continue;
            TopicView view = Of(thing);
            bool isOfAFight = thing is Topic.OfDamage or Topic.OfEnemyType or Topic.OfMove or Topic.OfChange or Topic.OfFoeMod or Topic.OfBattleItem;
            Assert.True(view.Facts.Count > 0 || !isOfAFight, $"{thing} says nothing.");
            foreach (FactView fact in view.Facts)
                if (fact.Is is { } next) open.Enqueue(next);
        }
    }

    [Fact]
    public void AModIsBeatenByTheItemMadeAgainstIt()
    {
        foreach (BattleItem item in Game.Now.Defs<BattleItem>())
        {
            if (item.Does.OfType<Answers>().FirstOrDefault() is not { Mod: var mod }) continue;
            Assert.Contains(Of(new Topic.OfFoeMod(mod)).Facts, fact => fact.Is == new Topic.OfBattleItem(item.Key));
            Assert.Contains(Of(new Topic.OfBattleItem(item.Key)).Facts, fact => fact.Is == new Topic.OfFoeMod(mod));
        }
    }

    [Fact]
    public void WhoLeadsTheFoesOfAQuestHasAPage()
    {
        Reading now = Game.Now;
        Assert.NotEmpty(now.QuestBoardView().Notices);
        foreach (QuestNotice notice in now.QuestBoardView().Notices)
        {
            EnemyPageView enemy = now.LeaderPage(notice.Id)!;
            Assert.Equal((notice.Enemy.Kind, notice.Enemy.Drawn[0], notice.Level), (enemy.Type, enemy.Drawn, enemy.Level));
            Assert.True(enemy.Hp > Amount.Zero && enemy.Hit > Amount.Zero && enemy.ASecond > Amount.Zero && enemy.Place >= 1);
            Assert.NotEmpty(enemy.Attack);
            Assert.All(notice.Mods, mod => Assert.Contains(enemy.Against, fact => fact.Is == new Topic.OfFoeMod(mod.Key)));
        }
    }

    private static TopicView Of(Topic thing) => Game.Now.TopicView(thing, Game.Now.FortPageView(coming: null), coming: null);
}
