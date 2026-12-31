using Misfits.Core;
using Misfits.Units;

namespace Misfits.Fight;

/// <summary>Who comes to a fight, by chance: how many, who leads them, what each can do.</summary>
public static class Dealing
{
    /// <summary>For whoever writes names: the same number finds the same name among however many there are.</summary>
    private const int ManyNames = 1_000_000;

    private static readonly Derived<(Key<EnemyKind> Kind, Key<FoeClass> Class, Rank Rank), Seq<Enemy>> Drawn = new("enemies as drawn",
        (reading, of) => reading.Defs<Enemy>().Where(one => one.Kind == of.Kind && one.Class == of.Class && one.Rank == of.Rank).ToSeq());

    /// <summary>The foes of one fight, front to back. They stay as they are until it is fought.</summary>
    public static Seq<Foe> DealFoes(this Reading reading, Dice dice, FightPlan plan)
    {
        Difficulty difficulty = reading.Def(plan.Difficulty);
        Seq<DealtFoe> dealt = Deal(reading, dice, plan);
        Seq<Foe> foes = new Strength(reading, plan, dealt).Of(difficulty.Easier is { } easier ? easier.Throw(dice) : Share.All);
        List<Key<Enemy>> drawn = [];
        foreach (Foe foe in foes) drawn.Add(PickDrawn(reading, dice, plan.Kind, foe, drawn));
        return foes.Select((foe, place) => foe with { Drawn = drawn[place], Naming = dice.Below(ManyNames) }).ToSeq();
    }

    internal static Seq<DealtFoe> Deal(Reading reading, Dice dice, FightPlan plan)
    {
        EnemyKind kind = reading.Def(plan.Kind);
        Difficulty difficulty = reading.Def(plan.Difficulty);
        FoeClass[] classes = [.. kind.Classes.Keys.Select(reading.Def)];
        DealtFoe?[] line = new DealtFoe?[dice.Pick(reading.The<FoeNumbers>().HowMany)];
        Rank leader = plan.IsLast ? difficulty.LastLeader : plan.HasElite ? Rank.Elite : Rank.Normal;
        if (leader != Rank.Normal)
        {
            // A leader stands where its class is at its best, so only those come whose best place there is.
            FoeClass one = dice.Pick([.. classes.Where(one => BestPlace(one) < line.Length)], one => (int)kind.Classes[one.Key].Parts);
            line[BestPlace(one)] = DealOne(reading, dice, one, leader, difficulty);
        }
        for (int place = 0; place < line.Length; place++)
            line[place] ??= DealOne(reading, dice, dice.Pick(classes, one => (int)(one.Places[place] * kind.Classes[one.Key].Parts)), Rank.Normal, difficulty);
        return line.Select(foe => foe!).ToSeq();
    }

    private static int BestPlace(FoeClass one) => one.Places.TakeWhile(wanted => wanted < one.Places.Max()).Count();

    private static DealtFoe DealOne(Reading reading, Dice dice, FoeClass one, Rank rank, Difficulty difficulty)
    {
        FoeNumbers numbers = reading.The<FoeNumbers>();
        Move move = reading.Def(dice.Pick(one.Moves));
        int howMany = dice.Pick(reading.The<UnitNumbers>().Mods[numbers.ModsAt[(int)rank]]);
        Seq<Mod> mods = dice.Shuffle(reading.Defs<Mod>().Where(mod => mod.ForFoes && mod.Fits(move))).Take(howMany).ToSeq();
        IEnumerable<Key<FoeMod>> any = dice.Shuffle(reading.Defs<FoeMod>().Where(mod => mod.Group == FoeModGroup.Starred).Select(mod => mod.Key));
        Key<FoeMod>[] starred = rank switch
        {
            Rank.Elite => [difficulty.EliteAlways ?? any.First()],
            Rank.Boss => [numbers.BossAlways, .. any.Where(mod => mod != numbers.BossAlways).Take(difficulty.BossMods - 1)],
            _ => [],
        };
        return new(one, rank, move, mods, starred.Select(mod => new StarredMod(mod, dice.Pick(difficulty.Stars))).ToSeq(), numbers.Chance.Throw(dice));
    }

    /// <summary>One of those drawn, of the sexes the player wants to see, and none twice in a fight as long as there are enough.</summary>
    private static Key<Enemy> PickDrawn(Reading reading, Dice dice, Key<EnemyKind> kind, Foe foe, List<Key<Enemy>> taken)
    {
        Seq<Enemy> all = reading.Get(Drawn, (kind, foe.Class, foe.Rank));
        Seq<Gender> shown = reading.ShownPeople();
        Seq<Enemy> wanted = all.Where(one => one.Sex is not { } sex || shown.Contains(sex)).ToSeq();
        if (wanted.Count == 0) wanted = all;
        Seq<Enemy> others = wanted.Where(one => !taken.Contains(one.Key)).ToSeq();
        return dice.Pick(others.Count > 0 ? others : wanted).Key;
    }
}
