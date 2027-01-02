using Misfits.Calendar;
using Misfits.Captives;
using Misfits.Core;
using Misfits.Finds;

namespace Misfits.Factions;

/// <summary>
/// What favour brings by and by. Two lanes run side by side: gifts, which fill by what fades of the favour, and people or blueprints, which take
/// their weeks.
/// </summary>
public static class Lanes
{
    /// <summary>How much of a gift comes together in a week with so much favour as there is now, in work.</summary>
    public static Amount GiftRate(this Reading reading, Key<Faction> faction)
    {
        Amount favour = reading.FavourOf(faction);
        if (reading.GiftStepAt(favour) is null) return Amount.Zero;
        Unrounded work = Unrounded.Of(reading.DecayAt(favour)) * reading.The<FactionNumbers>().WorkForFavour - Unrounded.Of(reading.PeopleStepAt(favour)?.PeopleTake ?? Share.None);
        return Unrounded.Most(work, Unrounded.Zero).ToAmount();
    }

    /// <summary>So many weeks from now the next gift is here, if nothing changes. None: no gift is on its way.</summary>
    public static int? WeeksToGift(this Reading reading, Key<Faction> faction) => reading.BondWith(faction).Gifts.Now is { } gift && reading.GiftRate(faction) is var rate && rate > Amount.Zero
        ? (int)(((gift.Needs - gift.Has).Hundredths + rate.Hundredths - 1) / rate.Hundredths) : null;

    /// <summary>So many weeks from now somebody of theirs is here, or a blueprint. None: nobody is on the way.</summary>
    public static int? WeeksToSomebody(this Reading reading, Key<Faction> faction) =>
        reading.PeopleStepAt(reading.FavourOf(faction)) is { } step && reading.BondWith(faction).People.Now is { } coming && reading.Def(coming.Step).From <= step.From ? Rounding.Wholes(coming.Needs - coming.Has) : null;

    internal static FavourStep? GiftStepAt(this Reading reading, Amount favour) => reading.Steps().LastOrDefault(step => step.Gift is not null && step.From <= favour);

    internal static FavourStep? PeopleStepAt(this Reading reading, Amount favour) => reading.Steps().LastOrDefault(step => step.PeopleTake > Share.None && step.From <= favour);

    internal static void Fill(Change change)
    {
        if (!change.Now.FactionsAreOpen()) return;
        foreach (Faction faction in change.Now.Defs<Faction>()) new LanesOf(change, faction).Fill();
    }
}

/// <summary>One faction's week.</summary>
internal sealed class LanesOf(Change change, Faction faction)
{
    private readonly LaneNumbers _numbers = change.Now.The<FactionNumbers>().Lanes;
    private readonly Dice _dice = change.Dice($"lanes of {faction.Key}", change.Now.Week());

    public void Fill()
    {
        Amount favour = change.Now.FavourOf(faction.Key);
        Fill(change.Now.GiftStepAt(favour), change.Now.GiftRate(faction.Key), bond => bond.Gifts, (bond, lane) => bond with { Gifts = lane }, NewGift);
        Fill(change.Now.PeopleStepAt(favour), Amount.Of(1), bond => bond.People, (bond, lane) => bond with { People = lane }, NewPeople);
    }

    /// <summary>What was begun for less favour is finished first. What was begun for more is saved until there is so much again.</summary>
    private void Fill(FavourStep? step, Amount by, Func<Bond, Lane> of, Func<Bond, Lane, Bond> with, Func<FavourStep, Reward> begin)
    {
        if (of(Bond) is { Now: { } high } lane && (step is null || FavourFor(high) > step.From)) Set(lane with { Now = null, Saved = [.. lane.Saved, high] });
        if (step is null) return;
        Reward now = of(Bond).Now ?? Next();
        now = now with { Has = now.Has + by };
        while (now.Has >= now.Needs)
        {
            Amount left = now.Has - now.Needs;
            Arrive(now);
            now = Next();
            now = now with { Has = now.Has + left };
        }
        Set(of(Bond) with { Now = now });

        void Set(Lane lane) => change.SetBond(faction.Key, bond => with(bond, lane));

        Reward Next()
        {
            Lane lane = of(Bond);
            if (lane.Saved.Where(one => FavourFor(one) <= step.From).MaxBy(FavourFor) is { } saved)
            {
                Set(lane with { Saved = lane.Saved.Where(one => !ReferenceEquals(one, saved)).ToSeq() });
                return saved;
            }
            Reward fresh = begin(step);
            Set(lane with { HasBegun = true });
            return lane.HasBegun ? fresh : fresh with { Has = fresh.Needs * _numbers.HeadStart };
        }
    }

    private Bond Bond => change.Now.BondWith(faction.Key);

    private Amount FavourFor(Reward reward) => change.Now.Def(reward.Step).From!.Value;

    private Reward NewGift(FavourStep step) => new(step.Key, RewardKind.Gift, step.GiftWork * _numbers.GiftWeeks * change.Now.The<FindNumbers>().Varies.Throw(_dice), Amount.Zero);

    /// <summary>Settled now. A blueprint while one is missing: of its people at any step, of its building at the highest.</summary>
    private Reward NewPeople(FavourStep step)
    {
        Amount weeks = Amount.Of(_numbers.PeopleWeeks);
        if (!Bond.IsSent(Teaches.People) && _dice.Chance(_numbers.Blueprint)) return new(step.Key, RewardKind.PeopleBlueprint, weeks, Amount.Zero);
        if (step == change.Now.Steps()[^1] && !Bond.IsSent(Teaches.Building) && _dice.Chance(_numbers.Blueprint)) return new(step.Key, RewardKind.BuildingBlueprint, weeks, Amount.Zero);
        Star star = change.Now.StarOf(_dice, step.From!.Value * change.Now.The<FactionNumbers>().WorkForFavour * _numbers.PeopleBonus), least = change.Now.The<FindNumbers>().LeastStar;
        return new(step.Key, RewardKind.Somebody, weeks, Amount.Zero) { Star = star < least ? least : star };
    }

    /// <summary>The first of its kind waits for an event. Any other is here.</summary>
    private void Arrive(Reward reward)
    {
        bool isCaptive = reward.Kind == RewardKind.Somebody && ThrowsCaptive();
        FirstTime? first = reward.Kind switch
        {
            RewardKind.Gift => new(FirstKind.Gift, reward.Step),
            RewardKind.PeopleBlueprint => new(FirstKind.PeopleBlueprint),
            RewardKind.BuildingBlueprint => new(FirstKind.BuildingBlueprint),
            _ => isCaptive ? null : new(FirstKind.Recruit, reward.Step),
        };
        if (first is not null && change.TellFirst(faction.Key, first, reward)) return;
        if (reward.Kind == RewardKind.Gift) change.GiveGift(faction.Key, reward, _dice, withEvent: false);
        else if (reward.Kind == RewardKind.Somebody) change.GiveSomebody(faction.Key, reward, isCaptive, gender: null, withEvent: false);
        else change.GiveBlueprint(faction.Key, reward.Kind == RewardKind.PeopleBlueprint ? Teaches.People : Teaches.Building, withEvent: false);
    }

    /// <summary>Settled when they come. Never, where there is no cell for anybody.</summary>
    private bool ThrowsCaptive()
    {
        if (change.Now.AllPens() == 0) return false;
        int leaning = change.Now.The<FactionNumbers>().Leaning, recruits = Rather(Units.Standing.Merc, _numbers.Recruits), captives = Rather(Units.Standing.Captive, _numbers.Captives);
        return _dice.Below(recruits + captives) >= recruits;

        int Rather(Units.Standing who, int usual) => faction.Loot.Any(row => change.Now.Def(row).Holds is HoldsUnit { As: var found } && found == who) ? leaning : usual;
    }
}
