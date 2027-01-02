using Misfits.Asks;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>What the player has written, drawn or recorded for somebody by the AI, at a price. One at a time for each person.</summary>
/// <param name="ThenDraw">The portrait is drawn from it as soon as it is written.</param>
public sealed record AskLook(Id<Unit> Unit, bool ThenDraw) : Command;

/// <summary>The words of all their figures.</summary>
public sealed record AskPoses(Id<Unit> Unit, bool ThenDraw) : Command;

/// <summary>The portrait, from the words as they stand.</summary>
public sealed record AskSplash(Id<Unit> Unit) : Command;

/// <summary>The figures, from the words as they stand and the portrait they keep.</summary>
public sealed record AskSheet(Id<Unit> Unit) : Command;

/// <param name="Wish">What the voice should be like. Empty: as they are.</param>
public sealed record AskVoice(Id<Unit> Unit, string Wish) : Command;

internal static class Drawing
{
    public static void Add(Registry to)
    {
        DrawnForOne.Add(to);
        Describing.Of<AskLook>(to, ask => ask.Unit,
            (reading, ask) => WhyBusy(reading, ask.Unit) ?? (ask.ThenDraw ? WhyWaiting(reading, ask.Unit, DrawnPart.Portrait) : null) ?? WhyNothingToWrite(reading, ask.Unit, IsOfLook), WriteLook);
        Describing.Of<AskPoses>(to, ask => ask.Unit,
            (reading, ask) => WhyBusy(reading, ask.Unit) ?? (ask.ThenDraw ? WhyNoPortraitYet(reading, ask.Unit) ?? WhyWaiting(reading, ask.Unit, DrawnPart.Figures) : null) ?? WhyNothingToWrite(reading, ask.Unit, IsPose), WritePoses);
        Describing.Of<AskSplash>(to, ask => ask.Unit, (reading, ask) => WhyNoPortrait(reading, ask.Unit), (change, ask) => AskPortrait(change, ask.Unit));
        Describing.Of<AskSheet>(to, ask => ask.Unit, (reading, ask) => WhyNoFigures(reading, ask.Unit), (change, ask) => AskFigures(change, ask.Unit));
        Describing.Of<AskVoice>(to, ask => ask.Unit,
            (reading, ask) => WhyBusy(reading, ask.Unit) ?? WhyWaiting(reading, ask.Unit, DrawnPart.Voice) ?? Describing.WhyTooLong(ask.Wish, reading.The<UnitNumbers>().FromAi.LongestVoiceWish),
            (change, ask) => change.Ask(ask.Unit, new VoiceDealt(change.Now.Describe(ask.Unit), ask.Wish.Trim())));
    }

    public static Refusal? WhyNoPortrait(Reading reading, Id<Unit> unit) => WhyBusy(reading, unit) ?? WhyWaiting(reading, unit, DrawnPart.Portrait) ?? WhyUnwritten(reading, unit, IsOfLook);

    public static void AskPortrait(Change change, Id<Unit> unit) => change.Ask(unit, new SplashDealt(change.Now.Describe(unit), change.Now.WrittenOf(unit, (text, _) => IsOfLook(text)), change.Now.ColoursOf(unit)));

    public static Refusal? WhyNoFigures(Reading reading, Id<Unit> unit) =>
        WhyBusy(reading, unit) ?? WhyNoPortraitYet(reading, unit) ?? WhyWaiting(reading, unit, DrawnPart.Figures) ?? WhyUnwritten(reading, unit, IsPose);

    public static void AskFigures(Change change, Id<Unit> unit)
    {
        Reading now = change.Now;
        OwnWords own = now.OwnWordsOf(unit);
        Seq<PoseToDraw> poses = now.WrittenOf(unit, (text, _) => IsPose(text)).Select(pose => new PoseToDraw(pose.Text, pose.Says, own.InThePicture.GetValueOrDefault(pose.Text))).ToSeq();
        Seq<Figure> toHear = poses.Where(pose => pose.InThePicture is null).Select(pose => now.Def(pose.Pose).Heard).OfType<Figure>().Distinct().Order().ToSeq();
        OwnSounds written = (now.Row(UnitState.Sounds.Table, unit) ?? HeardFigures.None).Written;
        change.Ask(unit, new SheetDealt(now.Describe(unit), now.PieceOf(unit, DrawnPart.Portrait)!.Kept!.Value, now.WrittenOf(unit, (text, _) => IsOfLook(text)), poses, toHear, written, now.Row(UnitState.Seen.Table, unit)?.Written, now.The<AttackSeenWords>()));
    }

    private static void WriteLook(Change change, AskLook ask)
    {
        Reading now = change.Now;
        change.Ask(ask.Unit, new LookWordsDealt(now.Describe(ask.Unit), now.WrittenOf(ask.Unit, (text, by) => IsOfLook(text) && by == Writer.Player), now.ColoursOf(ask.Unit),
            Wanted.Of(now, ask.Unit, IsOfLook), WantsColours: now.OwnWordsOf(ask.Unit).Colours?.By != Writer.Player, ask.ThenDraw));
    }

    private static void WritePoses(Change change, AskPoses ask)
    {
        Reading now = change.Now;
        change.Ask(ask.Unit, new PoseWordsDealt(now.Describe(ask.Unit), now.WrittenOf(ask.Unit, (text, _) => IsOfLook(text)), now.WrittenOf(ask.Unit, (text, by) => IsPose(text) && by == Writer.Player),
            now.Defs<OwnText>().Where(IsPose).OrderBy(pose => pose.Order).Select(pose => pose.Key).ToSeq(), Wanted.Of(now, ask.Unit, IsPose), now.The<AttackSeenWords>(), ask.ThenDraw));
    }

    private static bool IsOfLook(OwnText text) => text.Part is TextPart.Look or TextPart.Face;

    private static bool IsPose(OwnText text) => text.Part == TextPart.Pose;

    private static Refusal? WhyBusy(Reading reading, Id<Unit> unit) =>
        reading.RequestsOf(new OneUnit(unit)).Any(request => request is { IsByButton: true, State: RequestState.Open }) ? Refusal.Because("units/asked-already", ("who", new Somebody(unit))) : null;

    private static Refusal? WhyWaiting(Reading reading, Id<Unit> unit, DrawnPart part) => reading.PieceOf(unit, part)?.Waiting is null ? null : Refusal.Because("units/keep-one-first");

    private static Refusal? WhyNoPortraitYet(Reading reading, Id<Unit> unit) => reading.PieceOf(unit, DrawnPart.Portrait)?.Kept is null ? Refusal.Because("units/no-own-portrait") : null;

    private static Refusal? WhyNothingToWrite(Reading reading, Id<Unit> unit, Func<OwnText, bool> which) => Wanted.Of(reading, unit, which).Texts.Count == 0 ? Refusal.Because("units/all-yours") : null;

    /// <summary>The first line that is still empty and mustn't be.</summary>
    private static Refusal? WhyUnwritten(Reading reading, Id<Unit> unit, Func<OwnText, bool> which)
    {
        OwnWords own = reading.OwnWordsOf(unit);
        return reading.Defs<OwnText>().Where(text => which(text) && !text.MayBeEmpty && !own.Texts.ContainsKey(text.Key)).MinBy(text => text.Order) is { } empty
            ? Refusal.Because("units/not-written-yet", ("what", reading.NameOf(empty.Key))) : null;
    }
}
