using Misfits.Asks;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Epithets;

/// <summary>What somebody is to be called for one deed.</summary>
public sealed record NicknameOf(Id<Unit> Unit, Key<Epithet> Epithet) : Whom;

/// <summary>The AI names somebody for what they did.</summary>
/// <param name="Deed">None: the name is to say who they are, and nothing of what it is for.</param>
/// <param name="Craft">What they do best, by which the written ones go.</param>
/// <param name="Like">Written for the same case, to show how one sounds.</param>
/// <param name="Worn">By others.</param>
public sealed record NicknameDealt(Described Who, Standing As, Key<Epithet>? Deed, string? Craft, Seq<Nickname> Like, Seq<Nickname> Worn, int LongestName, int MostWords) : Dealt
{
    private const string Name = "name";

    public override AskSwitch Switch => AskSwitch.NamesAndDescriptions;
    public override bool IsKeptByAsker => true;

    public override IEnumerable<Field> Form() => [Field.NameOf(Name, LongestName, MostWords)];

    internal static NicknameDealt About(Reading reading, Id<Unit> unit, Epithet epithet, Seq<Nickname> written)
    {
        EpithetNumbers numbers = reading.The<EpithetNumbers>();
        return new(reading.Describe(unit), reading.Unit(unit).Standing, epithet.SumsUpWho ? null : epithet.Key, Naming.CraftOf(reading, unit, epithet), written, Naming.Worn(reading).ToSeq(), numbers.LongestName, numbers.MostWords);
    }

    /// <summary>Somebody may have got the same one meanwhile: then the written one stays.</summary>
    internal static void Take(Change change, NicknameOf whose, Request answered)
    {
        OwnEpithets own = change.Now.OwnEpithetsOf(whose.Unit);
        if (answered.AnswerTo(Name) is not [var says] || Naming.IsWorn(change.Now, new NicknameFromAi(says))) return;
        change.Put(EpithetState.Earned, whose.Unit, own with { All = own.All.Select(one => one.Epithet == whose.Epithet ? one with { Name = new NicknameFromAi(says) } : one).ToSeq() });
    }
}
