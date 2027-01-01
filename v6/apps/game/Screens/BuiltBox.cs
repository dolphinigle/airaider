using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Screens;

/// <summary>"Smithy built!" (point 2814): what it makes and who can work there, between two woodcuts of the company that celebrates. One pair of them serves every building.</summary>
internal static class BuiltBox
{
    private const float Wide = 1120, PictureHigh = 360, Good = 46, Face = 92;

    /// <param name="picture">Its room as it stands now.</param>
    public static void Open(KitTools kit, OpenThings open, BuiltView built, string picture, Action looksInside)
    {
        CarvedBox box = new(kit, Wide, new(CarvingFor(built.Building.Name), built.Tier - 1, 6), 26, 30);
        box.Inside.AddThemeConstantOverride("separation", 16);
        box.Inside.AddChild(new Words(kit, Line.Of("fort-page/built/title", ("building", built.Name)), TextSize.Title, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true });

        Control middle = new() { CustomMinimumSize = new(0, PictureHigh), MouseFilter = Control.MouseFilterEnum.Ignore };
        Woodcut left = new("cheer-left"), right = new("cheer-right");
        PictureBox room = new(kit, picture);
        foreach (Control part in new Control[] { left, right, room }) middle.AddChild(part);
        middle.Resized += () =>
        {
            float side = middle.Size.X * .33f;
            (left.Position, left.Size) = (new(-14, 0), new(side, PictureHigh));
            (right.Position, right.Size) = (new(middle.Size.X - side + 14, 0), new(side, PictureHigh));
            (room.Position, room.Size) = (new(side - 8, 40), new(middle.Size.X - 2 * side + 16, PictureHigh - 50));
        };
        box.Inside.AddChild(middle);

        if (built.Makes.Count == 0) box.Inside.AddChild(new Words(kit, built.About, TextSize.Strong) { Align = HorizontalAlignment.Center, Wraps = true });
        else
        {
            HBoxContainer makes = Row(10);
            makes.AddChild(new Words(kit, Line.Of("fort-page/built/makes"), TextSize.Strong, Weight.Bold));
            foreach (Named<Stock.Good> good in built.Makes) makes.AddChild(new Icon(kit, "goods/" + good.Key, good.Name) { CustomMinimumSize = new(Good, Good) });
            box.Inside.AddChild(makes);
        }
        if (built.Skill is { } skill)
        {
            box.Inside.AddChild(new Words(kit, built.Who.Count > 0 ? Line.Of("fort-page/built/who") : Line.Of("fort-page/build/nobody", ("skill", skill.Name)), TextSize.Strong, Weight.Bold) { Align = HorizontalAlignment.Center, Ink = built.Who.Count > 0 ? Colours.Ink : Colours.Bad, GivesWay = true });
            HBoxContainer who = Row(34);
            foreach (CouldWorkView one in built.Who)
            {
                VBoxContainer says = new() { SizeFlagsVertical = Control.SizeFlags.ShrinkCenter };
                says.AddChild(new Words(one.Name, TextSize.Plain, Weight.Heavy));
                HBoxContainer level = Row(4);
                level.AddChild(new Icon(kit, Signs.Of(skill.Key), skill.Name));
                level.AddChild(new Words(Numbers.Rounded(one.Level), TextSize.Strong, Weight.Heavy));
                says.AddChild(level);
                HBoxContainer person = Row(10);
                person.AddChild(new PictureBox(kit, $"people/{one.Look}/face-1", fills: true) { CustomMinimumSize = new(Face, Face) });
                person.AddChild(says);
                who.AddChild(person);
            }
            if (built.Who.Count > 0) box.Inside.AddChild(who);
        }
        HBoxContainer answers = Row(18);
        WordButton later = new(kit, Line.Of("fort-page/built/later"), open.CloseTop, Deed.Main);
        answers.AddChild(new WordButton(kit, Line.Of("fort-page/build/inside"), () => { open.CloseTop(); looksInside(); }));
        answers.AddChild(later);
        foreach (WordButton answer in answers.GetChildren().Cast<WordButton>()) answer.CustomMinimumSize = answer.CustomMinimumSize.Max(new Vector2(250, 0));
        box.Inside.AddChild(answers);
        open.Open(box, Layer.Dialog, later);
    }

    /// <summary>The strip of a building. Those of the Mail Room and the Holiday Room are still to be carved (v6-todo B61).</summary>
    public static string CarvingFor(string building) => "carvings/buildings/" + building switch { "holiday-room" => "inn", "mail-room" => "contracts-office", _ => building };

    private static HBoxContainer Row(int between)
    {
        HBoxContainer row = new() { Alignment = BoxContainer.AlignmentMode.Center };
        row.AddThemeConstantOverride("separation", between);
        return row;
    }
}
