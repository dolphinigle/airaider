using Misfits.Core;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Needs;

/// <summary>Morale and Terror: what somebody has, why, and the level it carries.</summary>
public static class SpiritsOf
{
    /// <summary>Of everything their last week gave them. The reasons add up to it.</summary>
    public static (Amount Points, Seq<Entry> Why) SpiritsNow(this Reading reading, Id<Unit> unit) => reading.Row(NeedState.Spirits.Table, unit) is { } spirits
        ? (spirits.Points, [.. reading.NeedsMet(unit).SelectMany(need => need.Points), .. spirits.Why]) : (Amount.Zero, []);

    /// <summary>What somebody of this level needs, to work at it.</summary>
    public static Amount NeededFor(this Reading reading, Standing whose, int level) => reading.The<NeedNumbers>().Of(whose).ForLevel is var levels ? levels[Math.Min(level, levels.Count) - 1] : default;

    /// <summary>The highest level it is enough for. What is enough for the last there is a number for is enough for all.</summary>
    public static int LevelCarriedBy(this Reading reading, Standing whose, Amount points) => reading.The<NeedNumbers>().Of(whose).ForLevel is var levels && points >= levels[^1] ? int.MaxValue
        : Math.Max(1, levels.TakeWhile(needed => needed <= points).Count());

    /// <summary>What is missing for one level more than is carried now.</summary>
    public static Amount MissingForNextLevel(this Reading reading, Id<Unit> unit) => reading.CarriedLevel(unit) is var level && level == int.MaxValue ? Amount.Zero
        : reading.NeededFor(reading.Unit(unit).Standing, level + 1) - reading.SpiritsNow(unit).Points;

    /// <summary>Everybody will be carried by so much after this week. Whoever teaches and learns counts on it already.</summary>
    public static void ForeseeSpirits(this Change change, Seq<(Id<Unit> Unit, int Level)> levels)
    {
        foreach ((Id<Unit> unit, int level) in levels)
            // Who is still a captive now may be one of them by then.
            if (change.Now.Unit(unit).Standing is Standing.Merc or Standing.Thrall) change.SetCarried(unit, change.Now.CarriedLevel(unit), level);
    }

    internal static void Set(Change change)
    {
        // First all of it, then all of it written down: nobody's own number may hang on somebody else's new one.
        (Id<Unit> Unit, Spirits Spirits)[] all = [.. change.Now.Mercs().Concat(change.Now.Thralls()).Select(unit => (unit, Reckon(change.Now, unit)))];
        foreach ((Id<Unit> unit, Spirits spirits) in all)
        {
            Amount before = change.Now.SpiritsNow(unit).Points;
            int level = change.Now.LevelCarriedBy(change.Now.Unit(unit).Standing, spirits.Points);
            change.Put(NeedState.Spirits, unit, spirits);
            change.SetCarried(unit, level, level);
            change.Tell(new SpiritsSet(unit, before, spirits.Points, level));
        }
        MoodsOf.EndFaded(change);
    }

    /// <summary>Somebody new has none, and works like a beginner until their first week is over.</summary>
    internal static void Begin(Change change, Id<Unit> unit)
    {
        change.Put(NeedState.Spirits, unit, new(Amount.Zero, []));
        change.SetCarried(unit, 1, 1);
    }

    /// <summary>Whoever comes back is as good as they were, only not in the mood yet.</summary>
    internal static void BeginAgain(Change change, Id<Unit> unit)
    {
        Key<MoodKind> mood = change.Now.The<NeedNumbers>().OnReturn;
        change.GiveMood(unit, mood);
        int level = change.Now.LevelOf(unit);
        Entry needed = new(change.Now.NeededFor(Standing.Merc, level), Line.Of("needs/as-before"));
        Entry[] why = [needed, .. change.Now.MoodsNow(unit).Select(one => new Entry(one.Points, change.Now.NameOf(one.Kind)))];
        change.Put(NeedState.Spirits, unit, new(why.Aggregate(Amount.Zero, (sum, one) => sum + one.Amount), why.ToSeq()));
        change.SetCarried(unit, level, level);
    }

    /// <summary>What Needs itself gives to its numbers: moods, what traits make of somebody, and the staff that serves thralls as well.</summary>
    internal static IEnumerable<Bonus> Gives(Reading reading, Stat stat, OneUnit whom)
    {
        if (stat == NeedsModule.TraitMood) return reading.Unit(whom.Unit).IsAvatar ? [new Bonus(Line.Of("needs/avatar"), whom) { Plus = reading.The<NeedNumbers>().AvatarMood.Hundredths }] : [];
        if (stat == NeedsModule.Morale) return TraitsOf(reading, whom).Concat(MoodsFor(reading, whom));
        if (stat == NeedsModule.Terror) return MoodsFor(reading, whom);
        if (stat == NeedsModule.Dread)
            return reading.NeedsOf(Standing.Merc).Select(need => new Bonus(Eating.StaffOf(reading, need.Key), whom) { Plus = reading.StaffPoints(need.Key, hasWorked: true).Hundredths }).Where(bonus => bonus.Plus != 0);
        return [];
    }

    private static Spirits Reckon(Reading reading, Id<Unit> unit)
    {
        Amount met = reading.NeedsMet(unit).SelectMany(need => need.Points).Aggregate(Amount.Zero, (sum, one) => sum + one.Amount);
        if (reading.Unit(unit).Standing == Standing.Merc)
        {
            Sum<Amount> morale = reading.Raise(NeedsModule.Morale, unit, met);
            return new(morale.Total, Reasons(met, morale).ToSeq());
        }
        Sum<Amount> dread = reading.Raise(NeedsModule.Dread, unit, met);
        Amount kept = dread.Total * reading.ControlShare(hasWorked: true);
        Sum<Amount> terror = reading.Raise(NeedsModule.Terror, unit, kept);
        Entry[] unkept = kept == dread.Total ? [] : [new(kept - dread.Total, Line.Of("needs/too-little-control"))];
        return new(terror.Total, [.. Reasons(met, dread), .. unkept, .. Reasons(kept, terror)]);
    }

    /// <summary>Each point of a trait is a part of what the next level needs, so it slows somebody down and never stops them.</summary>
    private static IEnumerable<Bonus> TraitsOf(Reading reading, OneUnit whom)
    {
        Share each = reading.NeededFor(Standing.Merc, reading.LevelOf(whom.Unit) + 1).AsShare() * reading.The<NeedNumbers>().TraitShare;
        return reading.Raise(NeedsModule.TraitMood, whom.Unit, Amount.Zero).Why.Select(trait => new Bonus(trait.Why, whom) { Plus = (new Amount(trait.Plus) * each).Hundredths });
    }

    private static IEnumerable<Bonus> MoodsFor(Reading reading, OneUnit whom) => reading.MoodsNow(whom.Unit).Select(mood => new Bonus(reading.NameOf(mood.Kind), whom) { Plus = mood.Points.Hundredths });

    /// <summary>Every bonus as the points it came to. Whatever rounding leaves over goes to the last of them.</summary>
    private static List<Entry> Reasons(Amount basis, Sum<Amount> sum)
    {
        List<Entry> reasons = [.. sum.Why.Where(bonus => bonus.Plus != 0).Select(bonus => new Entry(new(bonus.Plus), bonus.Why))];
        Amount before = reasons.Aggregate(basis, (all, one) => all + one.Amount), now = before;
        foreach (Bonus bonus in sum.Why.Where(bonus => bonus.Share != Share.None && before > Amount.Zero)) Add(before * bonus.Share, bonus.Why);
        foreach (Bonus bonus in sum.Why.Where(bonus => bonus.Times != Share.All)) Add(now * bonus.Times - now, bonus.Why);
        if (now != sum.Total && reasons.Count > 0) reasons[^1] = reasons[^1] with { Amount = reasons[^1].Amount + sum.Total - now };
        return reasons;

        void Add(Amount by, Line why)
        {
            now += by;
            reasons.Add(new(by, why));
        }
    }
}
