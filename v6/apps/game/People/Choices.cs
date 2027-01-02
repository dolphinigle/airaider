using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.People;

/// <summary>How a list of people can be ordered and filtered: which there are, their woodcuts and names, and the little menu they stand in.</summary>
internal static class Choices
{
    private const int InALine = 5;

    /// <summary>Every order that says something about such people. All attributes and all skills are among them, even those nobody here has (D-1103 point 4362).</summary>
    public static IEnumerable<SortBy> Orders(KitTools kit, Seq<PersonView> people)
    {
        List<SortBy> orders = people.Any(person => person.Learns is not null) ? [new(SortKind.Gain), SortBy.Level, new(SortKind.Place), new(SortKind.Spirits)]
            : people.Any(person => person.Standing == Units.Standing.Retired) ? [new(SortKind.Newest), SortBy.Level]
            : people.Any(person => person.Captive is not null) ? [new(SortKind.Newest), SortBy.Level, new(SortKind.Price), new(SortKind.Obedience)]
            : [new(SortKind.Joined), SortBy.Level, new(SortKind.Place), new(SortKind.Spirits)];
        if (kit.Book.Game is not { } game) return orders;
        orders.AddRange(game.Defs<AttributeKind>().OrderBy(attribute => attribute.Order).Select(attribute => new SortBy(SortKind.Attribute, attribute.Key.Name)));
        orders.AddRange(game.Defs<Skill>().OrderBy(skill => skill.Group).ThenBy(skill => skill.Key).Select(skill => new SortBy(SortKind.Skill, skill.Key.Name)));
        return orders;
    }

    /// <summary>A sheet with choices over a list. Whatever is pressed beside it closes it.</summary>
    /// <param name="isBelow">It stands at the foot of that place, not at its head.</param>
    /// <returns>What to free when it closes.</returns>
    public static Control Open(Control over, IEnumerable<Control> choices, Action close, bool isBelow = false)
    {
        Sheet menu = new(SheetKind.Sheet);
        GridContainer grid = new() { Columns = InALine };
        grid.AddThemeConstantOverride("h_separation", 6);
        grid.AddThemeConstantOverride("v_separation", 4);
        foreach (Control choice in choices) grid.AddChild(choice);
        menu.Inside.AddChild(grid);
        Control around = new() { MouseFilter = Control.MouseFilterEnum.Stop };
        around.SetAnchorsPreset(Control.LayoutPreset.FullRect);
        around.GuiInput += happened => { if (happened is InputEventMouseButton { Pressed: true }) close(); };
        around.AddChild(menu);
        menu.GrowVertical = isBelow ? Control.GrowDirection.Begin : Control.GrowDirection.End;
        menu.SetAnchorsAndOffsetsPreset(isBelow ? Control.LayoutPreset.BottomWide : Control.LayoutPreset.TopWide);
        over.AddChild(around);
        return around;
    }

    public static string SignOf(SortBy order) => order.Kind switch
    {
        SortKind.Level => Signs.Numbers + "experience",
        SortKind.Spirits => Signs.Numbers + "morale",
        SortKind.Place => Signs.Numbers + "work",
        SortKind.Price => Signs.Numbers + "gold",
        SortKind.Obedience => Signs.Numbers + "obedience",
        SortKind.Newest or SortKind.Joined => "time/calendar",
        SortKind.Gain => Signs.Is + "teaching",
        _ => Signs.Skills + order.Of,
    };

    public static Line NameOf(SortBy order) => order.Kind switch
    {
        SortKind.Level => Line.Of("people/level"),
        SortKind.Spirits => Line.Of("people/morale"),
        SortKind.Place => Line.Of("people/workplace"),
        SortKind.Price => Line.Of("people/price"),
        SortKind.Obedience => Line.Of("people/obedience"),
        SortKind.Newest => Line.Of("people/newest"),
        SortKind.Joined => Line.Of("people/joined"),
        SortKind.Gain => Line.Of("people/most-to-gain"),
        SortKind.Attribute => Line.Of($"units/attributes/{order.Of}/name"),
        _ => Line.Of($"units/skills/{order.Of}/name"),
    };

    public static string SignOf(PersonFilter filter) => filter switch
    {
        PersonFilter.Mercs => Signs.Is + "merc",
        PersonFilter.Thralls => Signs.Is + "thrall",
        PersonFilter.Captives => Signs.Is + "captive",
        PersonFilter.Idle => Signs.Is + "idle",
        PersonFilter.Away => Signs.Is + "on-a-quest",
        PersonFilter.Hurt => Signs.Is + "hurt",
        PersonFilter.Trained => Signs.Is + "trained-captive",
        PersonFilter.Untrained => Signs.Is + "captive",
        _ => Signs.Skills + filter.ToString().ToLowerInvariant(),
    };

    public static Line NameOf(PersonFilter filter) => filter switch
    {
        PersonFilter.Mercs => Line.Of("people/filter/mercs"),
        PersonFilter.Thralls => Line.Of("people/filter/thralls"),
        PersonFilter.Captives => Line.Of("people/filter/captives"),
        PersonFilter.Idle => Line.Of("people/filter/idle"),
        PersonFilter.Away => Line.Of("people/filter/away"),
        PersonFilter.Hurt => Line.Of("people/filter/hurt"),
        PersonFilter.Trained => Line.Of("people/filter/trained"),
        PersonFilter.Untrained => Line.Of("people/filter/untrained"),
        _ => Line.Of($"units/skills/{filter.ToString().ToLowerInvariant()}/name"),
    };
}
