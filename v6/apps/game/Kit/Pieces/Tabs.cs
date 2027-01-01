using Godot;
using Misfits.Core;

namespace Misfits.Game.Kit.Pieces;

/// <summary>One part of a page. A number says how much waits there; a reason says why it is locked.</summary>
public sealed record TabOf(Line Name, int? Waiting = null)
{
    public Seq<Line> WhyNot { get; init; } = [];
    /// <summary>A sign before its name: "company-numbers/control".</summary>
    public string? Sign { get; init; }
}

/// <summary>The parts of a page, one of them open.</summary>
public sealed partial class Tabs : HBoxContainer
{
    private readonly List<Tab> _tabs = [];
    private readonly Action<int> _opens;

    public Tabs(KitTools kit, Seq<TabOf> tabs, int open, Action<int> opens)
    {
        _opens = opens;
        AddThemeConstantOverride("separation", 6);
        for (int at = 0; at < tabs.Count; at++)
        {
            int own = at;
            Tab tab = new(kit, tabs[at], () => Open(own)) { WhyNot = tabs[at].WhyNot };
            _tabs.Add(tab);
            AddChild(tab);
        }
        Mark(open);
    }

    public int Current { get; private set; }

    private void Open(int at)
    {
        if (at == Current) return;
        Mark(at);
        _opens(at);
    }

    private void Mark(int at)
    {
        Current = at;
        for (int i = 0; i < _tabs.Count; i++) _tabs[i].IsOpen = i == at;
    }
}

public sealed partial class Tab : Pressable
{
    private const float High = 54, Side = 20, Gap = 10, Badge = 28, Down = 8, Picture = 38;
    private readonly Words _words;
    private readonly Words? _waiting;

    internal Tab(KitTools kit, TabOf of, Action opens) : base(kit, opens)
    {
        string name = kit.Book.Say(of.Name);
        float left = Side;
        if (of.Sign is { } sign)
        {
            AddChild(new Icon(kit, sign, null) { CustomMinimumSize = Vector2.Zero, Position = new(Side - 6, Down + (High - Down - Picture) / 2), Size = new(Picture, Picture) });
            left += Picture + 2;
        }
        _words = new(name, TextSize.Plain, Weight.Bold) { Position = new(left, Down), Size = new(Words.WidthOf(name, TextSize.Plain, Weight.Bold), High - Down) };
        AddChild(_words);
        float wide = left + _words.Size.X + Side;
        if (of.Waiting is { } waiting)
        {
            float digits = Math.Max(Badge, Words.WidthOf($"{waiting}", TextSize.Small, Weight.Bold) + 12);
            _waiting = new($"{waiting}", TextSize.Small, Weight.Bold) { Align = HorizontalAlignment.Center, Ink = Colours.Card, Position = new(wide - Side + Gap, Down + (High - Down - Badge) / 2), Size = new(digits, Badge) };
            AddChild(_waiting);
            wide += Gap + digits;
        }
        CustomMinimumSize = new(wide, High);
    }

    protected override string PressSound => "toggle";
    internal bool IsOpen { get; set { field = value; Changed(); } }

    public override void _Draw()
    {
        Print look = Look();
        // The one that is open stands higher and runs into the sheet below it.
        float top = IsOpen ? 0 : 6;
        Drawn.Of("tab").Print(this, new(0, top, Size.X, Size.Y - top), look, High * 1.6f);
        if (_waiting is { } waiting) DrawStyleBox(new StyleBoxFlat { BgColor = Colours.Good, CornerRadiusTopLeft = 14, CornerRadiusTopRight = 14, CornerRadiusBottomLeft = 14, CornerRadiusBottomRight = 14 }, new(waiting.Position, waiting.Size));
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-4));
    }

    protected override void Changed()
    {
        if (_words is not null) _words.Ink = Look().Words;
        QueueRedraw();
    }

    private Print Look() => State switch
    {
        PressState.Impossible => Colours.Impossible,
        _ when IsOpen => Colours.Rest with { Ground = Colours.Dark, Words = Colours.OnDark },
        PressState.Under => Colours.Under,
        PressState.Pressed => Colours.Pressed,
        _ => Colours.Rest with { Ground = Colours.Sunk },
    };
}
