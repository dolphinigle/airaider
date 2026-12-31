using System.Text.Json;
using Misfits.Core;
using Misfits.Units;
using Xunit;

namespace Misfits.Fight.Tests;

/// <summary>The foes of 600 fights, thrown at random and made by v5's own code (tools/content/v5/foes.mts). Ours are as strong.</summary>
public sealed class V5FoesTests
{
    private sealed record V5Line(string Difficulty, int Level, int Squad, int Number, int Fights, long Worth, long Easier, V5Foe[] Foes);
    private sealed record V5Foe(string Class, string Rank, string Move, string[] Mods, V5Starred[] Starred, long Chance, long Hp, long Hit, int Cooldown, long Takes, long Poison);
    private sealed record V5Starred(string Mod, int HalfStars);

    private static readonly V5Line[] All = JsonSerializer.Deserialize<V5Line[]>(File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "v5-foes.json")), new JsonSerializerOptions(JsonSerializerDefaults.Web))!;

    [Fact]
    public void FoesAreAsStrongAsInV5()
    {
        Reading now = Fights.Game.Now;
        List<string> other = [];
        // Counting in hundredths, v5 leaves a foe a hundredth of a hit point where we leave it a whole one.
        foreach ((int number, V5Line v5) in All.Index().Where(one => one.Item.Foes.All(foe => foe.Hp >= 100)))
        {
            FightPlan plan = new(new("bandits"), new(v5.Difficulty), v5.Level, v5.Squad, v5.Number, v5.Fights, HasElite: v5.Foes.Any(foe => foe.Rank == "elite"), new(v5.Worth));
            Seq<Foe> ours = new Strength(now, plan, v5.Foes.Select(foe => Dealt(now, foe)).ToSeq()).Of(new(v5.Easier));
            if (!v5.Foes.Zip(ours).All(pair => IsNear(pair.First, pair.Second)))
                other.Add($"{number} {v5.Difficulty} level {v5.Level}, {v5.Squad} against {v5.Foes.Length}, {v5.Number} of {v5.Fights}:\n  ours {string.Join("; ", ours.Select(foe => $"{foe.Hp} {foe.Hit} {foe.Cooldown} {foe.Takes} {foe.Poison}"))}\n  v5   {string.Join("; ", v5.Foes.Select(foe => $"{foe.Hp / 100.0} {foe.Hit / 100.0} {foe.Cooldown} {foe.Takes} {foe.Poison}"))}");
        }
        Assert.True(other.Count == 0, $"{other.Count}:\n{string.Join('\n', other.Take(25))}");
    }

    private static DealtFoe Dealt(Reading now, V5Foe foe) => new(now.Def<FoeClass>(new(foe.Class)), Enum.Parse<Rank>(foe.Rank, ignoreCase: true), now.Def<Move>(new(foe.Move)), foe.Mods.Select(mod => now.Def<Mod>(new(mod))).ToSeq(),
        foe.Starred.Select(one => new StarredMod(new(one.Mod), new(one.HalfStars))).ToSeq(), new(foe.Chance));

    /// <summary>v5 averages the first acts over 600 points between nothing and the longest wait, ours over every thousandth of a second.</summary>
    private static bool IsNear(V5Foe v5, Foe ours) => Near(v5.Hp, ours.Hp.Hundredths) && Near(Math.Max(v5.Hit, 100), ours.Hit.Hundredths) && Math.Abs(v5.Cooldown - ours.Cooldown.Milliseconds) <= 1 && Near(v5.Takes, ours.Takes.Parts) && Near(v5.Poison, ours.Poison.Parts);

    private static bool Near(long v5, long ours) => Math.Abs(v5 - ours) <= 3 + v5 / 1000;
}
