using Godot;
using Misfits.Core;

namespace Misfits.Game.Kit.Pieces;

/// <summary>One of a few choices, with an arrow to each side; after the last comes the first.</summary>
public sealed partial class Stepper : HBoxContainer
{
    private const float Wide = 220;
    private readonly KitTools _kit;
    private readonly Seq<Line> _choices;
    private readonly Action<int> _picked;
    private readonly Words _says;

    public Stepper(KitTools kit, Seq<Line> choices, int now, Action<int> picked)
    {
        (_kit, _choices, _picked, Now) = (kit, choices, picked, now);
        _says = new(kit, choices[now], TextSize.Strong, Weight.Bold) { Align = HorizontalAlignment.Center, GivesWay = true, CustomMinimumSize = new(Wide, 0) };
        AddThemeConstantOverride("separation", 10);
        AddChild(new SignButton(kit, "arrow", Line.Of("kit/before"), () => Go(-1)));
        AddChild(_says);
        AddChild(new SignButton(kit, "arrow", Line.Of("kit/next"), () => Go(1)) { IsMirrored = true });
    }

    public int Now { get; private set; }

    private void Go(int by)
    {
        Now = (Now + by + _choices.Count) % _choices.Count;
        _says.Text = _kit.Book.Say(_choices[Now]);
        _picked(Now);
    }
}
