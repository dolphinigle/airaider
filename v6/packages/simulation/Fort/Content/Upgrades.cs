using Misfits.Core;
using Misfits.Stock;

namespace Misfits.Fort;

public enum UpgradeGroup
{
    /// <summary>A good the building can make from then on.</summary>
    Makes,
    /// <summary>Uses a good up, and more gets done. The player switches it on and off.</summary>
    WorkToggle,
    /// <summary>Gives a good to those the building is for. The player switches it on and off.</summary>
    NeedToggle,
    /// <summary>Its toggles can use up more, to do more.</summary>
    Supplies,
    /// <summary>One more place at a job.</summary>
    Seat,
    /// <summary>One more room of the same building.</summary>
    Room,
    Special,
}

/// <param name="Tier">The building must have reached it.</param>
/// <param name="Costs">What the first costs, the second, and so on.</param>
public sealed record UpgradeKind(Key<UpgradeKind> Key, Key<BuildingKind> Building, UpgradeGroup Group, int Tier, [property: FromBalance] Seq<Cost> Costs) : IRow<UpgradeKind>, IWorded
{
    /// <summary>What it lets the building make, or what it uses up.</summary>
    public Key<Good>? Good { get; init; }
    /// <summary>At which job of the building a seat is.</summary>
    public string? Job { get; init; }
    /// <summary>It can only be bought once this one is.</summary>
    public Key<UpgradeKind>? After { get; init; }
    /// <summary>How often it can be bought.</summary>
    public int Copies { get; init; } = 1;
    /// <summary>It can be bought again and again.</summary>
    public bool IsEndless { get; init; }
    /// <summary>The tier the second one needs, the third, and so on; the last stands for all that follow. None: the same as the first.</summary>
    public Seq<int> LaterTiers { get; init; } = [];
    /// <summary>A faction has to give the plan of it first.</summary>
    public bool NeedsBlueprint { get; init; }
    public Seq<BonusRow> Bonuses { get; init; } = [];
    public Seq<Ability> Can { get; init; } = [];

    public bool IsToggle => Group is UpgradeGroup.WorkToggle or UpgradeGroup.NeedToggle;

    /// <summary>What a good, a seat or a room is called says the good, the job, the building.</summary>
    public bool HasOwnName => IsToggle || Group == UpgradeGroup.Special && !NeedsBlueprint;
    /// <summary>What it does is told of it alone; of all others the game works it out.</summary>
    public bool HasOwnWords => Can.Count > 0 || Group == UpgradeGroup.Room;
    public IEnumerable<string> Words => [.. HasOwnName ? ["name"] : Array.Empty<string>(), .. HasOwnWords ? ["does"] : Array.Empty<string>()];

    /// <summary>Past the last price that is written, a room goes on getting dearer as the rooms before it did; anything else costs the same again.</summary>
    /// <param name="copy">Counted from 1.</param>
    public Cost CostOf(int copy)
    {
        if (copy <= Costs.Count) return Costs[copy - 1];
        return Group == UpgradeGroup.Room ? new() { Pays = Costs[^1].Pays.Select(price => price with { HowMuch = new(Rounding.Divide((Int128)price.HowMuch.Hundredths * copy, Costs.Count)) }).ToSeq() } : Costs[^1];
    }

    /// <param name="copy">Counted from 1.</param>
    public int TierOf(int copy) => copy <= 1 || LaterTiers.Count == 0 ? Tier : LaterTiers[Math.Min(copy - 2, LaterTiers.Count - 1)];
}
