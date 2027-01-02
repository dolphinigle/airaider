using System.Globalization;
using Misfits.Asks;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>A portrait of them with its four faces, drawn from these lines.</summary>
public sealed record SplashDealt(Described Who, Seq<Written> Look, Seq<NamedColour> Colours) : AboutOne(Who)
{
    public override AskSwitch Switch => AskSwitch.Button;

    public override IEnumerable<Field> Form() => [DrawnFile.Field];

    internal override void Take(Change change, Id<Unit> unit, Request answered) => change.LetWait(unit, DrawnPart.Portrait, answered);
}

/// <param name="InThePicture">As the AI noted it when it wrote the pose. None: the player wrote it since, and it is to be read first.</param>
public sealed record PoseToDraw(Key<OwnText> Pose, string Says, string? InThePicture);

/// <summary>All figures of them, drawn from the portrait they keep.</summary>
/// <param name="Portrait">The number of its file.</param>
/// <param name="ToHear">Figures whose sounds nobody knows yet, since their pose was written by the player; of the attack, neither how it goes.</param>
/// <param name="Sounds">What is known already of poses that weren't drawn before.</param>
/// <param name="Seen">The same of how the attack goes.</param>
/// <param name="Words">What the AI may say of that.</param>
public sealed record SheetDealt(Described Who, int Portrait, Seq<Written> Look, Seq<PoseToDraw> Poses, Seq<Figure> ToHear, OwnSounds Sounds, AttackSeen? Seen, AttackSeenWords Words) : AboutOne(Who)
{
    public override AskSwitch Switch => AskSwitch.Button;

    public override IEnumerable<Field> Form() => [DrawnFile.Field, .. InPictures.Form(ToRead), .. SoundsFromAi.Form(ToHear), .. SeenFromAi.Form(Words, ToHear)];

    private IEnumerable<Key<OwnText>> ToRead => Poses.Where(pose => pose.InThePicture is null).Select(pose => pose.Pose);

    internal override void Take(Change change, Id<Unit> unit, Request answered)
    {
        if (answered.AnswerTo(DrawnFile.Name) is null) return;
        change.LetWait(unit, DrawnPart.Figures, answered);
        OwnSounds read = SoundsFromAi.Read(change.Now, unit, answered.AnswerTo, ToHear, areNew: false);
        change.Hear(unit, heard => heard with { Waiting = read.Over(Sounds) });
        AttackSeen? goes = ToHear.Contains(Figure.Attack) ? SeenFromAi.Read(Words, answered.AnswerTo) : null;
        change.See(unit, seen => seen with { Waiting = goes ?? Seen });

        // Whatever the player wrote while it was drawn is still to be read.
        OwnWords own = change.Now.OwnWordsOf(unit);
        Seq<Key<OwnText>> changed = Poses.Where(pose => own.Texts.GetValueOrDefault(pose.Pose)?.Says != pose.Says).Select(pose => pose.Pose).ToSeq();
        InPictures.Take(change, unit, ToRead.Where(pose => !changed.Contains(pose)), answered);
        OwnSounds stillTrue = read.Only(figure => !changed.Any(pose => change.Now.Def(pose).Heard == figure));
        change.Hear(unit, heard => heard with { Written = stillTrue.Over(heard.Written) });
        if (goes is not null && !changed.Any(pose => change.Now.Def(pose).Heard == Figure.Attack)) change.See(unit, seen => seen with { Written = goes });
    }
}

/// <summary>A voice of their own, with all it has to say without words.</summary>
/// <param name="Wish">What the player wants it to be like. Empty: as they are.</param>
public sealed record VoiceDealt(Described Who, string Wish) : AboutOne(Who)
{
    public override AskSwitch Switch => AskSwitch.Button;

    public override IEnumerable<Field> Form() => [DrawnFile.Field];

    internal override void Take(Change change, Id<Unit> unit, Request answered) => change.LetWait(unit, DrawnPart.Voice, answered);
}

/// <summary>The number of what was drawn or recorded, in an answer.</summary>
internal static class DrawnFile
{
    public const string Name = "file";

    public static Field Field => Field.FileNumber(Name);

    public static void LetWait(this Change change, Id<Unit> unit, DrawnPart part, Request answered)
    {
        if (answered.AnswerTo(Name) is [var file]) change.PutPiece(unit, part, (change.Now.PieceOf(unit, part) ?? new(null, null)) with { Waiting = int.Parse(file, CultureInfo.InvariantCulture) });
    }
}
