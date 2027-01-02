using Misfits.Calendar;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Fort;
using Misfits.Units;
using Misfits.Week;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>What the Embassy is there for (concept-art.md, "The Embassy, with the factions"): how the nine like us, and the wagons of gifts that go to them.</summary>
/// <param name="Wagons">Its tiles. Their brushes are the factions, in the order of <paramref name="Factions"/>.</param>
/// <param name="Between">The wars and pacts that run now.</param>
/// <param name="OnTheWay">What the factions send next, the soonest first.</param>
public sealed record EmbassyView(GridView Wagons, Seq<FactionView> Factions, Seq<BetweenView> Between, Seq<OnTheWayView> OnTheWay);

/// <param name="Made">What its wagons bring this week.</param>
/// <param name="Fades">What is forgotten this week.</param>
/// <param name="Step">What they call us now: "Shipmate".</param>
/// <param name="Next">The favour at which they call us something better. None: it is the best.</param>
/// <param name="IsFriend">They like us enough to bring work; before that their envoy greets us coolly.</param>
/// <param name="Wagons">So many go to them.</param>
/// <param name="More">One wagon more goes to them: an empty one, else one that rests. None: each has its work.</param>
/// <param name="Less">None: none goes to them.</param>
public sealed record FactionView(Key<Faction> Key, Line Name, Amount Favour, Amount Made, Amount Fades, Line Step, Amount? Next, bool IsFriend, Seq<FavourStepView> Steps, int? WeeksToGift, int? WeeksToSomebody, BetweenView? Between,
    int Wagons, Command? More, Command? Less, HostView Envoy, OtherEnvoy Dismiss)
{
    /// <summary>The colour of words on its cloth, "#1c3452".</summary>
    public required string Edge { get; init; }
    public required string Cloth { get; init; }
    public Amount Change => Made - Fades;
}

public enum StepBrings { Quests, Somebody, Gift, Building }

/// <param name="From">So much favour.</param>
/// <param name="Name">What they call us then.</param>
/// <param name="IsNow">It is the one we stand on.</param>
/// <param name="Weeks">So often somebody comes. None: by the favour.</param>
public sealed record FavourStepView(Amount From, Line Name, StepBrings Brings, bool IsReached, bool IsNow, int? Weeks);

/// <param name="Weeks">It goes on for so many, this one among them.</param>
public sealed record BetweenView(Key<RelationKind> Kind, Line Name, Named<Faction> One, Named<Faction> Other, int Weeks)
{
    public Named<Faction> OtherThan(Key<Faction> faction) => One.Key == faction ? Other : One;
}

/// <param name="Brings">A gift or somebody.</param>
public sealed record OnTheWayView(Named<Faction> From, StepBrings Brings, int Weeks);

/// <summary>Another envoy can be had in the place of this one.</summary>
/// <param name="Costs">Of this faction's favour.</param>
/// <param name="WhyNot">None: it can be done.</param>
public sealed record OtherEnvoy(Command Does, Amount Costs, Line? WhyNot);

/// <summary>The envoy who greets us, as large and where they stand in the picture of their home.</summary>
/// <param name="Drawn">Their picture.</param>
/// <param name="Voice">None: they aren't heard yet.</param>
public sealed record HostView(string Drawn, string? Voice, Share Height, Share Top, Share Right);

public static class EmbassyShown
{
    /// <param name="building">The factions send envoys there.</param>
    internal static EmbassyView? EmbassyView(this Reading reading, Key<BuildingKind> building, Forecast? coming)
    {
        if (reading.PlanOf(building) is null) return null;
        Recipe[] gifts = [.. reading.Unlocked(building).Where(recipe => FactionOf(recipe) is not null)];
        GridView wagons = reading.GridView(building, gifts, coming);
        Seq<BetweenView> between = reading.Relations().Where(relation => relation.IsRunning && relation.LastWeek >= reading.Week()).Select(relation => Between(reading, relation)).ToSeq();
        Seq<FactionView> factions = gifts.Select((recipe, brush) => Faction(reading, FactionOf(recipe)!, brush, wagons, between)).ToSeq();
        return new(wagons, factions, between, factions.SelectMany(OnTheWay).OrderBy(one => one.Weeks).ToSeq());

        Faction? FactionOf(Recipe recipe) => reading.Defs<Faction>().FirstOrDefault(faction => Favour.HoldingOf(faction.Key) == recipe.Makes);
    }

    private static FactionView Faction(Reading reading, Faction faction, int brush, GridView wagons, Seq<BetweenView> between)
    {
        Amount favour = reading.FavourOf(faction.Key), made = wagons.Tiles.Where(tile => tile.Brush == brush).Select(tile => tile.Makes).Aggregate(Amount.Zero, (all, one) => all + one);
        FavourStep now = reading.StepOf(faction.Key);
        TileView? last = wagons.Tiles.LastOrDefault(tile => tile.Brush == brush);
        TileView? free = wagons.Tiles.FirstOrDefault(tile => tile.Brush is null) ?? wagons.Tiles.LastOrDefault(tile => tile.Brush != brush && tile.State == TileState.Rests);
        return new(faction.Key, reading.NameOf(faction.Country), favour, made, reading.FadesOf(favour + made), reading.NameOf(faction.Key, now.Key), reading.NextStepOf(faction.Key)?.From, now.Shares > 0,
            reading.Steps().Where(step => step.Shares > 0).Select(step => new FavourStepView(step.From!.Value, reading.NameOf(faction.Key, step.Key), Brings(reading, step), favour >= step.From.Value, step == now, step.PeopleTake > Share.None ? reading.The<FactionNumbers>().Lanes.PeopleWeeks : null)).ToSeq(),
            reading.WeeksToGift(faction.Key), reading.WeeksToSomebody(faction.Key), between.FirstOrDefault(one => one.One.Key == faction.Key || one.Other.Key == faction.Key),
            wagons.Tiles.Count(tile => tile.Brush == brush), free is null ? null : wagons.Paint(free.Number, brush), last is null ? null : wagons.Paint(last.Number, null),
            Host(reading, reading.EnvoyOf(faction.Key)), Other(reading, new DismissEnvoy(faction.Key)))
        {
            Edge = faction.Edge,
            Cloth = faction.Cloth,
        };
    }

    private static HostView Host(Reading reading, Envoy envoy) => new(envoy.Key.Name, reading.VoiceOf(envoy), envoy.Height, envoy.Top, envoy.Right);

    private static OtherEnvoy Other(Reading reading, DismissEnvoy dismiss) => new(dismiss, reading.CostOf(dismiss).Pays.Single().HowMuch, reading.Refuse(dismiss)?.Why);

    internal static StepBrings Brings(Reading reading, FavourStep step) => step == reading.Steps()[^1] ? StepBrings.Building : step.Gift is not null ? StepBrings.Gift : step.PeopleTake > Share.None ? StepBrings.Somebody : StepBrings.Quests;

    private static BetweenView Between(Reading reading, Relation relation) => new(relation.Kind, reading.NameOf(relation.Kind), Named(reading, relation.A), Named(reading, relation.B), relation.LastWeek!.Value - reading.Week() + 1);

    private static Named<Faction> Named(Reading reading, Key<Faction> faction) => new(faction, reading.NameOf(reading.Def(faction).Country));

    private static IEnumerable<OnTheWayView> OnTheWay(FactionView faction)
    {
        Named<Faction> from = new(faction.Key, faction.Name);
        if (faction.WeeksToGift is { } gift) yield return new(from, StepBrings.Gift, gift);
        if (faction.WeeksToSomebody is { } somebody) yield return new(from, StepBrings.Somebody, somebody);
    }
}
