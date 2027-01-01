using Misfits.Core;

namespace Misfits.Finds;

/// <summary>Loot, what lies unopened, and who waits to be taken in.</summary>
public sealed class FindsModule : Module
{
    /// <summary>Of what is found and fought. Prestige raises it.</summary>
    public static readonly Stat<TheGame, Amount> WorldLevel = Stat.OfGame<Amount>("WorldLevel");

    /// <summary>After those of the company who go: whoever nobody took in goes too.</summary>
    public static readonly Step WaitingLeave = new("those who wait leave", WhoStays.WaitingLeave);

    /// <summary>In the new week, from the work of the last one.</summary>
    public static readonly Step NewcomersCome = new("newcomers come", Searching.NewcomersCome, ThrowsDice: true);

    public override void Add(Registry to)
    {
        to.Says<FindsRecruits>();
        to.Says<FindsCaptives>();
        to.Says<AsksForSkill>();
        to.Says<AsksForPeople>();
        to.Language<Holds>();
        to.Says<HoldsGoods>();
        to.Says<HoldsUnit>();
        to.Says<HoldsRelic>();
        to.Says<HoldsChest>();
        to.Says<HoldsItem>();
        to.Says<HoldsAmount>();
        to.Language<Loot>();
        to.Says<HoldingLoot>();
        to.Says<ItemLoot>();
        to.Says<CoveredLoot>();
        to.Stat(WorldLevel);
        to.Content<LootRow>("finds/rows");
        to.Content<LootOdds>("finds/difficulties");
        to.Content<MoreLeans>("finds/leans");
        to.Numbers<FindNumbers>("finds/numbers");
        ContentRules.Add(to);
        to.Part(FindState.Unopened.Table);
        to.Part(FindState.Waiting.Table);
        to.Part(FindState.Wishes.Table);
        to.Part(FindState.Counts.Part);
        to.Fact<FindCame>();
        to.Fact<FirstFind>();
        to.Fact<Opened>();
        to.Fact<ChestOpened>();
        to.Fact<RareFound>();
        to.Fact<UnitHired>();
        to.Fact<UnitCaptured>();
        to.Fact<UnitTurnedAway>();
        to.Fact<UnitTiredOfWaiting>();
        to.Fact<LootGiven>();
        to.Effect<AddCovered>((change, add, _, why) => change.AddCovered(
            new(add.Kind, add.Star) { Worth = add.Worth, Leans = add.Leans, OneOf = add.OneOf, HasMoreLeans = add.HasMoreLeans, Level = change.Now.WorldLevel() }, new(why, add.WeWereThere)));
        Opening.Add(to);
        WhoStays.Add(to);
        Searching.Add(to);
    }
}
