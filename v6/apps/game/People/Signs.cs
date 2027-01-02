using Misfits.Core;
using Misfits.Fort;
using Misfits.Quests;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.People;

/// <summary>The woodcut of everything a person is or has. Most are called as in the content.</summary>
internal static class Signs
{
    public const string Skills = "skills-and-attributes/", Is = "what-a-unit-is-or-does/", Numbers = "company-numbers/", Tabs = "parts-of-the-build-menu-and-tabs/", Peoples = "peoples-bodies-marks/";

    public static string Of(Key<Skill> skill) => Skills + skill;
    public static string Of(Key<AttributeKind> attribute) => Skills + attribute;
    /// <summary>What was made. An embassy makes the favour of a country: it has that country's seal.</summary>
    public static string OfMade(Key<Stock.Good> good) => good.Name.Split('/') is ["favour", var faction] ? "factions/" + faction : "goods/" + good;
    public static string Of(Key<BuildingKind> building) => "buildings/" + building;
    public static string Of(Key<Units.People> people) => Peoples + people.Name switch { "catfolk" => "catkin", var name => name };
    public static string Of(Key<QuestCondition> condition) => "quest-conditions/" + condition.Name switch
    {
        "enemy-on-the-rise" => "an-enemy-on-the-rise",
        "blood-moon" or "dread-fog" => condition.Name,
        var name => "a-" + name,
    };
    public static string Of(Gender gender) => Peoples + (gender == Gender.Man ? "man" : "woman");

    /// <summary>The drawing on their paper: "wolfkin-man/bow". Of a fighter that of how they fight, of anybody else that of their main skill.</summary>
    public static string DrawingOf(PersonPageView page) => DrawingOf(page.Who.People, page.Who.Gender) + "/" + DrawingOf(page.Style, page.Who.Skills[0].Skill);

    internal static string DrawingOf(Key<Units.People> people, Gender gender) => $"{(people.Name == "catfolk" ? "catkin" : people.Name)}-{(gender == Gender.Man ? "man" : "woman")}";

    internal static string DrawingOf(Key<Style>? style, Key<Skill> skill) => style?.Name switch
    {
        null => skill.Name,
        "melee/beast-form" or "melee/natural-weapons" => "melee-natural-or-beast",
        "spirit/nature" => "spirit-nature",
        var name when name.EndsWith("/unorthodox", StringComparison.Ordinal) => name.Replace('/', '-'),
        var name => name[(name.IndexOf('/') + 1)..],
    };

    public static string Of(MarkView mark, Gender gender) => mark.Kind switch
    {
        MarkKind.Background => "backgrounds/" + mark.Key,
        MarkKind.Style => "fighting-styles/" + mark.Key[(mark.Key.IndexOf('/') + 1)..],
        MarkKind.Character => "personality-and-mood/" + mark.Key,
        _ => Peoples + mark.Key switch
        {
            "handsome" when gender == Gender.Woman => "beautiful",
            "very-handsome" when gender == Gender.Woman => "very-beautiful",
            var name => name,
        },
    };
}
