using Misfits.Core;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Needs;
using Misfits.Stock;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>An upgrade that was pressed: what it is, what it does, and what it costs (point 4394).</summary>
/// <param name="Is">What kind of upgrade: "New good for the Smithy".</param>
/// <param name="Does">One short line, or two.</param>
/// <param name="From">What the good it brings is made of, once for each way to make it here.</param>
/// <param name="Into">What that good is made into.</param>
/// <param name="Brings">The battle items it brings.</param>
public sealed record UpgradeSheetView(UpgradeView Upgrade, int Tier, Line Is, Line Does, Seq<Seq<Named<Good>>> From, Seq<Named<Good>> Into, Seq<Line> Brings);

public static class UpgradeSheetsShown
{
    public static UpgradeSheetView UpgradeSheet(this Reading reading, Key<BuildingKind> building, UpgradeView upgrade, int tier)
    {
        Line name = reading.BuildingName(building);
        UpgradeKind? kind = upgrade.Kind is { } key ? reading.Def(key) : null;
        Line @is = upgrade.Sort switch
        {
            UpgradeSort.Good => Line.Of("fort-page/upgrade/new-good", ("building", name)),
            UpgradeSort.Toggle => Line.Of("fort-page/upgrade/toggle", ("building", name)),
            _ => Line.Of("fort-page/upgrade/upgrade", ("building", name)),
        };
        if (upgrade is not { Sort: UpgradeSort.Good, Good.Key: var good }) return new(upgrade, tier, @is, Does(reading, upgrade, kind), [], [], Brings(reading, kind));
        return new(upgrade, tier, @is, Does(reading, upgrade, kind),
            reading.Defs<Recipe>().Where(way => way.Building == building && way.Makes == Holdings.Of(good) && way.From.Count > 0).OrderBy(way => way.Order).Select(way => way.From.Distinct().Select(Name).ToSeq()).ToSeq(),
            reading.Defs<Recipe>().Where(way => way.From.Contains(good)).OrderBy(way => reading.Def(way.Building).Order).ThenBy(way => way.Order).Select(way => reading.GoodOf(way.Makes)).OfType<Good>().Select(made => made.Key).Distinct().Select(Name).ToSeq(), []);

        Named<Good> Name(Key<Good> one) => new(one, reading.NameOf(one));
    }

    private static Line Does(Reading reading, UpgradeView upgrade, UpgradeKind? kind) => upgrade.Sort switch
    {
        UpgradeSort.Good => Line.Of("fort-page/upgrade/can-make", ("good", upgrade.Good!.Name)),
        UpgradeSort.Toggle when kind!.Group == UpgradeGroup.WorkToggle => Line.Of("fort-page/upgrade/uses-and-works-better", ("good", upgrade.Good!.Name)),
        UpgradeSort.Toggle => Line.Of("fort-page/upgrade/uses-and-improves", ("good", upgrade.Good!.Name), ("need", reading.NameOf(reading.Defs<NeedItem>().First(item => item.Upgrade == kind!.Key).Need))),
        UpgradeSort.Supplies => Line.Of("fort-page/upgrade/supplies"),
        UpgradeSort.Auto => upgrade.Name == Line.Of("fort-page/inside/auto") ? Line.Of("fort-page/upgrade/auto") : Line.Of("fort-page/upgrade/auto-limits"),
        // It raises what a tier of the building raises.
        UpgradeSort.GoldLevel => Line.Of("fort-page/upgrade/works-better"),
        _ when kind!.HasOwnWords => reading.WordOf(kind.Key, "does"),
        _ when kind.Bonuses is [var row, ..] => row.Stat switch
        {
            "BattleItemUpkeep" => Line.Of("fort-page/upgrade/items-use-less"),
            "RelicStrength" => Line.Of("fort-page/upgrade/relics-stronger"),
            "Keeping" => Line.Of("fort-page/upgrade/keeps"),
            "EscapeGap" => Line.Of("fort-page/upgrade/fewer-escapes"),
            _ => Line.Of("fort-page/upgrade/works-better"),
        },
        _ => Line.Of("fort-page/upgrade/battle-items"),
    };

    private static Seq<Line> Brings(Reading reading, UpgradeKind? kind) =>
        kind is null ? [] : reading.Defs<BattleItem>().Where(item => item.UnlockedBy == kind.Key).OrderBy(item => item.Key).Select(item => reading.NameOf(item.Key)).ToSeq();
}
