using Misfits.Core;
using Misfits.Fort;

namespace Misfits.Prestige;

/// <summary>How famous the company is, and what comes of it: what it may keep in use, rewards, more people, a harder world.</summary>
public sealed class PrestigeModule : Module
{
    /// <summary>After the week's work, and before anybody's Morale is known.</summary>
    public static readonly Step Count = new("prestige is counted", Counting.CountTheWeek);

    public override void Add(Registry to)
    {
        to.Says<GivesPrestige>();
        to.Says<EarnsPrestige>();
        to.Content<Rung>("prestige/rungs");
        to.Content<Tier>("prestige/tiers");
        to.Numbers<PrestigeNumbers>("prestige/numbers");
        ContentRules.Add(to);
        to.Part(PrestigeState.Renown.Part);
        to.Part(PrestigeState.Rungs.Table);
        to.Part(PrestigeState.Collections.Table);
        to.Fact<PrestigeCounted>();
        to.Fact<RungReached>();
        to.Fact<TierReached>();
        to.Fact<TierLost>();
        to.Fact<TierRegained>();
        to.Fact<PrestigeShort>();
        to.Fact<ManpowerLimitMoved>();
        to.Fact<CollectionGrew>();
        to.Gives(Ladder.Give);
        to.Gives(Counting.Give);
        to.Gives(OwnBonuses.Give);
        to.Condition<TierAtLeast>((reading, asked, _) => reading.TierNow().Order >= reading.Def(asked.Tier).Order);
        to.Condition<RungWasReached>((reading, asked, _) => reading.Paid(asked.Rung) is not null);
        to.Condition<OwnBonusAtLeast>((reading, asked, _) => reading.Able<EarnsPrestige>().Any(able => reading.OwnBonusOf(able.Building.Kind)!.Share >= asked.Share));
        to.Forbid<OpenPlace>((reading, _) => reading.WhyNotGrow());
        to.Forbid<AddRoom>((reading, _) => reading.WhyNotGrow());
        to.Forbid<RaiseTier>(Ladder.WhyNotRaise);
        Collecting.Add(to);
        // Prestige comes with the week's end, so a company begins with none (D-1103 point 4410). What gives it by standing there gives more at once when it is raised.
        to.Hear<TierRaised>((change, raised) => CountIfItGives(change, raised.Building));
    }

    private static void CountIfItGives(Change change, Key<BuildingKind> building)
    {
        if (change.Now.Def(building).Can.OfType<GivesPrestige>().Any()) Counting.CountNow(change);
    }
}
