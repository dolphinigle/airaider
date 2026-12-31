using System.Collections.Immutable;
namespace Misfits.High;

internal static class Names
{
    internal static bool Decimal(int a) => a * 0.5 > 1; // refused: whole numbers only
    internal static void Hidden() { var half = Low.Shared.One / 2f; _ = half; } // refused: whole numbers only
    internal static bool Root(int a) => Math.Sqrt(a) > 1; // refused: whole numbers only
    internal static decimal? Money => null; // refused: whole numbers only
    internal static object Clock() => DateTime.UtcNow; // refused: no clock
    internal static object Watch() => System.Diagnostics.Stopwatch.GetTimestamp(); // refused: no clock
    internal static int NetDice() => new Random(1).Next(6); // refused: our own Dice
    internal static object Shared() => Random.Shared; // refused: our own Dice
    internal static object NewName() => Guid.NewGuid(); // refused: our own numbers
    internal static object File(string path) => System.IO.File.ReadAllText(path); // refused: files are the session's
    internal static object Order(int[] rows) => rows.ToDictionary(r => r); // refused: its order can differ
    internal static object Sorted(int[] rows) => rows.ToImmutableSortedDictionary(r => r, r => r);
    internal static void Beside() => Task.Run(Hidden); // refused: one thread each
    internal static int Mix(int a) => HashCode.Combine(a); // refused: another number
    internal static int Fine(int a) => a + Low.Shared.One;
    internal static int Foreign() => Low.Shared.Mine; // refused: CS0117
}
