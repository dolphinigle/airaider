using Godot;
using Misfits.Core;

namespace Misfits.Game.Kit.Pieces;

/// <summary>One part of a page. A number says how much waits there; a reason says why it is locked.</summary>
public sealed record TabOf(Line Name, int? Waiting = null)
{
    public Seq<Line> WhyNot { get; init; } = [];
    /// <summary>What waits there is trouble: its number is red.</summary>
    public bool IsTrouble { get; init; }
    /// <summary>It leads to another page, so it is never the open one.</summary>
    public bool LeadsAway { get; init; }
    /// <summary>A sign before its name: "company-numbers/control".</summary>
    public string? Sign { get; init; }
}

/// <summary>The parts of a page, one of them open.</summary>
public sealed partial class Tabs : HBoxContainer
{
    private readonly List<Tab> _tabs = [];
    private readonly Action<int> _opens;
    private readonly bool[] _leadAway;

    public Tabs(KitTools kit, Seq<TabOf> tabs, int open, Action<int> opens)
    {
        (_opens, _leadAway) = (opens, [.. tabs.Select(tab => tab.LeadsAway)]);
        AddThemeConstantOverride("separation", 8);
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
        if (!_leadAway[at]) Mark(at);
        _opens(at);
    }

    private void Mark(int at)
    {
        Current = at;
        for (int i = 0; i < _tabs.Count; i++) _tabs[i].IsOpen = i == at;
    }
}

/// <summary>A flat button, as in the picture of a building's page (D-1103 point 4378).</summary>
public sealed partial class Tab : Pressable
{
    private const float High = 54, Side = 14, Gap = 8, Badge = 30, Picture = 42;
    private static readonly StyleBoxFlat
        Closed = Flat(Colours.Card, Colours.TabLine), Under = Flat(Colours.PickedCard, Colours.TabLine), Locked = Flat(Colours.Paper, Colours.Sunk), Open = Flat(Colours.TabOpen, Colours.TabOpen), Number = Flat(Colours.Good, Colours.Good, (int)Badge / 2), Trouble = Flat(Colours.Stamp, Colours.Stamp, (int)Badge / 2);
    private readonly bool _isTrouble;
    private readonly Words _words;
    private readonly Words? _waiting;
    private readonly Icon? _sign;

    internal Tab(KitTools kit, TabOf of, Action opens) : base(kit, opens)
    {
        _isTrouble = of.IsTrouble;
        string name = kit.Book.Say(of.Name);
        float left = Side;
        if (of.Sign is { } sign)
        {
            AddChild(_sign = new(kit, sign, null) { CustomMinimumSize = Vector2.Zero, Position = new(Side / 2, (High - Picture) / 2), Size = new(Picture, Picture) });
            left = Side / 2 + Picture + Gap;
        }
        _words = new(name, TextSize.Strong, Weight.Bold) { Position = new(left, 0), Size = new(Words.WidthOf(name, TextSize.Strong, Weight.Bold), High) };
        AddChild(_words);
        float wide = left + _words.Size.X + Side;
        if (of.Waiting is { } waiting)
        {
            float digits = Math.Max(Badge, Words.WidthOf($"{waiting}", TextSize.Plain, Weight.Bold) + 14);
            _waiting = new($"{waiting}", TextSize.Plain, Weight.Bold) { Align = HorizontalAlignment.Center, Ink = Colours.Card, Position = new(wide - Side + Gap, (High - Badge) / 2), Size = new(digits, Badge) };
            AddChild(_waiting);
            wide += Gap + digits;
        }
        CustomMinimumSize = new(wide, High);
    }

    protected override string PressSound => "toggle";
    internal bool IsOpen { get; set { field = value; Changed(); } }

    public override void _Draw()
    {
        DrawStyleBox(State == PressState.Impossible ? Locked : IsOpen ? Open : State is PressState.Under or PressState.Pressed ? Under : Closed, new(Vector2.Zero, Size));
        if (_waiting is { } waiting) DrawStyleBox(_isTrouble ? Trouble : Number, new(waiting.Position, waiting.Size));
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-4));
    }

    protected override void Changed()
    {
        // The base sets its state before there is anything inside.
        if (_words is null) return;
        _words.Ink = State == PressState.Impossible ? Colours.Faint : IsOpen ? Colours.OnDark : Colours.Ink;
        if (_sign is not null) (_sign.IsGrey, _sign.Material) = (State == PressState.Impossible, State == PressState.Impossible ? Colours.Locked : IsOpen ? Colours.Edged : null);
        QueueRedraw();
    }

    private static StyleBoxFlat Flat(Color ground, Color line, int corner = 6)
    {
        StyleBoxFlat look = new() { BgColor = ground, BorderColor = line, AntiAliasing = true };
        look.SetBorderWidthAll(2);
        look.SetCornerRadiusAll(corner);
        return look;
    }
}
