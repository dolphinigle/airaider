using Misfits.Core;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Needs;

/// <summary>Their Morale or Terror carries less than the level they have.</summary>
public sealed record SpiritsAreLow(Role<Id<Unit>> Who) : Condition;

/// <summary>Somebody's was just set: so much higher than before, or so much lower.</summary>
public sealed record SpiritsMoved(bool Up, Amount AtLeast) : Condition
{
    protected override string IsAbout => nameof(SpiritsSet);
}

/// <summary>Somebody's was just set: a level they could use last week is out of their reach.</summary>
public sealed record SpiritsCarryLess : Condition
{
    protected override string IsAbout => nameof(SpiritsSet);
}

/// <summary>What was just served for the first time is for this need.</summary>
public sealed record GoodWasFor(Key<Need> Need) : Condition
{
    protected override string IsAbout => nameof(FirstServed);
}

/// <summary>Everybody who has this need got something of it last week.</summary>
public sealed record NeedWasMet(Key<Need> Need) : Condition;

/// <summary>Somebody got nothing of it last week.</summary>
public sealed record NeedWasMissed(Key<Need> Need) : Condition;

public sealed record NeedIsServed(Key<Need> Need) : Condition;

/// <summary>Somebody is given this good for this need.</summary>
public sealed record GoodIsUsed(Key<Need> Need, Key<Good> Good) : Condition;

/// <summary>It could be had for this need, and nobody is to get it.</summary>
public sealed record GoodIsOff(Key<Need> Need, Key<Good> Good) : Condition;

public sealed record IsRich : Condition;

public sealed record IsNearlyBroke : Condition;

/// <summary>Out of the kind's own row, unless points or weeks stand here.</summary>
public sealed record GivesMood(Role<Id<Unit>> Who, Key<MoodKind> Kind) : Effect
{
    public Amount? Points { get; init; }
    public int? Weeks { get; init; }
}

/// <param name="Weeks">With this one.</param>
public sealed record MeetsFree(Key<Need> Need, int Weeks) : Effect;

/// <summary>So many of their needs are served. What comes with the beds isn't one of them.</summary>
public sealed record NeedsServed(Standing Whose, int AtLeast) : Condition;

/// <summary>They could have some good, and none of them is to get it.</summary>
public sealed record SomeGoodIsOff(Standing Whose) : Condition;

internal static class Conditions
{
    public static void Add(Registry to)
    {
        to.Condition<SpiritsAreLow>((reading, asked, cast) => cast.Who(asked.Who) is var who && reading.CarriedLevel(who) < reading.LevelOf(who));
        to.Condition<SpiritsMoved>((_, asked, cast) => cast.Told is SpiritsSet set && (asked.Up ? set.Now - set.Before : set.Before - set.Now) >= asked.AtLeast);
        to.Condition<SpiritsCarryLess>((reading, _, cast) => cast.Told is SpiritsSet set && reading.LevelOf(set.Unit) is var level
            && Math.Min(level, set.Level) < Math.Min(level, reading.LevelCarriedBy(reading.Unit(set.Unit).Standing, set.Before)));
        to.Condition<GoodWasFor>((reading, asked, cast) => cast.Told is FirstServed { What: var what } && reading.Def(asked.Need).Whose == what.Whose && reading.ItemsFor(asked.Need).Any(item => item.Good == what.Good));
        to.Condition<NeedWasMet>((reading, asked, _) => Of(reading, asked.Need) is var met && met.Any() && met.All(one => one.IsMet));
        to.Condition<NeedWasMissed>((reading, asked, _) => Of(reading, asked.Need).Any(one => !one.IsMet));
        to.Condition<NeedIsServed>((reading, asked, _) => reading.IsServed(asked.Need));
        to.Condition<GoodIsUsed>((reading, asked, _) => reading.All(reading.Def(asked.Need).Whose).Any(unit => reading.BasketsOf(unit).Any(basket => basket.Need.Key == asked.Need && basket.Portions.Any(portion => portion.Good == asked.Good))));
        to.Condition<GoodIsOff>((reading, asked, _) => reading.RuleFor(new(reading.Def(asked.Need).Whose, asked.Good)).To == ServedTo.Nobody && reading.ItemsFor(asked.Need).Any(item => item.Good == asked.Good));
        to.Condition<NeedsServed>((reading, asked, _) => NeedsOf(reading, asked.Whose).Count(need => !need.IsExtra && reading.IsServed(need.Key)) >= asked.AtLeast);
        to.Condition<SomeGoodIsOff>((reading, asked, _) => NeedsOf(reading, asked.Whose).Any(need => reading.ItemsFor(need.Key).Any(item => reading.RuleFor(new(asked.Whose, item.Good)).To == ServedTo.Nobody)));
        to.Condition<IsRich>((reading, _, _) => reading.WagesOfAWeek() is var wages && wages > Amount.Zero && reading.Held(Holdings.Gold) >= wages * reading.The<NeedNumbers>().RichWeeks);
        to.Condition<IsNearlyBroke>((reading, _, _) => reading.Held(Holdings.Gold) < reading.WagesOfAWeek() * reading.The<NeedNumbers>().BrokeWeeks);
        to.Effect<GivesMood>((change, give, cast, _) => change.GiveMood(cast.Who(give.Who), give.Kind, give.Points, give.Weeks));
        to.Effect<MeetsFree>((change, meet, _, _) => change.MeetFree(meet.Need, meet.Weeks));
    }

    private static IEnumerable<Need> NeedsOf(Reading reading, Standing whose) => reading.Defs<Need>().Where(need => need.Whose == whose);

    private static IEnumerable<NeedMet> Of(Reading reading, Key<Need> need) => reading.All(reading.Def(need).Whose).SelectMany(reading.NeedsMet).Where(met => met.Need == need);
}
