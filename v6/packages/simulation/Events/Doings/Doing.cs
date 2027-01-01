using Misfits.Calendar;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Events;

/// <summary>An event is being told, and now it does all that its row says. Each part is done by the system that owns it, and put into words for the player.</summary>
internal sealed class Doing(Change change, Telling telling, Dice dice)
{
    public Change Change => change;
    public Reading Now => change.Now;
    public Event Row => telling.Row;
    public Dice Dice => dice;
    public Id<Unit>? A => telling.A;
    public Id<Unit>? B => telling.B;
    public StarSize Size { get; } = change.Now.SizeOf(telling.Row.Star);
    /// <summary>What its text names besides people.</summary>
    public List<Slot> Named { get; } = NamesIn(change.Now, telling.Row);

    /// <summary>Of somebody who comes, as this telling has it. None: either.</summary>
    public Gender? GenderOf(BringsFind find) =>
        telling.Story.Brings is { Count: > 0 } told && find.IsSomebody ? told[Row.Does.OfType<BringsFind>().Where(one => one.IsSomebody).TakeWhile(one => !ReferenceEquals(one, find)).Count()] : null;

    /// <summary>In the books, and wherever a number says what raised it.</summary>
    public static Line Why(Reading reading) => Line.Of("events/news-of-week", ("week", Amount.Of(reading.Week())));

    public IEnumerable<Deed> All() => Row.Does.SelectMany(Do).ToArray();

    /// <summary>What it is worth in work. Several things of one kind share it, or nine factions' favour would be worth nine events.</summary>
    public Unrounded Worth<T>(Func<T, bool> isLikeIt) where T : Outcome => Now.WorthOf(Row.Star).Times(1, Row.Does.Count(other => other is T one && isLikeIt(one)));

    private IEnumerable<Deed> Do(Outcome what) => what switch
    {
        MovesGold gold => [ToGoods.Move(this, gold)],
        MovesGood good => [ToGoods.Move(this, good)],
        // It went as they came: Raids.Plunder.
        RaidersTake => [],
        RuinsGoodsOfNeed ruins => ToGoods.Ruin(this, ruins),
        RuinsGoodsOfBuilding ruins => ToGoods.Ruin(this, ruins),
        MovesWork work => ToNumbers.Move(this, work),
        MovesOutput output => [ToNumbers.Move(this, output)],
        MovesNeed need => [ToNumbers.Move(this, need)],
        MovesQuestPay pay => [ToNumbers.Move(this, pay)],
        HardensQuest harder => [ToNumbers.Harden(this, harder)],
        MovesMorale morale => [ToPeople.Move(this, morale)],
        MovesTerror terror => [ToPeople.Move(this, terror)],
        TiesThem ties => [ToPeople.Tie(this, ties)],
        TeachesThem teaches => ToPeople.Teach(this, teaches),
        MovesTraining training => [ToPeople.Move(this, training)],
        MovesRecoveryOf recovery => ToPeople.Move(this, recovery),
        HurtsThem hurts => ToPeople.Hurt(this, hurts),
        HealsSomebody heals => [ToPeople.Heal(this, heals)],
        BringsFind find => [ToTheFort.Bring(this, find)],
        BringsItem item => [ToTheFort.Bring(this, item)],
        BringsQuest quest => [ToTheFort.Bring(this, quest)],
        MovesFavour favour => [ToTheFort.Move(this, favour)],
        LaysOnQuests lays => [ToTheFort.Lay(this, lays)],
        FillsBoard fills => [ToTheFort.Fill(this, fills)],
        _ => throw new ArgumentOutOfRangeException(nameof(what)),
    };

    /// <summary>"The Wolfkin are at war with {other}."</summary>
    private static List<Slot> NamesIn(Reading reading, Event row) =>
        row.When.OfType<Factions.InRelation>().FirstOrDefault() is { } asked && Factions.Between.RunningOf(reading, asked.Faction) is { } relation ? [new("other", reading.NameOf(relation.OtherThan(asked.Faction)))] : [];
}
