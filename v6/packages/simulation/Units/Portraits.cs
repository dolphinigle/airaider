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

    /// <summary>A captive and a thrall sound like how they bear it, everybody else like who they are. None: it isn't recorded yet.</summary>
    public static Key<Voice>? VoiceOf(this Reading reading, Id<Unit> unit)
    {
        Unit who = reading.Unit(unit);
        if (who.Voice is { } picked) return picked;
        bool isBound = who.Standing is Standing.Captive or Standing.Thrall;
        return reading.At(VoicesOf, isBound ? (null, reading.DispositionOf(unit), who.Gender) : (who.Archetypes[0], null, who.Gender)).FirstOrDefault()?.Key;
    }

    /// <summary>What their figures sound like: the player's picks before those of the look.</summary>
    public static LookSounds SoundsOf(this Reading reading, Id<Unit> unit)
    {
        LookSounds look = reading.Def(reading.Unit(unit).Look).Sounds;
        if (reading.Row(UnitState.Sounds.Table, unit) is not { } own) return look;
        return own.Work is { } work ? Rest(look with { Work = work.Work, WorkLoud = work.Loud, WorkBeside = work.Beside }) : Rest(look);

        LookSounds Rest(LookSounds sounds) => sounds with { Attack = own.Attack ?? sounds.Attack, Leisure = own.Leisure is { } leisure ? leisure.Sound : sounds.Leisure };
    }

    public static Heights HeightsOf(this Reading reading, Key<People> people, Gender gender) => reading.Defs<Heights>().Single(heights => heights.People == people && heights.Gender == gender);

    /// <summary>Empty takes it back. The AI writes nothing over what the player wrote.</summary>
    internal static void Write(this Change change, Id<Unit> unit, Key<OwnText> text, string says, Writer by)
    {
        OwnWords own = change.Now.OwnWordsOf(unit);
        if (by == Writer.Ai && own.Texts.GetValueOrDefault(text)?.By == Writer.Player) return;
        Put(change, unit, own with { Texts = says.Trim() is { Length: > 0 } written ? own.Texts.SetItem(text, new(written, by)) : own.Texts.Remove(text) });
    }

    internal static void Write(this Change change, Id<Unit> unit, Key<Moment> moment, Seq<string> says, Writer by)
    {
        OwnWords own = change.Now.OwnWordsOf(unit);
        if (by == Writer.Ai && own.Lines.GetValueOrDefault(moment)?.By == Writer.Player) return;
        Seq<string> written = says.Select(line => line.Trim()).Where(line => line.Length > 0).ToSeq();
        Put(change, unit, own with { Lines = written.Count > 0 ? own.Lines.SetItem(moment, new(written, by)) : own.Lines.Remove(moment) });
    }

    private static void Put(Change change, Id<Unit> unit, OwnWords own)
    {
        if (own.Texts.Count + own.Lines.Count == 0) change.Drop(UnitState.Words, unit);
        else change.Put(UnitState.Words, unit, own);
    }
}
