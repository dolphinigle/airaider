using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fame;

/// <summary>A small step of Prestige, over the report: a printed sheet, another for each tier, with what it gives and how many more people there can be (points 2391, 2507, 2550).</summary>
internal sealed partial class SmallStepBox : Control
{
    private const float Side = 780, PillHigh = 96, Gap = 24, CardsTop = 156, CardsHigh = 300, PeopleTop = 480, TakeTop = 590;
    private const int InARow = 3;
    /// <summary>The tiers after the last drawn sheet have that one.</summary>
    private const string LastDrawn = "legendary";

    private SmallStepBox(KitTools kit, SmallSteps steps, WordButton take)
    {
        (CustomMinimumSize, MouseFilter) = (new(Side, Side + PillHigh / 2), MouseFilterEnum.Ignore);
        string tier = steps.Of.Name.StartsWith("legends", StringComparison.Ordinal) ? LastDrawn : steps.Of.Name;
        Lie(new PictureBox(kit, "prestige/papers/" + tier), new(0, PillHigh / 2, Side, Side));
        LayHead(kit, steps.At);
        LayCards(kit, steps);
        if (steps.Manpower is var (from, to)) LayPeople(kit, from, to);
        Vector2 least = take.GetCombinedMinimumSize().Max(new Vector2(230, 0));
        Lie(take, new((Side - least.X) / 2, PillHigh / 2 + TakeTop, least.X, least.Y));
    }

    public static void Open(KitTools kit, OpenThings open, SmallSteps steps)
    {
        WordButton take = new(kit, Line.Of("prestige/take"), open.CloseTop, Deed.Main, ButtonSize.Large);
        open.Open(new SmallStepBox(kit, steps, take), Layer.Dialog, take);
        kit.Sound("prestige");
    }

    private void LayHead(KitTools kit, Amount at)
    {
        Words number = new(Numbers.Rounded(at), TextSize.Key, Weight.Heavy) { Ink = Colours.OnDark };
        HBoxContainer row = new() { Alignment = BoxContainer.AlignmentMode.Center, MouseFilter = MouseFilterEnum.Ignore };
        row.AddThemeConstantOverride("separation", 10);
        row.AddChild(new Icon(kit, Signs.Numbers + "prestige", Line.Of("prestige/held")) { CustomMinimumSize = new(64, 64) });
        row.AddChild(number);
        float wide = row.GetCombinedMinimumSize().X + 110;
        Rect2 place = new((Side - wide) / 2, 0, wide, PillHigh);
        Lie(new Ornament(kit, "plate"), place);
        Lie(row, place);
    }

    private void LayCards(KitTools kit, SmallSteps steps)
    {
        int many = steps.Gives.Count + (steps.Opens.Count > 0 ? 1 : 0);
        int rows = (many + InARow - 1) / InARow;
        Vector2 size = Prize.Large * (many <= 2 ? 1 : rows == 1 ? .82f : .56f);
        Prize[] all = [.. steps.Gives.Select(loot => Prize.Of(kit, loot, size)), .. steps.Opens.Count > 0 ? new[] { Prize.Opens(kit, steps.Opens, size) } : []];
        float gap = rows > 1 ? Gap / 3 : Gap, top = PillHigh / 2 + CardsTop + (CardsHigh - rows * (size.Y + gap) + gap) / 2;
        foreach ((int at, Prize card) in all.Index())
        {
            int row = at / InARow, here = Math.Min(InARow, many - row * InARow);
            card.Position = new(Side / 2 + (at % InARow - here / 2f) * (size.X + gap) + gap / 2, top + row * (size.Y + gap));
            AddChild(card);
        }
    }

    private void LayPeople(KitTools kit, Amount from, Amount to)
    {
        NumberText number = new(from, TextSize.Key);
        HBoxContainer row = new() { Alignment = BoxContainer.AlignmentMode.Center, MouseFilter = MouseFilterEnum.Ignore };
        row.AddThemeConstantOverride("separation", 16);
        row.AddChild(new Icon(kit, Signs.Numbers + "manpower", Line.Of("prestige/manpower")) { CustomMinimumSize = new(72, 72) });
        row.AddChild(number.Becoming(to, isWorse: false));
        Lie(row, new(0, PillHigh / 2 + PeopleTop, Side, 84));
    }

    private void Lie(Control part, Rect2 place)
    {
        (part.Position, part.Size) = (place.Position, place.Size);
        AddChild(part);
    }
}
