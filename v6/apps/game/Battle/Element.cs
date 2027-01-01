using Godot;

namespace Misfits.Game.Battle;

/// <summary>How one kind of damage looks (docs/design/damage-types.md, particles.md "The element, over all of it").</summary>
/// <param name="Glows">What its weapon and the hand that casts it have about them. None: plain steel.</param>
/// <param name="Stays">What is left on whoever was struck hard.</param>
/// <param name="Frays">How ragged the inner edge of its trail is.</param>
internal sealed record Element(string Name, Color Full, Color Pale, Color Deep, string? Glows, string? Stays, float Frays)
{
    private static readonly Dictionary<string, Element> All = new Element[]
    {
        new("physical", new("#b3b1ac"), new("#ffffff"), new("#5d5a55"), null, null, 0),
        new("fire", new("#f5431a"), new("#ffc46b"), new("#9c1d06"), "flame", "flame", .9f),
        new("frost", new("#3fd0ff"), new("#e9fbff"), new("#117aad"), "frost", "frost", .5f),
        new("lightning", new("#2450f5"), new("#a9bcff"), new("#1730a0"), "lightning", "lightning", 1.1f),
        new("dark", new("#a02ac8"), new("#d9a0ff"), new("#4a0f63"), "shadow", "shadow", .9f),
        new("spirit", new("#ffc93a"), new("#fff3c2"), new("#b07a10"), "magic", "magic", .5f),
    }.ToDictionary(one => one.Name);

    public static Element Of(string? damage) => All.GetValueOrDefault(damage ?? "physical") ?? All["physical"];
}
