using Misfits.Core;
using Misfits.Fort;
using Misfits.Prestige;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>A building that earns Prestige, from inside: what it earns this week, where that comes from, and what it counts.</summary>
/// <param name="Parts">What its people do, and what makes more of it; what it counts is not among them. Together with <paramref name="Own"/> they add up.</param>
public sealed record FameView(Amount Gives, Seq<SumPart> Parts, OwnBonusView Own);

/// <summary>It works better the more there is of one thing.</summary>
/// <param name="Says">"Traits met: 41 of 200".</param>
/// <param name="Gives">So much of the Prestige comes of it.</param>
public sealed record OwnBonusView(Line Says, Share Gone, Share Share, Amount Gives);

/// <summary>The Gate: what it gives by standing there, tier by tier.</summary>
/// <param name="Prestige">None: this tier can't be built yet.</param>
public sealed record GateTierView(TierView Tier, Amount? Prestige, bool IsNow);

public static class FameOfBuildingShown
{
    /// <summary>None: its work earns none.</summary>
    public static FameView? FameView(this Reading reading, Key<BuildingKind> building)
    {
        if (reading.OwnBonusOf(building) is not { } own || reading.WorkSum(building) is not { } work) return null;
        Line says = own.Says();
        return new(reading.PrestigeOf(building, work.Output),
            [
                new(Line.Of("fort-page/inside/work"), null, work.Work, null, reading.PrestigeOf(building, work.Work)),
                .. reading.EffectivenessOf(building).Why.Where(bonus => bonus.Share != Share.None && bonus.Why != says).Select(bonus => new SumPart(bonus.Why, null, null, bonus.Share, reading.PrestigeOf(building, work.Work * bonus.Share))),
                .. reading.PartOfEvents(building, work, output => reading.PrestigeOf(building, output)),
            ],
            new(says, own.All > Amount.Zero && own.Have < own.All ? (own.Have / own.All).AsShare() : Share.All, own.Share, reading.PrestigeOf(building, work.Work * own.Share)));
    }

    /// <summary>None: it gives no Prestige by standing there.</summary>
    public static Seq<GateTierView>? GateView(this Reading reading, Key<BuildingKind> building, UpgradesView upgrades)
    {
        if (reading.Def(building).Can.OfType<GivesPrestige>().FirstOrDefault() is not { ByTier: var gives }) return null;
        int now = reading.Standing(building)!.Tier;
        return upgrades.Tiers.Select(tier => new GateTierView(tier, tier.Tier <= gives.Count ? gives[tier.Tier - 1] : null, tier.Tier == now)).ToSeq();
    }
}
