using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.People;

/// <summary>A small button that is on or off: a filter as an icon, a word, or both.</summary>
internal sealed partial class Toggle : Pressable
{
    private const float High = 46, Inside = 5, Lock = 22;
    private readonly float _high;
    private readonly Icon? _icon;
    private readonly string _name;
    private Icon? _beside, _lock;
    private bool _isLaid;

    /// <param name="sign">Null: only the word, or a drawn sign.</param>
    /// <param name="high">As wide as it is high, while it is only an icon.</param>
    public Toggle(KitTools kit, string? sign, Line name, Action does, float high = High) : base(kit, does)
    {
        _high = high;
        _name = kit.Book.Say(name);
        SizeFlagsVertical = SizeFlags.ShrinkCenter;
        CustomMinimumSize = new(_high, _high);
        Tip = new Tip(name);
        if (sign is null) return;
        _icon = new(kit, sign, null) { CustomMinimumSize = Vector2.Zero, Position = new(Inside, Inside), Size = new(_high - 2 * Inside, _high - 2 * Inside) };
        AddChild(_icon);
    }

    protected override string PressSound => "toggle";

    public bool IsOn { get; set { field = value; Changed(); } }
    /// <summary>Its name stands on it, so the pointer needn't say it.</summary>
    public bool HasName { get; init; }
    /// <summary>Its edge is seen though it isn't on: it stands by itself, not in a menu.</summary>
    public bool HasEdge { get; init; }
    /// <summary>What stands before its name, where it has no icon: a face, a colour.</summary>
    public Control? Before { get; init; }
    /// <summary>A sign of the Kit in the place of an icon: funnel, sort.</summary>
    public string? DrawnSign { get; init; }

    /// <summary>A tier's banner in the place of an icon.</summary>
    public int? Tier { get; init; }

    /// <summary>A smaller icon beside it: what is picked in the menu it opens.</summary>
    public string? Beside
    {
        set
        {
            CustomMinimumSize = new(value is null ? _high : _high * 1.75f, _high);
            if (value is null)
            {
                _beside?.QueueFree();
                _beside = null;
                return;
            }
            if (_beside is null) AddChild(_beside = new(Kit, value, null) { CustomMinimumSize = Vector2.Zero, Position = new(_high - 4, 7), Size = new(_high - 14, _high - 14) });
            _beside.Key = "icons/" + value;
        }
    }

    public override void _Ready()
    {
        if (_isLaid || _icon is not null && !HasName || DrawnSign is not null) return;
        _isLaid = true;
        if (Tier is { } tier)
        {
            AddChild(new TierBanner(tier, 22) { Position = new((_high - 22) / 2, 6) });
            return;
        }
        if (Before is { } before)
        {
            (before.CustomMinimumSize, before.Position, before.Size) = (Vector2.Zero, new(Inside, Inside), new(_high - 2 * Inside, _high - 2 * Inside));
            AddChild(before);
        }
        float from = _icon is null && Before is null ? 14 : _high + 2, wide = Words.WidthOf(_name, TextSize.Small, Weight.Bold);
        Words words = new(_name, TextSize.Small, Weight.Bold) { GivesWay = true, Position = new(from, 0), CustomMinimumSize = Vector2.Zero };
        words.SetAnchorsPreset(LayoutPreset.FullRect);
        (words.OffsetLeft, words.OffsetRight, words.OffsetTop, words.OffsetBottom) = (from, -8, 0, 0);
        AddChild(words);
        CustomMinimumSize = new(_icon is null ? from + wide + 14 : 200, _high);
        Tip = null;
    }

    /// <summary>What can't be had yet is grey, with a lock in its corner (point 4766).</summary>
    protected override void Changed()
    {
        bool isLocked = WhyNot.Count > 0;
        if (_icon is not null) _icon.IsGrey = isLocked;
        if (isLocked && _lock is null) AddChild(_lock = new(Kit, "states-of-things-and-buildings/locked", null) { CustomMinimumSize = Vector2.Zero, Position = new(_high - Lock, _high - Lock), Size = new(Lock, Lock) });
        if (_lock is not null) _lock.Visible = isLocked;
        base.Changed();
    }

    public override void _Draw()
    {
        Print look = State switch { PressState.Under => Colours.Under, PressState.Pressed => Colours.Pressed, PressState.Impossible => Colours.Impossible, _ => Colours.Rest };
        bool isBare = HasName && !HasEdge && !IsOn;
        Framed.Card(this, new(Vector2.Zero, Size), IsOn ? Colours.Picked.Lerp(Colours.Card, .35f) : isBare && State == PressState.Rest ? Colors.Transparent : look.Ground, IsOn ? Colours.Ink : isBare ? Colors.Transparent : Colours.Ink.Lerp(Colours.Card, .45f));
        if (DrawnSign is { } sign) Drawn.Of(sign).Stamp(this, new Rect2(0, 0, _high, _high).Grow(-11), Colours.Ink);
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-4));
    }

}
