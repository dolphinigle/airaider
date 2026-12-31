using System.Globalization;
using Misfits.Asks;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>What somebody's weapon and attack are called.</summary>
/// <param name="Offered">Whole attacks, all of their class and style. The first is the one they have; of several, one may be picked.</param>
public sealed record AttackWordsDealt(Described Who, Seq<Attack> Offered, Wanted Wanted) : AboutOne(Who)
{
    /// <summary>Its number in the list, from 1.</summary>
    private const string Pick = "pick";

    public override AskSwitch Switch => AskSwitch.NamesAndDescriptions;

    public override IEnumerable<Field> Form() =>
        [.. Offered.Count > 1 ? [Field.OneOf(Pick, Enumerable.Range(1, Offered.Count).Select(number => number.ToString(CultureInfo.InvariantCulture)).ToSeq())] : Array.Empty<Field>(), .. Wanted.Form()];

    internal override void Take(Change change, Id<Unit> unit, Request answered)
    {
        if (Offered.Count > 1)
        {
            // Names for nobody knows which attack are of no use.
            if (answered.AnswerTo(Pick) is not [var number]) return;
            change.Put(UnitState.Attacks, unit, Offered[int.Parse(number, CultureInfo.InvariantCulture) - 1]);
        }
        Wanted.Take(change, unit, answered);
    }
}

internal static class AttackWords
{
    /// <summary>For somebody nobody has seen: it may pick another attack too.</summary>
    public static void OfferAttacks(this Change change, Id<Unit> unit)
    {
        Dice dice = change.Dice("attacks the AI may pick", unit.Number);
        Attack dealt = change.Now.AttackOf(unit);
        Ask(change, unit, [dealt, .. Enumerable.Range(1, change.Now.The<UnitNumbers>().FromAi.Attacks - 1).Select(_ => Attacks.Another(change.Now, dice, dealt, dealt.Star))]);
    }

    public static void AskAttackWords(this Change change, Id<Unit> unit) => Ask(change, unit, [change.Now.AttackOf(unit)]);

    private static void Ask(Change change, Id<Unit> unit, Seq<Attack> offered) =>
        change.Ask(unit, new AttackWordsDealt(change.Now.Describe(unit), offered, Wanted.Of(change.Now, unit, text => text.Part == TextPart.Fight)));
}
