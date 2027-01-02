using Misfits.Core;

namespace Misfits.Factions;

/// <summary>The nine factions: how they feel about us, what they ask and give, how they stand to each other; and where the fort lies among them.</summary>
public sealed class FactionsModule : Module
{
    /// <summary>With the spoiling of the goods, in the same week's book.</summary>
    public static readonly Step FavourFades = new("favour fades", Favour.Fade);
    /// <summary>By the favour that is left.</summary>
    public static readonly Step LanesFill = new("gifts of the factions", Lanes.Fill, ThrowsDice: true);
    public static readonly Step RelationsMove = new("factions fall out and make up", Between.Move, ThrowsDice: true);
    /// <summary>After all that moves favour.</summary>
    public static readonly Step LooksAtThem = new("how the factions feel", Bonds.LookAtThem);
    /// <summary>In the new week, before the board is dealt.</summary>
    public static readonly Step WishQuests = new("factions ask for quests", TheirQuests.Wish, ThrowsDice: true);

    public override void Add(Registry to)
    {
        to.Says<MeetsFactions>();
        to.Content<Faction>("factions/factions");
        // "The Elven Woods", as on the map.
        to.Named<Faction>("faction", (reading, faction) => reading.NameOf(reading.Def(faction).Country));
        to.Content<FavourStep>("factions/steps");
        to.Content<RelationKind>("factions/relations");
        to.Content<TheirRow>("factions/loot");
        to.Content<Envoy>("factions/envoys");
        to.Content<EnvoyVoice>("factions/envoy-voices");
        to.Numbers<FactionNumbers>("factions/numbers");
        ContentRules.Add(to);
        to.Part(FactionState.Home.Part);
        to.Part(FactionState.Bonds.Table);
        to.Part(FactionState.Relations.Table);
        to.Part(FactionState.Envoys.Table);
        to.Part(FactionState.Quests.Table);
        to.Part(FactionState.Board.Part);
        to.Fact<StepReached>();
        to.Fact<FirstReady>();
        to.Fact<SideTaken>();
        to.Fact<GiftCame>();
        to.Fact<UnitCame>();
        to.Fact<BlueprintCame>();
        to.Fact<WorkStopped>();
        to.Fact<WorkAgain>();
        to.Fact<InDebtAgain>();
        to.Fact<DebtSettled>();
        to.Fact<RelationBrews>();
        to.Fact<RelationDue>();
        to.Fact<RelationOver>();
        to.Fact<RelationBegan>();
        to.Holds(Favour.KindOf);
        to.Called<Relation>(reading => reading.Relations().Select(relation => relation.Id), (reading, id) => reading.Relation(id) is { } relation ? reading.NameOf(relation.Kind) : Line.Of("factions/relation-over"));
        Homes.Add(to);
        Envoys.Add(to);
        Gifts.Add(to);
        TheirQuests.Add(to);
        InContent.Add(to);
    }
}
