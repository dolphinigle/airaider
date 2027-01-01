using Misfits.Core;
using Misfits.Fight;
using Misfits.Items;
using Misfits.TestCompany;
using Xunit;

namespace Misfits.Quests.Tests;

/// <summary>What the goals ask about a quest.</summary>
public sealed class AskingTests : Going
{
    private static readonly Key<FoeMod> Undying = new("undying");

    [Fact]
    public void WhoComesHomeWithoutANewWoundWasntHurt()
    {
        _game.Hurt(_ann, 1);
        Goes(Of(Fight(1), Treasure(50)));
        Assert.True(Holds(new QuestWas { Won = true }, new NobodyWasHurt()));
        _game.Hurt(_bob, 1);
        Assert.False(Holds(new NobodyWasHurt()));
    }

    [Fact]
    public void TheRightItemIsTheOneAgainstWhatTheFoesHave()
    {
        Key<BattleItem> against = _game.Now.Defs<BattleItem>().Single(item => item.Does.OfType<Answers>().Any(answer => answer.Mod == Undying)).Key;
        Goes(Of(Fight(1), Treasure(50)) with { Mods = [Undying] });
        Assert.False(Holds(new HadTheRightItem()));
        Walk walk = _game.Now.WalkNow()!;
        _game.Do(change => change.Set(QuestState.Walk, new(walk with { Squad = [walk.Squad[0] with { Item = against }, .. walk.Squad.Skip(1)] })));
        Assert.True(Holds(new HadTheRightItem()));
        _game.Do(change => change.Set(QuestState.Walk, new(_game.Now.WalkNow()! with { Quest = walk.Quest with { Mods = [] } })));
        Assert.False(Holds(new HadTheRightItem()));
    }

    [Fact]
    public void AWeakSpotIsHitByABlowOrABomb()
    {
        Who ann = new(Side.Squad, 0), foe = new(Side.Foes, 0);
        Assert.True(Hits(new Acted(Time.Start, ann, new("attack"), new("fire"), false, [Struck(Match.Weak)], [])));
        Assert.True(Hits(new BombThrown(Time.Start, ann, new("dark-bomb"), new("dark"), [Struck(Match.Usual), Struck(Match.Weak)])));
        Assert.False(Hits(new Acted(Time.Start, ann, new("attack"), new("fire"), false, [Struck(Match.Resisted)], [])));

        Struck Struck(Match match) => new(foe, Amount.Of(1), Amount.Of(9), Amount.Of(8), match, Amount.Zero, false, Force.Small);
        bool Hits(Blow blow) => _game.Now.Holds([new WeakSpotWasHit()], Cast.Of(new FightEnded(_card.Id, 0, null!, new(Outcome.Won, Time.Start, [blow], []), [])));
    }

    private bool Holds(params Seq<Condition> conditions) => _game.Now.Holds(conditions, Cast.Nobody);
}
