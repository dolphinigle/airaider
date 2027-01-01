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
        to.Condition<OwnBonusAtLeast>((reading, asked, _) => reading.Able<EarnsPrestige>().Any(able => reading.OwnBonusOf(able.Building.Kind)!.Share >= asked.Share));
        Collecting.Add(to);
        // What gives Prestige by standing there gives it at once. What is earned comes with the next week's work.
        to.Hear<BuildingBuilt>((change, built) => CountIfItGives(change, built.Building));
        to.Hear<TierRaised>((change, raised) => CountIfItGives(change, raised.Building));
    }

    private static void CountIfItGives(Change change, Key<BuildingKind> building)
    {
        if (change.Now.Def(building).Can.OfType<GivesPrestige>().Any()) Counting.CountNow(change);
    }
}
