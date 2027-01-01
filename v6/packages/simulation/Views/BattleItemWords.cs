using Misfits.Core;
using Misfits.Fight;
using Misfits.Items;

namespace Misfits.Views;

/// <summary>What a battle item does, in short lines with the numbers of its row.</summary>
public static class BattleItemWords
{
    /// <summary>Without what it is made against: that has its own sign.</summary>
    public static Seq<Line> AboutItem(this Reading reading, BattleItem item) => item.Does.SelectMany(part => Lines(reading, part)).ToSeq();

    private static IEnumerable<Line> Lines(Reading reading, BattlePart part) => part switch
    {
        HelpsAtChecks help when help.Times > Share.All => [Line.Of("board/does/checks-times", ("times", new Number(Amount.Of(help.Times.Parts / Share.Whole))))],
        HelpsAtChecks help => [Line.Of("board/does/checks-plus", ("more", help.Plus))],
        Answers answers when answers.SquadHits > Share.All => [Line.Of("board/does/squad-hits", ("more", answers.SquadHits - Share.All))],
        ThrowsBombs bombs => [Line.Of("board/does/bombs", ("kind", reading.NameOf(bombs.Damage)), ("seconds", Amount.Of(bombs.EverySeconds)))],
        Raises raises => raises.Bonuses.Select(bonus => Line.Of(bonus.Stat == "Hp" ? "board/does/hp" : "board/does/damage", ("more", bonus.Share))),
        HealsOnce heals => [Line.Of("board/does/heals", ("hp", heals.Hp))],
        StandsUpOnce stands => [Line.Of("board/does/stands-up", ("hp", stands.Hp))],
        _ => [],
    };
}
