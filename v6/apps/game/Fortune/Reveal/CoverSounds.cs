using Misfits.Finds;
using Misfits.Game.Pictures;
using Misfits.Game.Sound;
using Misfits.Views;

namespace Misfits.Game.Fortune.Reveal;

/// <summary>
/// What is heard as covers shake and fly off (sound.md, "Opening an unknown"). The shake only tells what a cover is made of, which is in plain sight: nothing is given away early.
/// </summary>
/// <param name="heard">None: it is silent.</param>
internal sealed class CoverSounds(Tables tables, Heard? heard)
{
    /// <summary>What a cage is made of, and the bonds of somebody tied, by stars.</summary>
    internal sealed record Stuffs(string Caged, string[] Tied);

    private const int MostStuffs = 3;
    private const float AmongOthers = .6f;
    private readonly List<Loop> _shaking = [];

    public void Shakes(IReadOnlyList<FindView> finds)
    {
        foreach ((string stuff, float volume) in Each(finds, find => find is { Kind: FindKind.Relic, Cover.IsSecond: true } ? "cloak" : StuffOf(find)))
            if (heard?.Run("cover-shake-" + stuff, volume) is { } loop) _shaking.Add(loop);
    }

    /// <summary>The burst cuts the shaking off.</summary>
    public void Bursts(IReadOnlyList<FindView> finds)
    {
        foreach (Loop loop in _shaking) loop.End();
        _shaking.Clear();
        foreach ((string stuff, float volume) in Each(finds, StuffOf)) heard?.Play("cover-burst-" + stuff, volume);
        if (finds.Any(find => find.Star.Whole >= 5)) heard?.Play("cover-five");
        if (finds.Any(find => find.Kind == FindKind.Chest)) heard?.At("treasure");
    }

    /// <summary>Feet, or what was carried, come down.</summary>
    public void Lands(bool isThing) => heard?.Play(isThing ? "drop" : "step-stone");

    /// <summary>The large card of something rare.</summary>
    public void Rare(Core.Star star) => heard?.Play(star.Whole >= 5 ? "loot-legendary" : star.IsHalf ? "loot-epic-plus" : "loot-epic");

    public void Says(Greeting greeting)
    {
        if (greeting.Clip is { } clip) heard?.Say(greeting.Voice, clip, cutsIn: true);
    }

    /// <summary>Of one stuff one sound, and never more than three stuffs at once.</summary>
    private static IEnumerable<(string Stuff, float Volume)> Each(IReadOnlyList<FindView> finds, Func<FindView, string> stuffOf)
    {
        string[] stuffs = [.. finds.Select(stuffOf).Distinct().Take(MostStuffs)];
        return stuffs.Select(stuff => (stuff, stuffs.Length > 1 ? AmongOthers : 1));
    }

    private string StuffOf(FindView find) => (find.Kind, find.Cover.IsSecond) switch
    {
        (FindKind.Recruit, _) => "cloak",
        (FindKind.Captive, false) => Of(find).Caged,
        (FindKind.Captive, true) => Of(find).Tied[Covers.StarOf(find) - 1],
        (FindKind.Relic, false) => "bundle",
        (FindKind.Relic, true) => "veil",
        // A chest rattles as a wooden cage does; its lid has a sound of its own.
        _ => "wood",
    };

    private Stuffs Of(FindView find) => tables.Read<Dictionary<string, Stuffs>>("places/covers/stuffs")[Covers.KindOf(find)];
}
