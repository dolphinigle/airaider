using System.Collections.Immutable;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>How somebody is told of, heard and seen. What was written or picked for them alone goes before what the game has for everybody like them.</summary>
public static class Portraits
{
    private static readonly Index<(Key<Archetype>? Archetype, Key<Disposition>? Disposition, Gender Gender), Voice> VoicesOf =
        new("voices by who has them", reading => reading.Defs<Voice>(), voice => (voice.Archetype, voice.Disposition, voice.Gender));

    /// <summary>What was written about them alone. The rest is in the words of their archetype.</summary>
    public static OwnWords OwnWordsOf(this Reading reading, Id<Unit> unit) => reading.Row(UnitState.Words.Table, unit) ?? OwnWords.None;

    /// <summary>The recorded set they speak with, unless one was made for them alone (DrawnOf). A captive and a thrall sound like how they bear it, everybody else like who they are. None: it isn't recorded yet.</summary>
    public static Key<Voice>? VoiceOf(this Reading reading, Id<Unit> unit)
    {
        Unit who = reading.Unit(unit);
        if (who.Voice is { } picked) return picked;
        bool isBound = who.Standing is Standing.Captive or Standing.Thrall;
        return reading.At(VoicesOf, isBound ? (null, reading.DispositionOf(unit), who.Gender) : (who.Archetypes[0], null, who.Gender)).FirstOrDefault()?.Key;
    }

    /// <summary>What their figures sound like: the player's picks before what was drawn for them, and that before their look.</summary>
    public static LookSounds SoundsOf(this Reading reading, Id<Unit> unit) =>
        reading.Row(UnitState.Sounds.Table, unit) is { } own ? own.Picked.On(reading.SoundsWithoutPicks(unit)) : reading.SoundsWithoutPicks(unit);

    /// <summary>What "back to the game's sounds" gives them.</summary>
    internal static LookSounds SoundsWithoutPicks(this Reading reading, Id<Unit> unit)
    {
        LookSounds look = reading.Def(reading.Unit(unit).Look).Sounds;
        return reading.DrawnOf(unit, DrawnPart.Figures) is not null && reading.Row(UnitState.Sounds.Table, unit) is { } own ? own.Drawn.On(look) : look;
    }

    /// <summary>How the attack goes in the figures drawn for them alone. None: they wear those of their look, whose marks say it, or the AI didn't say.</summary>
    public static AttackSeen? AttackSeenIn(this Reading reading, Id<Unit> unit) => reading.DrawnOf(unit, DrawnPart.Figures) is null ? null : reading.Row(UnitState.Seen.Table, unit)?.Drawn;

    /// <summary>The three of their clothes.</summary>
    public static Seq<NamedColour> ColoursOf(this Reading reading, Id<Unit> unit) =>
        reading.OwnWordsOf(unit).Colours?.Are ?? reading.Def(reading.Unit(unit).Look).Colours.Select(code => new NamedColour("", code)).ToSeq();

    public static Heights HeightsOf(this Reading reading, Key<People> people, Gender gender) => reading.Defs<Heights>().Single(heights => heights.People == people && heights.Gender == gender);

    /// <summary>Empty takes it back. The AI writes nothing over what the player wrote.</summary>
    internal static void Write(this Change change, Id<Unit> unit, Key<OwnText> text, string says, Writer by)
    {
        OwnWords own = change.Now.OwnWordsOf(unit);
        WrittenText? was = own.Texts.GetValueOrDefault(text), now = says.Trim() is { Length: > 0 } written ? new(written, by) : null;
        if (was == now || by == Writer.Ai && was?.By == Writer.Player) return;
        // What is in the picture, what is heard of it and how the blow goes, was said of the pose as it was.
        if (now?.Says != was?.Says)
        {
            own = own with { InThePicture = own.InThePicture.Remove(text) };
            if (change.Now.Def(text).Heard is { } figure) change.Hear(unit, heard => heard with { Written = heard.Written.Only(other => other != figure) });
            if (change.Now.Def(text).Heard == Figure.Attack) change.See(unit, seen => seen with { Written = null });
        }
        change.PutWords(unit, own with { Texts = now is null ? own.Texts.Remove(text) : own.Texts.SetItem(text, now) });
    }

    internal static void Write(this Change change, Id<Unit> unit, Key<Moment> moment, Seq<string> says, Writer by)
    {
        OwnWords own = change.Now.OwnWordsOf(unit);
        if (by == Writer.Ai && own.Lines.GetValueOrDefault(moment)?.By == Writer.Player) return;
        Seq<string> written = says.Select(line => line.Trim()).Where(line => line.Length > 0).ToSeq();
        change.PutWords(unit, own with { Lines = written.Count > 0 ? own.Lines.SetItem(moment, new(written, by)) : own.Lines.Remove(moment) });
    }

    /// <summary>None: those of their look.</summary>
    internal static void Write(this Change change, Id<Unit> unit, Seq<NamedColour>? colours, Writer by)
    {
        OwnWords own = change.Now.OwnWordsOf(unit);
        if (by == Writer.Ai && own.Colours?.By == Writer.Player) return;
        change.PutWords(unit, own with { Colours = colours is null ? null : new(colours, by) });
    }

    /// <summary>What the AI wrote of this kind is about who they were. What the player wrote stays.</summary>
    internal static void DropFromAi(this Change change, Id<Unit> unit, Func<OwnText, bool> texts, bool lines)
    {
        OwnWords own = change.Now.OwnWordsOf(unit);
        change.PutWords(unit, own with
        {
            Texts = own.Texts.RemoveRange(own.Texts.Where(text => text.Value.By == Writer.Ai && texts(change.Now.Def(text.Key))).Select(text => text.Key)),
            Lines = lines ? own.Lines.RemoveRange(own.Lines.Where(line => line.Value.By == Writer.Ai).Select(line => line.Key)) : own.Lines,
        });
    }

    internal static void PutWords(this Change change, Id<Unit> unit, OwnWords own)
    {
        if (own.Texts.Count + own.Lines.Count + own.InThePicture.Count == 0 && own.Colours is null) change.Drop(UnitState.Words, unit);
        else change.Put(UnitState.Words, unit, own);
    }

    internal static void Hear(this Change change, Id<Unit> unit, Func<HeardFigures, HeardFigures> set)
    {
        HeardFigures own = set(change.Now.Row(UnitState.Sounds.Table, unit) ?? HeardFigures.None);
        if (own == HeardFigures.None) change.Drop(UnitState.Sounds, unit);
        else change.Put(UnitState.Sounds, unit, own);
    }

    internal static void See(this Change change, Id<Unit> unit, Func<AttackSeenOf, AttackSeenOf> set)
    {
        AttackSeenOf own = set(change.Now.Row(UnitState.Seen.Table, unit) ?? AttackSeenOf.None);
        if (own == AttackSeenOf.None) change.Drop(UnitState.Seen, unit);
        else change.Put(UnitState.Seen, unit, own);
    }
}
