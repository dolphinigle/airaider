using Misfits.Captives;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Views;

public enum RecoveryPart { Weeks, Work, Spirits }

/// <summary>A trait of theirs that makes one part of it better or worse.</summary>
/// <param name="By">So much more of it than without. Below nothing: less.</param>
public sealed record TraitWeighs(RecoveryPart Part, MarkView Trait, Share By);

/// <summary>What it costs somebody to be made one of us: the same block wherever it is shown (point 4095).</summary>
/// <param name="As">What they become. Its mood is Morale or Terror.</param>
/// <param name="Weeks">Until nothing of it is left.</param>
public sealed record RecoveryView(Standing As, int Weeks, Share WorkLost, Share SpiritsLost, Seq<TraitWeighs> Traits);

public static class RecoveryShown
{
    /// <summary>What it would be.</summary>
    internal static RecoveryView View(this Reading reading, Standing becomes, Aftermath after) =>
        new(becomes, after.Weeks, after.WorkLost, after.MoodLost, after.Traits.SelectMany(row => Weighs(reading, row)).ToSeq());

    private static IEnumerable<TraitWeighs> Weighs(Reading reading, TraitInRecovery row)
    {
        MarkView trait = reading.TraitMark(row.Trait);
        return new[] { (Part: RecoveryPart.Weeks, Times: row.Weeks), (Part: RecoveryPart.Work, Times: row.Work), (Part: RecoveryPart.Spirits, Times: row.Mood) }
            .Where(one => one.Times != Share.All).Select(one => new TraitWeighs(one.Part, trait, one.Times - Share.All));
    }
}
