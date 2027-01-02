using Godot;
using Misfits.Core;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Kit.Layers;

/// <summary>What a popup shows (popups.md): a picture, what it is called and what kind of thing it is, one line of flavor, cards, and at most the way to its page.</summary>
/// <param name="Carving">One for each kind of thing, or the building's own.</param>
/// <param name="Kind">None: its name says it.</param>
public sealed record PopupOf(CarvingOf Carving, Line Name, Line? Kind)
{
    /// <summary>Most are of one width; who has more to show may take more.</summary>
    public int Wide { get; init; } = 1340;
    /// <summary>Its banner beside the name.</summary>
    public int? Tier { get; init; }
    /// <summary>At the right end of the head: how much there is of it.</summary>
    public Func<Control>? Beside { get; init; }
    public Line? Flavor { get; init; }
    /// <summary>That line says what the thing is, so it is as easy to read as the rest.</summary>
    public bool IsExplained { get; init; }
    public Func<Control>? Picture { get; init; }
    /// <summary>What is on it, card by card. Made when it opens, and again when somebody comes back to it.</summary>
    public Func<IEnumerable<Control>> Cards { get; init; } = () => [];
    public (Line Words, Action Goes)? ToPage { get; init; }
}

/// <summary>
/// The one popup. A thing pressed inside it opens in its place, with the way back; the cross and Escape close all of it (point 3798).
/// </summary>
public sealed partial class ThingPopup(KitTools kit, OpenThings open) : VBoxContainer
{
    private const int Top = 32, Bottom = 36, PictureSize = 170;
    private readonly Stack<PopupOf> _way = new();

    public static ThingPopup Open(KitTools kit, OpenThings open, PopupOf what)
    {
        ThingPopup popup = new(kit, open);
        popup.Show(what);
        open.Open(popup, Layer.Popup);
        return popup;
    }

    public void Show(PopupOf what)
    {
        _way.Push(what);
        Lay(what);
    }

    private void Back()
    {
        _way.Pop();
        Lay(_way.Peek());
    }

    /// <summary>It is made behind what was there, a part in each picture, and then seen at once.</summary>
    private void Lay(PopupOf what)
    {
        kit.Turns.Forget(this);
        foreach (Node unfinished in GetChildren().OfType<CanvasItem>().Where(box => !box.Visible)) unfinished.QueueFree();
        CarvedBox box = new(kit, what.Wide, what.Carving, Top, Bottom) { Visible = false };
        box.Inside.AddThemeConstantOverride("separation", 18);
        AddChild(box);
        kit.Turns.Take(this, () => box.Inside.AddChild(Head(what)));
        kit.Turns.Take(this, () => { foreach (Control card in what.Cards()) box.Inside.AddChild(card); });
        kit.Turns.Take(this, () =>
        {
            if (what.ToPage is { } page) box.Inside.AddChild(new WordButton(kit, page.Words, () => { open.CloseTop(); page.Goes(); }) { SizeFlagsHorizontal = SizeFlags.ShrinkCenter });
            box.AddCorner(new(kit, "cross", Line.Of("kit/close"), open.CloseTop), isLeft: false);
            if (_way.Count > 1) box.AddCorner(new(kit, "arrow", Line.Of("kit/back"), Back), isLeft: true);
            foreach (Node old in GetChildren().Where(child => child != box))
            {
                RemoveChild(old);
                old.QueueFree();
            }
            box.Visible = true;
        });
    }

    private HBoxContainer Head(PopupOf what)
    {
        HBoxContainer head = new();
        head.AddThemeConstantOverride("separation", 28);
        if (_way.Count > 1) head.AddChild(new Control { CustomMinimumSize = new(28, 0) }); // room for the way back
        if (what.Picture?.Invoke() is { } picture)
        {
            picture.CustomMinimumSize = new(PictureSize, PictureSize);
            head.AddChild(picture);
        }
        VBoxContainer says = new() { SizeFlagsHorizontal = SizeFlags.ExpandFill, SizeFlagsVertical = SizeFlags.ShrinkCenter };
        says.AddThemeConstantOverride("separation", 4);
        says.AddChild(what.Tier is { } tier ? WithTier(what.Name, tier) : new Words(kit, what.Name, TextSize.Title, Weight.Heavy) { IsSign = true, GivesWay = true });
        if (what.Kind is { } kind) says.AddChild(new Words(kit, kind, TextSize.Plain, Weight.Bold) { GivesWay = true });
        if (what.Flavor is { } flavor) says.AddChild(new Words(kit, flavor, what.Kind is null || what.IsExplained ? TextSize.Plain : TextSize.Small) { Wraps = true, IsSlanted = !what.IsExplained, Ink = what.IsExplained ? Colours.Ink : Colours.Faint });
        head.AddChild(says);
        if (what.Beside?.Invoke() is { } beside) head.AddChild(beside);
        head.AddChild(new Control { CustomMinimumSize = new(50, 0) }); // room for the cross
        return head;
    }

    private HBoxContainer WithTier(Line name, int tier)
    {
        HBoxContainer both = new();
        both.AddThemeConstantOverride("separation", 16);
        both.AddChild(new Words(kit, name, TextSize.Title, Weight.Heavy) { IsSign = true });
        both.AddChild(new TierBanner(tier, 34) { SizeFlagsVertical = SizeFlags.ShrinkCenter });
        return both;
    }
}
