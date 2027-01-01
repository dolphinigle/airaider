using Misfits.Calendar;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Needs;

/// <summary>What everybody uses up in a week, and what comes of it: Morale for mercs, Terror for thralls.</summary>
public sealed class NeedsModule : Module
{
    public static readonly Stat<Id<Unit>, Amount> Morale = OfUnit<Amount>("Morale");

    /// <summary>What frightens a thrall, before it is known how far they are kept in line.</summary>
    public static readonly Stat<Id<Unit>, Amount> Dread = OfUnit<Amount>("Dread");

    public static readonly Stat<Id<Unit>, Amount> Terror = OfUnit<Amount>("Terror");

    /// <summary>In points, each a part of what the next level needs.</summary>
    public static readonly Stat<Id<Unit>, Amount> TraitMood = OfUnit<Amount>("TraitMood");

    public static readonly Stat<Id<Unit>, Amount> Wage = OfUnit<Amount>("Wage");

    /// <summary>How much of a portion somebody uses up.</summary>
    public static readonly Stat<Meal, Share> Takes = new("Takes", (reading, of) =>
        [new OneUnit(of.Unit), new AllOf(reading.Unit(of.Unit).Standing), new ForNeed(of.Need), new ForGood(of.Good), new WholeGame()]);

    /// <summary>The same for all, on top of everything else.</summary>
    public static readonly Stat<TheGame, Share> ByDifficulty = Stat.OfGame<Share>("ByDifficulty");

    /// <summary>After the buildings have worked, and after everybody new is in.</summary>
    public static readonly Step Use = new("needs are met", Eating.Use);

    public static readonly Step CountHunger = new("hunger counted", GoingHungry.Count);

    /// <summary>After Prestige is counted and people have met.</summary>
    public static readonly Step SetSpirits = new("morale and terror set", SpiritsOf.Set);

    /// <summary>After everything that earns gold.</summary>
    public static readonly Step PayWages = new("wages paid", Wages.Pay);

    public override void Add(Registry to)
    {
        to.Says<Serves>();
        to.Says<OwnComforts>();
        to.Content<Need>("needs/needs");
        to.Content<NeedItem>("needs/items");
        to.Content<Comfort>("needs/comforts");
        to.Content<MoodKind>("needs/moods");
        to.Numbers<NeedNumbers>("needs/numbers");
        ContentRules.Add(to);
        AddState(to);
        AddFacts(to);
        foreach (Stat<Id<Unit>, Amount> stat in new[] { Morale, Dread, Terror, TraitMood, Wage }) to.Stat(stat);
        to.Stat(Takes);
        to.Whom<ForNeed>();
        to.Whom<ForGood>();
        to.Stat(ByDifficulty);
        to.GivesTo<OneUnit>(SpiritsOf.Gives);
        Conditions.Add(to);
        Access.Add(to);
        to.Hear<UnitJoined>((change, joined) => Welcome(change, joined.Unit, joined.From));
        to.Hear<StandingChanged>((change, changed) => Welcome(change, changed.Unit, from: null));
        to.Hear<UnitLeft>((change, left) => Forget(change, left.Unit, keepsComforts: left.By == Departure.Retired));
    }

    private static void AddState(Registry to)
    {
        to.Part(NeedState.Spirits.Table);
        to.Part(NeedState.Got.Table);
        to.Part(NeedState.Hunger.Table);
        to.Part(NeedState.Refused.Table);
        to.Part(NeedState.Rules.Table);
        to.Part(NeedState.OwnThings.Table);
        to.Part(NeedState.Moods.Table);
        to.Part(NeedState.Free.Table);
        to.Part(NeedState.FirstServed.Table);
    }

    private static void AddFacts(Registry to)
    {
        to.Fact<SpiritsSet>();
        to.Fact<NeedShort>();
        to.Fact<NeedMissed>();
        to.Fact<WentHungry>();
        to.Fact<WarnedOfLeaving>();
        to.Fact<LeftHungry>();
        to.Fact<FirstServed>();
        to.Fact<WagesPaid>();
    }

    private static void Welcome(Change change, Id<Unit> unit, Arrival? from)
    {
        Standing standing = change.Now.Unit(unit).Standing;
        if (standing is not (Standing.Merc or Standing.Thrall))
        {
            Forget(change, unit, keepsComforts: true);
            change.DropCarried(unit);
            return;
        }
        // Moods stay: whoever made them a merc or a thrall has given them some already.
        change.Drop(NeedState.Got, unit);
        change.Drop(NeedState.Hunger, unit);
        if (from == Arrival.Retirement) SpiritsOf.BeginAgain(change, unit);
        else SpiritsOf.Begin(change, unit);
        Access.Welcome(change, unit);
        // Who was here already and is a merc now became one while the week was ending.
        if (standing == Standing.Merc) Comforts.Deal(change, unit, change.Now.Week() + (from is null ? 1 : 0));
    }

    private static void Forget(Change change, Id<Unit> unit, bool keepsComforts)
    {
        change.Drop(NeedState.Spirits, unit);
        change.Drop(NeedState.Got, unit);
        change.Drop(NeedState.Hunger, unit);
        change.Drop(NeedState.Refused, unit);
        change.Drop(NeedState.Moods, unit);
        if (!keepsComforts) change.Drop(NeedState.OwnThings, unit);
    }

    private static Stat<Id<Unit>, TNumber> OfUnit<TNumber>(string name) where TNumber : struct, IWhole<TNumber> =>
        new(name, (reading, unit) => [new OneUnit(unit), new AllOf(reading.Unit(unit).Standing), new WholeGame()]);
}
