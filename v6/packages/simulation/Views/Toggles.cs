using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.Week;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>The six looks of a toggle (points 2869, 2870).</summary>
public enum ToggleState
{
    On,
    Off,
    /// <summary>It is on, but there isn't enough of its good.</summary>
    Out,
    /// <summary>It is on, but nobody works there, so it takes nothing.</summary>
    Resting,
    /// <summary>Not bought, or undone.</summary>
    ForSale,
    /// <summary>The building's tier is too low for it.</summary>
    Locked,
}

/// <summary>A strength a toggle can run at.</summary>
/// <param name="Takes">Of its good in a week like this one.</param>
/// <param name="Does">None: it runs at it, or can't.</param>
public sealed record StepView(int Step, Share Gives, Amount Takes, bool IsChosen, Command? Does);

/// <param name="Tier">Of the building, from which on it can be bought.</param>
/// <param name="Steps">The first is the least it can run at.</param>
/// <param name="Price">As long as it isn't bought.</param>
/// <param name="Does">Switches it on or off, or buys it. None: that can't be done now.</param>
public sealed record ToggleView(Key<UpgradeKind> Toggle, Named<Good> Good, ToggleState State, int Tier, Seq<StepView> Steps, Seq<PriceView> Price, Command? Does)
{
    /// <summary>The strength it runs at, or would.</summary>
    public StepView Now => Steps.First(step => step.IsChosen);

    /// <summary>The next strength, after the last one the first. None: there is only one.</summary>
    public StepView? Next
    {
        get
        {
            StepView[] can = [.. Steps.Where(step => step.IsChosen || step.Does is not null)];
            return can.Length < 2 ? null : can[(Array.IndexOf(can, Now) + 1) % can.Length];
        }
    }
}

/// <summary>A building whose work goods can help.</summary>
/// <param name="Where">Its room.</param>
public sealed record TogglesOfView(Key<BuildingKind> Building, Spot Where, Line Name, int Tier, Share Effectiveness, Seq<ToggleView> Toggles)
{
    public bool IsOut => Toggles.Any(toggle => toggle.State == ToggleState.Out);
}

/// <summary>The Toggles layer. What meets needs isn't here: those goods are no toggles (point 1014).</summary>
/// <param name="Goods">What the bought toggles take, the one that is gone first before the others.</param>
public sealed record TogglesView(Seq<TogglesOfView> Buildings, Seq<GoodView> Goods);

public static class TogglesShown
{
    /// <summary>What can't change as the game goes on.</summary>
    private static readonly Derived<Key<BuildingKind>, Seq<UpgradeKind>> OfWork = new("toggles of a building", (reading, building) =>
        reading.Defs<UpgradeKind>().Where(kind => kind.Building == building && kind.Group == UpgradeGroup.WorkToggle).OrderBy(kind => kind.Tier).ThenBy(kind => kind.Key).ToSeq());

    /// <param name="coming">It knows what is made in the week before a toggle needs it. Until it is there, only what is in stock counts.</param>
    public static TogglesView TogglesView(this Reading reading, Forecast? coming)
    {
        HashSet<Key<UpgradeKind>>? starved = coming is null ? null : [.. coming.Told.OfType<ToggleStarved>().Select(one => one.Toggle)];
        Seq<TogglesOfView> buildings = reading.Buildings().Where(building => reading.Get(OfWork, building.Kind).Count > 0).Select(building => new TogglesOfView(
            building.Kind, reading.RoomsOf(building.Kind)[0], reading.BuildingName(building.Kind), building.Tier, reading.EffectivenessOf(building.Kind).Total,
            reading.Get(OfWork, building.Kind).Select(kind => ToggleOf(reading, building, kind, starved)).ToSeq())).ToSeq();
        Dictionary<Holding, Outlook> after = FortPageShown.After(coming);
        return new(buildings, buildings.SelectMany(building => building.Toggles).Where(toggle => toggle.State is not (ToggleState.ForSale or ToggleState.Locked)).Select(toggle => toggle.Good.Key).Distinct()
            .Select(good => FortPageShown.Good(reading, good, after)).OrderBy(good => good.IsOut ? -1 : good.Weeks ?? int.MaxValue).ThenBy(good => good.Good).ToSeq());
    }

    private static ToggleView ToggleOf(Reading reading, Building building, UpgradeKind kind, HashSet<Key<UpgradeKind>>? starved)
    {
        Toggle? bought = reading.HasUpgrade(kind.Key) ? reading.Upgrade(kind.Key)!.Toggle : null;
        ToggleTurn? turn = reading.TurnOf(building.Kind)?.Toggles.FirstOrDefault(one => one.Toggle == kind.Key);
        ToggleState state = bought is null ? building.Tier < kind.Tier ? ToggleState.Locked : ToggleState.ForSale
            : !bought.IsOn ? ToggleState.Off
            : turn is null ? ToggleState.Resting
            : (starved?.Contains(kind.Key) ?? !turn.Runs) ? ToggleState.Out : ToggleState.On;
        int highest = reading.HighestStep(kind), chosen = bought?.Step ?? reading.Upgrade(kind.Key)?.Toggle?.Step ?? highest;
        Seq<StepView> steps = reading.StepsOf(kind).Select(one => new StepView(one.Step.Step, one.Step.Gives, one.Takes, one.Step.Step == chosen,
            bought is not null && one.Step.Step != chosen && one.Step.Step <= highest ? new SetStep(kind.Key, one.Step.Step) : null)).ToSeq();
        Named<Good> good = new(kind.Good!.Value, reading.NameOf(kind.Good!.Value));
        if (bought is not null) return new(kind.Key, good, state, kind.Tier, steps, [], new Switch(kind.Key, !bought.IsOn));
        BuyUpgrade buy = new(kind.Key);
        return new(kind.Key, good, state, kind.Tier, steps, BuildShown.Price(reading, reading.CostOf(buy)), reading.Refuse(buy) is null ? buy : null);
    }
}
