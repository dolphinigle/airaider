using Misfits.Captives;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Needs;
using Misfits.Quests;
using Misfits.Relations;
using Misfits.Training;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Events;

/// <summary>What an event does to people: how they feel, what they learn, who they are to each other.</summary>
internal static class ToPeople
{
    /// <summary>Everybody it is about. Nobody who is on the run.</summary>
    public static Seq<Id<Unit>> Touched(Doing doing, Affects of)
    {
        Reading now = doing.Now;
        IEnumerable<Id<Unit>?> all = of switch
        {
            Affects.A => [doing.A],
            Affects.B => [doing.B],
            Affects.AAndB => [doing.A, doing.B],
            Affects.Mercs => now.Mercs().Select(unit => (Id<Unit>?)unit),
            Affects.Thralls => now.Thralls().Select(unit => (Id<Unit>?)unit),
            // Those who were out last week, as far as they are still here.
            Affects.Squad => now.WalkNow()?.Squad.Select(walker => (Id<Unit>?)walker.Unit) ?? [],
            Affects.Guards => now.Able<GivesControl>().SelectMany(place => now.Workers(place.Building.Kind)).Select(unit => (Id<Unit>?)unit),
            Affects.Everybody => now.Mercs().Concat(now.Thralls()).Select(unit => (Id<Unit>?)unit),
            _ => throw new ArgumentOutOfRangeException(nameof(of)),
        };
        return all.OfType<Id<Unit>>().Where(unit => now.IsHere(unit) && now.WhyOnTheRun(unit) is null).Distinct().ToSeq();
    }

    public static Deed Move(Doing doing, MovesMorale morale)
    {
        MoodsOfEvents moods = doing.Now.The<EventNumbers>().Moods;
        Key<MoodKind> mood = morale.Way == Way.Up ? moods.Glad : moods.Sad;
        // Only mercs have Morale.
        Feel(doing, Touched(doing, morale.Of == Affects.Everybody ? Affects.Mercs : morale.Of), mood);
        return new(morale, Says(doing, morale.Of, mood), doing.Now.Def(mood).Weeks);
    }

    public static Deed Move(Doing doing, MovesTerror terror)
    {
        MoodsOfEvents moods = doing.Now.The<EventNumbers>().Moods;
        Key<MoodKind> mood = terror.Way == Way.Up ? moods.Cowed : moods.Bold;
        Feel(doing, Touched(doing, terror.Of), mood);
        return new(terror, Says(doing, terror.Of, mood), doing.Now.Def(mood).Weeks);
    }

    public static Deed Tie(Doing doing, TiesThem ties)
    {
        (Id<Unit> a, Id<Unit> b) = (doing.A!.Value, doing.B!.Value);
        doing.Change.BecomeTied(a, b, ties.As);
        (string, Said)[] two = [("a", new Somebody(a)), ("b", new Somebody(b))];
        return new(ties, ties.As switch
        {
            Bond.Friends => Line.Of("events/become-friends", two),
            Bond.Rivals => Line.Of("events/become-rivals", two),
            _ => Line.Of("events/become-lovers", two),
        });
    }

    /// <summary>What it is worth is shared among all who learn, each in the skill that is asked or in their main one.</summary>
    public static IEnumerable<Deed> Teach(Doing doing, TeachesThem teaches)
    {
        Seq<Id<Unit>> who = Touched(doing, teaches.Of ?? Affects.Everybody)
            .Where(unit => (teaches.People is not { } people || doing.Now.Unit(unit).People == people) && (teaches.Skill is not { } skill || doing.Now.SkillsOf(unit).ContainsKey(skill))).ToSeq();
        if (who.Count == 0) return [];
        Amount each = (doing.Worth<TeachesThem>(_ => true) * Unrounded.Of(doing.Now.The<TrainingNumbers>().XpForWork)).Times(1, who.Count).ToWhole();
        return [.. who.Select(Learns).OfType<Deed>()];

        // Whoever can learn nothing just now, as on vacation, has their part all the same: it is lost, and nobody is said to have learned.
        Deed? Learns(Id<Unit> unit)
        {
            Key<Skill> skill = teaches.Skill ?? doing.Now.Unit(unit).MainSkill;
            return doing.Change.GiveXp(unit, skill, each, Teacher.Event) is var counted && counted == Amount.Zero ? null
                : new(teaches, Line.Of("events/learns", ("who", new Somebody(unit)), ("amount", counted), ("skill", doing.Now.NameOf(skill))));
        }
    }

    public static Deed Move(Doing doing, MovesTraining training)
    {
        Seq<Id<Unit>> who = doing.Now.TrainingRow().Select(one => one.Captive).ToSeq();
        Amount work = doing.Worth<MovesTraining>(_ => true).ToAmount();
        if (who.Count > 0)
        {
            Amount each = Unrounded.Of(work).Times(1, who.Count).ToAmount();
            foreach (Id<Unit> captive in who) doing.Change.MoveObedience(captive, training.Sooner ? each : -each);
        }
        return new(training, training.Sooner ? Line.Of("events/training-sooner", ("work", work)) : Line.Of("events/training-later", ("work", work)));
    }

    public static IEnumerable<Deed> Move(Doing doing, MovesRecoveryOf recovery)
    {
        int weeks = doing.Size.Recovery ?? throw new InvalidOperationException($"{doing.Row.Key} does what no event of its stars does.");
        return [.. Touched(doing, recovery.Of).Select(Recovers)];

        Deed Recovers(Id<Unit> unit)
        {
            doing.Change.MoveRecovery(unit, recovery.Sooner ? -weeks : weeks);
            (string, Said)[] with = [("who", new Somebody(unit)), ("weeks", Amount.Of(weeks))];
            return new(recovery, recovery.Sooner ? Line.Of("events/recovers-sooner", with) : Line.Of("events/recovers-later", with));
        }
    }

    /// <summary>Whoever has as many wounds as anybody can have isn't asked to play in it (Casts).</summary>
    public static IEnumerable<Deed> Hurt(Doing doing, HurtsThem hurts)
    {
        Star star = doing.Now.WoundOf(doing.Row.Star) ?? throw new InvalidOperationException($"{doing.Row.Key} is told before any wound fits it.");
        return [.. Touched(doing, hurts.Of).Select(unit => doing.Change.Wound(doing.Dice, unit, star, isAtHome: true)).OfType<Injury>()
            .Select(wound => new Deed(hurts, Line.Of("events/is-hurt", ("who", new Somebody(wound.Unit)), ("wound", Wounds.NameOf(wound)))))];
    }

    public static Deed Heal(Doing doing, HealsSomebody heals)
    {
        Injury wound = doing.Dice.Pick(WoundsHere(doing.Now));
        doing.Change.Heal(wound.Id, by: null);
        return new(heals, Line.Of("events/is-healed", ("who", new Somebody(wound.Unit)), ("wound", Wounds.NameOf(wound))));
    }

    /// <summary>Of all mercs and thralls who aren't on the run.</summary>
    public static Seq<Injury> WoundsHere(Reading reading) => reading.Company().Where(unit => reading.WhyOnTheRun(unit) is null).SelectMany(reading.WoundsOf).ToSeq();

    private static void Feel(Doing doing, Seq<Id<Unit>> who, Key<MoodKind> mood)
    {
        foreach (Id<Unit> unit in who) doing.Change.GiveMood(unit, mood);
    }

    private static Line Says(Doing doing, Affects of, Key<MoodKind> mood)
    {
        Line whom = of switch
        {
            Affects.A => One(doing.A),
            Affects.B => One(doing.B),
            Affects.AAndB => Line.Of("events/both", ("a", new Somebody(doing.A!.Value)), ("b", new Somebody(doing.B!.Value))),
            Affects.Thralls => Line.Of("events/all-thralls"),
            Affects.Squad => Line.Of("events/the-squad"),
            Affects.Guards => Line.Of("events/the-guards"),
            _ => Line.Of("events/all-mercs"),
        };
        // How many points it is hangs on how far each of them is: that stands on their page.
        return Line.Of("events/feels", ("whom", whom), ("mood", doing.Now.NameOf(mood)));

        static Line One(Id<Unit>? unit) => Line.Of("events/one", ("who", new Somebody(unit!.Value)));
    }
}
