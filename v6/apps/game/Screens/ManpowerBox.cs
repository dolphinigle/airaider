using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Screens;

/// <summary>What manpower is, and the question before somebody joins who can't be given work as well (D-1103 points 4781, 4782).</summary>
internal static class ManpowerBox
{
    private const float Sign = 62;

    public static void Explain(KitTools kit, OpenThings open)
    {
        CarvedBox box = Dialog.Box(kit, Line.Of("manpower/title"), DialogSize.Question, About.Hiring, Mood.Everyday, open.CloseTop);
        Tells(Signs.Numbers + "manpower", "manpower/what");
        Tells("what-a-unit-is-or-does/thrall", "manpower/takes");
        Tells("what-a-unit-is-or-does/idle", "manpower/more");
        Tells(Signs.Numbers + "prestige", "manpower/raises");
        WordButton goesOn = new(kit, Line.Of("goals/continue"), open.CloseTop, Deed.Main) { SizeFlagsHorizontal = Control.SizeFlags.ShrinkCenter };
        goesOn.CustomMinimumSize = goesOn.CustomMinimumSize.Max(new Vector2(230, 0));
        box.Inside.AddChild(goesOn);
        open.Open(box, Layer.Dialog, goesOn);

        void Tells(string sign, string line)
        {
            HBoxContainer row = new();
            row.AddThemeConstantOverride("separation", 20);
            row.AddChild(new Icon(kit, sign, null) { CustomMinimumSize = new(Sign, Sign), SizeFlagsVertical = Control.SizeFlags.ShrinkCenter });
            row.AddChild(new Words(kit, Line.Of(line), TextSize.Strong) { Wraps = true, SizeFlagsHorizontal = Control.SizeFlags.ExpandFill, SizeFlagsVertical = Control.SizeFlags.ShrinkCenter });
            box.Inside.AddChild(row);
        }
    }

    public static void Ask(KitTools kit, OpenThings open, CrowdedView crowded, Action joins) => Dialog.Ask(kit, open,
        new(Line.Of(crowded.IsHired ? "manpower/hire-asks" : "manpower/joins-asks"), Line.Of("manpower/asks-says", ("people", crowded.People), ("limit", crowded.Limit)), Line.Of(crowded.IsHired ? "manpower/hire" : "manpower/joins"))
        {
            Stays = Line.Of("manpower/stays"),
            About = About.Hiring,
            Explains = (Line.Of("manpower/explain"), () => Explain(kit, open)),
        }, joins);
}
