namespace Misfits.Game.Playback.Titles;

/// <summary>What is there this time in place of what a title deals: "treasures/skull-island-1", "party/wolfkin-man/magic-blood".</summary>
/// <param name="Those">If there are fewer than places, the others stay empty, or are taken by:</param>
/// <param name="Others">Whoever else can stand there, by lot. None: nobody.</param>
internal sealed record Filled(IReadOnlyList<string> Those, IReadOnlyList<string>? Others = null)
{
    /// <summary>
    /// One for each place, from left to right, nobody twice. Those who have to be there stand spread out between the others, not all at one end
    /// (D-1103 point 4720: always as many as there are places, however few went).
    /// </summary>
    public string[] For(int places, Random dice)
    {
        string[] those = [.. Those.Distinct()];
        if (Others is null || those.Length >= places) return those;
        string[] others = [.. Others.Except(those)];
        dice.Shuffle(others);
        string?[] all = new string?[Math.Min(places, those.Length + others.Length)];
        foreach ((int number, string one) in those.Index()) all[dice.Next(number * all.Length / those.Length, (number + 1) * all.Length / those.Length)] = one;
        int next = 0;
        return [.. all.Select(one => one ?? others[next++])];
    }
}
