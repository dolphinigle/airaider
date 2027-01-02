using System.Collections.Immutable;
using Misfits.Asks;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>What somebody does in each of their figures, what is in each picture, and what is heard of it.</summary>
/// <param name="Look">What they look like.</param>
/// <param name="Given">The poses the player wrote. They stay, and only what is in them is said.</param>
/// <param name="Poses">All of them.</param>
/// <param name="Words">What it may say of how the attack goes.</param>
/// <param name="ThenDraw">The figures are drawn from it at once.</param>
public sealed record PoseWordsDealt(Described Who, Seq<Written> Look, Seq<Written> Given, Seq<Key<OwnText>> Poses, Wanted Wanted, AttackSeenWords Words, bool ThenDraw) : AboutOne(Who)
{
    public override AskSwitch Switch => AskSwitch.Button;

    public override IEnumerable<Field> Form() => [.. Wanted.Form(), .. InPictures.Form(Poses), .. SoundsFromAi.Form(Enum.GetValues<Figure>()), .. SeenFromAi.Form(Words, Enum.GetValues<Figure>())];

    internal override void Take(Change change, Id<Unit> unit, Request answered)
    {
        Wanted.Take(change, unit, answered);
        InPictures.Take(change, unit, Poses, answered);
        OwnSounds sounds = SoundsFromAi.Read(change.Now, unit, answered.AnswerTo, Enum.GetValues<Figure>(), areNew: true);
        change.Hear(unit, heard => heard with { Written = sounds });
        change.See(unit, seen => seen with { Written = SeenFromAi.Read(Words, answered.AnswerTo) });
        if (ThenDraw && Drawing.WhyNoFigures(change.Now, unit) is null) Drawing.AskFigures(change, unit);
    }
}

/// <summary>What the AI says for itself of what is in the picture of a pose: what is held, what flies, what is struck.</summary>
internal static class InPictures
{
    private const int MostLetters = 1_000;

    public static IEnumerable<Field> Form(IEnumerable<Key<OwnText>> poses) => poses.Select(pose => Field.AsItIs(NameOf(pose), MostLetters));

    public static void Take(Change change, Id<Unit> unit, IEnumerable<Key<OwnText>> poses, Request answered)
    {
        OwnWords own = change.Now.OwnWordsOf(unit);
        ImmutableSortedDictionary<Key<OwnText>, string> notes = own.InThePicture;
        foreach (Key<OwnText> pose in poses)
            if (own.Texts.ContainsKey(pose) && answered.AnswerTo(NameOf(pose)) is [{ Length: > 0 } note]) notes = notes.SetItem(pose, note);
        change.PutWords(unit, own with { InThePicture = notes });
    }

    private static string NameOf(Key<OwnText> pose) => $"in {pose}";
}
