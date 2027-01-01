using System.Text.Json;
using Misfits.Core;
using Misfits.Items;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Fight.Tests;

/// <summary>600 fights, thrown at random and fought by v5's own code (tools/content/v5/fights.mts). Ours go the same way, to the tenth of a second.</summary>
public sealed class V5FightsTests
{
    private sealed record V5Fight(string Kind, string Difficulty, int Level, string[] Mods, V5Fighter[] Squad, V5Foe[] Foes, string Ended, int At, V5CameOut[] CameOut);
    private sealed record V5Fighter(string Class, long Hp, long MaxHp, long Hit, long Damage, int Cooldown, string Move, string[] Mods, string Element, bool IsImprovised, bool IsCritical, string? Item, bool IsItemSpent);
    private sealed record V5Foe(string Class, bool IsBoss, string Move, string[] Mods, long Hp, long Hit, int Cooldown, int First, long Takes, long Poison);
    private sealed record V5CameOut(long Hp, long Dealt, long Taken, long Healed);

    private static readonly TestGame Game = Company.New();
    private static readonly V5Fight[] All = JsonSerializer.Deserialize<V5Fight[]>(File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "v5-fights.json")), new JsonSerializerOptions(JsonSerializerDefaults.Web))!;

    /// <summary>Here v5 leaves somebody two hundredths of a hit point, which our rounding takes away: they fall 0.6 s sooner.</summary>
    private const int ByAHair = 227;

    /// <summary>Whoever the smelling salts raise still has to bear the rest of what poisons them (E-0786, q6). In v5 that was lost, and they stood a little longer.</summary>
    private static readonly int[] RaisedIntoPoison = [267, 277, 351, 447];

    [Fact]
    public void FightsGoAsInV5()
    {
        List<string> other = [];
        foreach ((int number, V5Fight v5) in All.Index().Where(one => one.Index != ByAHair && !RaisedIntoPoison.Contains(one.Index)))
        {
            BattleRecord ours = Game.Now.TryFight(BoutOf(v5), LuckOf(v5));
            Assert.Equal(ours, Game.Now.Fight(BoutOf(v5), LuckOf(v5)) with { Blows = [] });
            if (How(ours.Outcome) != v5.Ended || ours.Length != new Time(v5.At) || !v5.CameOut.Zip(ours.Squad).All(one => IsNear(one.First, one.Second)))
                other.Add($"{number} [{string.Join(' ', v5.Mods)}]: {How(ours.Outcome)} at {ours.Length}, v5 {v5.Ended} at {new Time(v5.At)}\n  ours {string.Join("; ", ours.Squad.Select(one => $"{one.Hp} {one.Dealt} {one.Taken} {one.Healed}"))}\n  v5   {string.Join("; ", v5.CameOut.Select(one => $"{one.Hp / 100.0} {one.Dealt / 100.0} {one.Taken / 100.0} {one.Healed / 100.0}"))}");
        }
        Assert.True(other.Count == 0, $"{other.Count}:\n{string.Join('\n', other.Take(25))}");
    }

    [Fact]
    public void NothingIsJumpedOver()
    {
        foreach (V5Fight v5 in All)
        {
            BattleRecord jumped = Game.Now.Fight(BoutOf(v5), LuckOf(v5)), looked = new Battle(Game.Now, BoutOf(v5), LuckOf(v5), isTold: true, isEveryBeat: true).Fight();
            // Who looks each tenth of a second sees a foe regenerate in smaller bits.
            Assert.Equal(WithoutRegenerating(jumped), WithoutRegenerating(looked));
        }

        static BattleRecord WithoutRegenerating(BattleRecord record) => record with { Blows = record.Blows.Where(blow => blow is not Healed { How: HealedBy.Regenerating }).ToSeq() };
    }

    private static string How(Outcome outcome) => outcome switch { Outcome.Won => "win", Outcome.WipedOut => "wipe", _ => "stall" };

    /// <summary>v5 rounds nothing on the way, ours every blow.</summary>
    private static bool IsNear(V5CameOut v5, CameOut ours) => Near(v5.Hp, ours.Hp) && Near(v5.Dealt, ours.Dealt) && Near(v5.Taken, ours.Taken) && Near(v5.Healed, ours.Healed);
    private static bool Near(long v5, Amount ours) => Math.Abs(v5 - ours.Hundredths) <= 100 + v5 / 5000;

    private static Luck LuckOf(V5Fight v5) => new GivenLuck([.. v5.Foes.Select(foe => new Time(foe.First))]);

    private static Bout BoutOf(V5Fight v5) => new(v5.Squad.Select(Ours).ToSeq(), v5.Foes.Select(OfFoes).ToSeq(), new(v5.Kind), new(v5.Difficulty), v5.Level) { Mods = v5.Mods.Select(mod => new Key<FoeMod>(mod)).ToSeq() };

    private static Fighter Ours(V5Fighter one, int number) =>
        new(new Id<Unit>(number + 1), new(one.Class), new(one.Hp), new(one.MaxHp), new(one.Hit), new(one.Damage), new(one.Cooldown), one.IsCritical ? Share.All : Share.None, new(one.Move), Mods(one.Mods), new(one.Element))
        {
            Effect = one.IsImprovised ? new(66_667) : Share.All,
            Item = one.Item is { } item ? new Key<BattleItem>(item) : null,
            IsItemSpent = one.IsItemSpent,
        };

    private static Foe OfFoes(V5Foe one) => new(new(one.Class), one.IsBoss ? Rank.Boss : Rank.Normal, new(one.Move), Mods(one.Mods), [], new(one.Hp), new(one.Hit), new(one.Cooldown)) { Takes = new(one.Takes), Poison = new(one.Poison) };

    private static Seq<Key<Mod>> Mods(string[] mods) => mods.Select(mod => new Key<Mod>(mod)).ToSeq();
}
