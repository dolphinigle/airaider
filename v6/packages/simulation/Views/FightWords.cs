using System.Diagnostics;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Units;

namespace Misfits.Views;

/// <summary>What a move or a foe's mod does, in one short line with the numbers of its row.</summary>
public static class FightWords
{
    /// <summary>What sets it apart from a plain attack; of a plain one, whom it hits.</summary>
    public static Line AboutMove(this Reading reading, Key<Move> move)
    {
        Move row = reading.Def(move);
        return row.Does.Count > 0 ? OfPart(row.Does[0]) : row.Speed == Speed.Slow && row.Reach == Reach.Front ? Line.Of("battle/move/slow") : row.Speed == Speed.Quick ? Line.Of("battle/move/quick") : row.Reach switch
        {
            Reach.All => Line.Of("battle/move/all"),
            Reach.FrontAndNext => Line.Of("battle/move/front-and-next"),
            Reach.FrontTwo => Line.Of("battle/move/front-two"),
            _ => Line.Of("battle/move/front"),
        };
    }

    /// <param name="star">Of a starred one: it does so much of the whole. None: all of it.</param>
    public static Line AboutMod(this Reading reading, Key<FoeMod> mod, Star? star = null)
    {
        Share size = star is { } has ? reading.The<FoeNumbers>().With(has) - Share.All : Share.All;
        return reading.Def(mod).Does[0] switch
        {
            MoreHp more => Line.Of("battle/mod/more-hp", ("more", more.By * size)),
            TakesLess { From: [var one, var other] } less => Line.Of("battle/mod/takes-less-from", ("share", Left(less.By * size)), ("one", reading.NameOf(one)), ("other", reading.NameOf(other))),
            TakesLess less => Line.Of("battle/mod/takes-less", ("share", Left(less.By * size))),
            HitsMore { With: { } kind } more => Line.Of("battle/mod/hits-with", ("more", more.By * size), ("kind", reading.NameOf(kind))),
            HitsMore more when more.By < Share.None => Line.Of("battle/mod/hits-less", ("less", Share.None - more.By * size)),
            HitsMore more => Line.Of("battle/mod/hits-more", ("more", more.By * size)),
            ActsFaster faster => Line.Of("battle/mod/faster", ("more", faster.By * size)),
            Poisons => Line.Of("battle/mod/poisons"),
            RisesOnce => Line.Of("battle/mod/rises"),
            Regenerates => Line.Of("battle/mod/regenerates"),
            DrinksLife => Line.Of("battle/mod/drinks-life"),
            HurtsBack { From: [var one, var other] } => Line.Of("battle/mod/hurts-back", ("one", reading.NameOf(one)), ("other", reading.NameOf(other))),
            Ambushes ambush => Line.Of("battle/mod/ambushes", ("seconds", Amount.Of(ambush.Seconds)), ("withBoss", Amount.Of(ambush.SecondsWithBoss))),
            var part => throw new UnreachableException($"Nobody says what {part} does."),
        };
    }

    /// <summary>What a change of an attack adds, a line a part.</summary>
    public static Seq<Line> AboutChange(this Reading reading, Key<Mod> mod) => reading.Def(mod).Does.Select(OfPart).ToSeq();

    /// <summary>Twice as tough takes half.</summary>
    private static Share Left(Share by) => (Unrounded.One / (Share.All + by)).ToShare();

    private static Line OfPart(MovePart part) => part switch
    {
        KnocksBack => Line.Of("battle/move/knocks-back"),
        Weakens weakens => Line.Of("battle/move/weakens", ("less", weakens.Size)),
        Marks marks => Line.Of("battle/move/marks", ("more", marks.Size)),
        HurtsOn => Line.Of("battle/move/hurts-on"),
        Blocks => Line.Of("battle/move/blocks"),
        Braces => Line.Of("battle/move/braces"),
        StrikesBack => Line.Of("battle/move/strikes-back"),
        HealsSelf => Line.Of("battle/move/heals-self"),
        HealsMostHurt => Line.Of("battle/move/heals-most-hurt"),
        ShieldsFront => Line.Of("battle/move/shields-front"),
        HurriesOthers => Line.Of("battle/move/hurries-others"),
        StrengthensOthers => Line.Of("battle/move/strengthens-others"),
        StrengthensFront => Line.Of("battle/move/strengthens-front"),
        HarderOnHurt => Line.Of("battle/move/harder-on-hurt"),
        HarderWhenHurt => Line.Of("battle/move/harder-when-hurt"),
        HitsHarder harder => Line.Of("battle/mod/hits-more", ("more", harder.Size)),
        TakesLonger { Size: var size } when size < Share.None => Line.Of("battle/change/sooner", ("less", -size)),
        TakesLonger longer => Line.Of("battle/change/later", ("more", longer.Size)),
        MoreCriticals more => Line.Of("battle/change/criticals", ("more", more.Size)),
        HarderEachUse use => Line.Of("battle/change/each-use", ("from", use.From), ("until", use.Until)),
        _ => throw new UnreachableException($"Nobody says what {part} does."),
    };
}
