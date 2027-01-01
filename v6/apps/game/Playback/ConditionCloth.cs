using Godot;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Playback;

/// <summary>A cloth on a rod names what lies on the quest and what it changes, as it begins; afterwards only its round sign stays at the top left (picture midquest-14).</summary>
internal sealed partial class ConditionCloth : Node2D
{
    private const float Wide = 560, High = 176, Down = 168, Side = 104, Apart = 60;
    private static readonly Color Cloth = new("#6d1420"), Fold = new("#4b0c15"), Gold = new("#ffd97a");
    private readonly string _name;

    /// <param name="number">Which of them it is, and how many hang side by side.</param>
    public ConditionCloth(KitTools kit, ConditionOnNotice on, int number, int of)
    {
        (_name, Position) = (kit.Book.Say(on.Name), new((BattleStage.Wide - of * (Wide + Apart) + Apart) / 2 + number * (Wide + Apart), Down));
        AddChild(new Icon(kit, Signs.Of(on.What), null) { CustomMinimumSize = Vector2.Zero, Position = new(38, 32), Size = new(Side, Side) });
        AddChild(new Words(kit, on.About, TextSize.Plain, Weight.Bold) { Ink = Gold, Wraps = true, Position = new(164, 84), Size = new(Wide - 196, 70) });
    }

    /// <summary>0: it is rolled up, 1: it hangs.</summary>
    public float In { set => (Scale, Modulate) = (new(1, .2f + .8f * (1 - MathF.Pow(1 - value, 3))), new(1, 1, 1, Math.Min(1, value * 2))); }

    public override void _Draw()
    {
        List<Vector2> cloth = [new(0, 0), new(Wide, 0)];
        // Torn along its lower edge.
        const int Rags = 22;
        for (int rag = 0; rag <= Rags; rag++) cloth.Add(new(Wide * (1 - (float)rag / Rags), High - (rag % 2 == 0 ? 0 : 9 + rag * 7 % 15)));
        DrawColoredPolygon([.. cloth.Select(at => at + new Vector2(4, 7))], Colours.Shadow with { A = .5f });
        DrawColoredPolygon([.. cloth], Cloth);
        for (int fold = 1; fold < 6; fold++) DrawLine(new(fold * Wide / 6, 4), new(fold * Wide / 6 + 6, High - 24), Fold with { A = .55f }, 9);
        DrawPolyline([.. cloth, cloth[0]], Colours.Ink, 3, antialiased: true);
        DrawLine(new(-18, 0), new(Wide + 18, 0), Colours.Ink, 15);
        DrawLine(new(-16, 0), new(Wide + 16, 0), Colours.Gilt, 9);
        foreach (float end in new[] { -20, Wide + 20 })
        {
            DrawCircle(new(end, 0), 12, Colours.Ink, antialiased: true);
            DrawCircle(new(end, 0), 9, Colours.Gilt, antialiased: true);
        }
        Font font = Type.Of(Weight.Heavy);
        int size = (int)TextSize.Title;
        while (size > (int)TextSize.Plain && font.GetStringSize(_name, fontSize: size).X > Wide - 190) size--;
        DrawStringOutline(font, new(164, 68), _name, fontSize: size, size: 10, modulate: Colours.Ink);
        DrawString(font, new(164, 68), _name, fontSize: size, modulate: Colours.OnDark);
    }
}
