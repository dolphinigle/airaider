namespace Misfits.Game.Pictures;

/// <summary>A picture somebody holds, and how large they draw it.</summary>
/// <param name="Kept">Must be there at once, on the screen or not; never made smaller.</param>
public readonly record struct Wish(string Key, int Width, int Height, float Drawn, bool Kept);

/// <summary>Decides how large each held picture may be open, so that all together stay under the one limit.</summary>
public static class Budget
{
    /// <summary>One shrink for each wish, in the same order. When they don't fit, those smallest on the screen give way first.</summary>
    public static int[] Shrinks(IReadOnlyList<Wish> wishes, long most)
    {
        var shrinks = wishes.Select(w => Copy.ShrinkFor(w.Drawn)).ToArray();
        var users = new Dictionary<Copy, int>();
        var bytes = 0L;
        for (var i = 0; i < shrinks.Length; i++)
            bytes += Hold(i);

        var smallestFirst = new PriorityQueue<int, double>();
        for (var i = 0; bytes > most && i < shrinks.Length; i++)
            if (!wishes[i].Kept)
                smallestFirst.Enqueue(i, OnScreen(i));
        while (bytes > most && smallestFirst.TryDequeue(out var i, out var size))
        {
            if (shrinks[i] == Copy.Smallest)
                continue;
            bytes -= LetGo(i);
            shrinks[i] *= 2;
            bytes += Hold(i);
            // After giving way once it waits behind everything drawn less than twice as large as it.
            smallestFirst.Enqueue(i, size * 4);
        }
        return shrinks;

        double OnScreen(int i) => (double)wishes[i].Width * wishes[i].Height * wishes[i].Drawn * wishes[i].Drawn;

        long Bytes(int i) => Copy.Bytes(wishes[i].Width, wishes[i].Height, shrinks[i]);

        long Hold(int i)
        {
            var copy = new Copy(wishes[i].Key, shrinks[i]);
            users[copy] = users.GetValueOrDefault(copy) + 1;
            return users[copy] == 1 ? Bytes(i) : 0;
        }

        long LetGo(int i) => --users[new Copy(wishes[i].Key, shrinks[i])] == 0 ? Bytes(i) : 0;
    }
}
