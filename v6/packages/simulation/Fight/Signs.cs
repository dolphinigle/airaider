using Misfits.Core;
using Misfits.Items;
using Misfits.Units;

namespace Misfits.Fight;

/// <summary>Why somebody does well or badly against these foes. It says only what a rule of the fight does.</summary>
public sealed record Sign(bool IsGood, Line Why);

public static class Signs
{
    /// <param name="mods">On every foe of the quest.</param>
    /// <param name="pack">What the squad takes along: a mod it takes away is no trouble to anybody.</param>
    public static Seq<Sign> SignsOf(this Reading reading, Id<Unit> unit, Key<EnemyKind> kind, Seq<Key<FoeMod>> mods, Seq<Key<BattleItem>> pack)
    {
        Fighter fighter = reading.FighterOf(unit);
        EnemyKind foes = reading.Def(kind);
        List<Sign> signs = [];
        if (fighter.Element == foes.WeakTo) signs.Add(new(IsGood: true, Line.Of("fight/weak", ("damage", reading.NameOf(fighter.Element)))));
        if (fighter.Element == foes.Resists) signs.Add(new(IsGood: false, Line.Of("fight/resists", ("damage", reading.NameOf(fighter.Element)))));
        foreach (Key<FoeMod> mod in mods.Where(mod => reading.AnswerTo(mod, pack) is not { } answer || reading.LeftOf(mod, answer).Count > 0))
            foreach (FoePart part in reading.Def(mod).Does)
                if (OfClass(reading, mod, part, fighter.Class) is { } sign) signs.Add(sign);
        return signs.ToSeq();
    }

    /// <summary>The item of these that answers a mod of the foes for the whole squad.</summary>
    public static Key<BattleItem>? AnswerTo(this Reading reading, Key<FoeMod> mod, Seq<Key<BattleItem>> pack) =>
        pack.Where(item => reading.Def(item).Does.OfType<Answers>().Any(answer => answer.Mod == mod)).Select(item => (Key<BattleItem>?)item).FirstOrDefault();

    private static Seq<FoePart> LeftOf(this Reading reading, Key<FoeMod> mod, Key<BattleItem> item) => reading.Def(item).Does.OfType<Answers>().First(answer => answer.Mod == mod).Leaves;

    /// <summary>What a mod does to some classes alone is good news for the others.</summary>
    private static Sign? OfClass(Reading reading, Key<FoeMod> mod, FoePart part, Key<Skill> one) => part switch
    {
        TakesLess { From.Count: > 0 } less => new(!less.From.Contains(one), Line.Of(less.From.Contains(one) ? "fight/hits-less" : "fight/hits-whole", ("mod", reading.NameOf(mod)))),
        HurtsBack back => new(!back.From.Contains(one), Line.Of(back.From.Contains(one) ? "fight/hurt-back" : "fight/not-hurt-back", ("mod", reading.NameOf(mod)))),
        _ => null,
    };
}
