using Misfits.Core;

namespace Misfits.Units;

/// <summary>Strength, Dexterity, Intelligence, Charisma, Constitution. What a point above or below ten is worth stands here, so no rule knows one by name.</summary>
/// <param name="Order">Where it stands wherever all five are shown.</param>
/// <param name="FightsAs">The class of whoever has no fighting skill and whose best skill hangs on this.</param>
[Words("name", "short", "flavor")]
public sealed record AttributeKind(Key<AttributeKind> Key, int Order, Key<Skill> FightsAs) : IRow<AttributeKind>
{
    /// <summary>What each point above ten gives whoever has it, and each below takes.</summary>
    public Seq<BonusRow> Each { get; init; } = [];
    /// <summary>To the level of every skill that isn't for fighting, beside what the skill's own attribute gives.</summary>
    public Share OtherSkillsEach { get; init; }
}

/// <summary>For fighting; had by everybody; or had only with stars.</summary>
public enum SkillGroup { Combat, Common, Special }

/// <summary>Whether an attack of this class is of an element: fire, frost.</summary>
public enum Element { Never, Sometimes, Always }

[Words("name", "doing", "flavor")]
public sealed record Skill(Key<Skill> Key, SkillGroup Group, Key<AttributeKind> Attribute) : IRow<Skill>
{
    /// <summary>Nobody has it with fewer.</summary>
    public Star LeastStar { get; init; } = Star.Lowest;
    public Element Element { get; init; }
}

/// <summary>A kind of wound: one part of the body, one attribute. It has other names at every star, and one of them is dealt.</summary>
public sealed record InjuryKind(Key<InjuryKind> Key, Key<AttributeKind> Attribute) : IRow<InjuryKind>, IWorded
{
    public const int NamesPerStar = 4;

    public IEnumerable<string> Words => Names.Append("flavor");

    private static IEnumerable<string> Names =>
        from star in Star.All
        from name in Enumerable.Range(1, NamesPerStar)
        from word in new[] { NameOf(star, name), GotOf(star, name), HealedOf(star, name) }
        select word;

    public static string NameOf(Star star, int name) => $"{star.Whole}{(star.IsHalf ? "-and-a-half" : "")}/{name}";

    /// <summary>"Broke an arm".</summary>
    public static string GotOf(Star star, int name) => $"got/{NameOf(star, name)}";

    /// <summary>"Broken arm healed".</summary>
    public static string HealedOf(Star star, int name) => $"healed/{NameOf(star, name)}";
}
