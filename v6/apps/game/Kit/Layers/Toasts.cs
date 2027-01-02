using Godot;
using Misfits.Core;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Kit.Layers;

public enum Tone { Plain, Good, Bad }

/// <summary>Short lines at the lower right edge, for what happened and has no place on the open screen. Each goes by itself; too many wait their turn.</summary>
public sealed partial class Toasts : CanvasLayer
{
    private const int Most = 3, Edge = 40, Widest = 560;
    private const double Stays = 4, Fades = .3;
    private const float Face = 64;
    private readonly Queue<(KitTools Kit, Line Says, Tone Tone, string? Face)> _waiting = new();
    private readonly VBoxContainer _shown = new() { MouseFilter = Control.MouseFilterEnum.Ignore, Alignment = BoxContainer.AlignmentMode.End };

    public Toasts()
    {
        Layer = 90;
        _shown.SetAnchorsPreset(Control.LayoutPreset.FullRect);
        (_shown.OffsetRight, _shown.OffsetBottom) = (-Edge, -Edge);
        AddChild(_shown);
    }

    /// <param name="face">Whom it is about: "people/…/face-1".</param>
    public void Say(KitTools kit, Line says, Tone tone, string? face = null)
    {
        _waiting.Enqueue((kit, says, tone, face));
        Next();
    }

    private void Next()
    {
        while (_shown.GetChildCount() < Most && _waiting.TryDequeue(out (KitTools Kit, Line Says, Tone Tone, string? Face) next)) Put(next.Kit, next.Says, next.Tone, next.Face);
    }

    private void Put(KitTools kit, Line says, Tone tone, string? face)
    {
        Color ink = tone switch { Tone.Good => Colours.Good, Tone.Bad => Colours.Bad, _ => Colours.Ink };
        Sheet sheet = new(SheetKind.Card) { SizeFlagsHorizontal = Control.SizeFlags.ShrinkEnd, MouseFilter = Control.MouseFilterEnum.Ignore };
        sheet.AddThemeStyleboxOverride("panel", Sheet.LookOf(SheetKind.Card, ink));
        string text = kit.Book.Say(says);
        float natural = Words.WidthOf(text, TextSize.Plain, Weight.Bold);
        Words words = new(text, TextSize.Plain, Weight.Bold) { Ink = ink, SizeFlagsVertical = Control.SizeFlags.ShrinkCenter, Wraps = natural > Widest, CustomMinimumSize = new(Math.Min(natural, Widest), 0) };
        if (face is null) sheet.Inside.AddChild(words);
        else
        {
            HBoxContainer row = new() { MouseFilter = Control.MouseFilterEnum.Ignore };
            row.AddThemeConstantOverride("separation", 14);
            row.AddChild(new PictureBox(kit, face, fills: true) { CustomMinimumSize = new(Face, Face) });
            row.AddChild(words);
            sheet.Inside.AddChild(row);
        }
        _shown.AddChild(sheet);
        if (tone != Tone.Plain) kit.Sound(tone == Tone.Bad ? "bad-news" : "notify");
        Tween goes = sheet.CreateTween();
        goes.TweenInterval(Stays);
        goes.TweenProperty(sheet, "modulate:a", 0.0, Fades);
        goes.TweenCallback(Callable.From(() =>
        {
            _shown.RemoveChild(sheet);
            sheet.QueueFree();
            Next();
        }));
    }
}
