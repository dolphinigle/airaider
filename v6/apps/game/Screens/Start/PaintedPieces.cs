using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Screens.Start;

/// <summary>The painted frames of the pages of a new company.</summary>
internal static class PaintedFrames
{
    private const float Unit = PaintedPage.Unit;
    public static readonly Bordered Sheet = new("company/sheet-skills", new(46, 46), new(26 * Unit, 26 * Unit));
    public static readonly Bordered Vine = new("company/sheet-attributes", new(76, 76), new(40 * Unit, 40 * Unit));
    public static readonly Bordered Board = new("company/board", new(120, 46), new(66 * Unit, 26 * Unit));
    public static readonly Bordered Gilt = new("company/frame-gilt", new(62, 62), new(24 * Unit, 24 * Unit));
    public static readonly Bordered Slip = new("company/trait-slip", new(44, 34), new(16 * Unit, 12 * Unit));
    public static readonly Bordered Empty = new("company/trait-empty", new(44, 34), new(16 * Unit, 12 * Unit));
}

/// <summary>A painted frame, and what stands inside it.</summary>
/// <param name="edge">So far from its sides what is inside begins, as it is measured in the painting.</param>
internal sealed partial class PaintedSheet(Bordered frame, Vector2 edge) : Control
{
    private readonly Control _inside = new() { MouseFilter = MouseFilterEnum.Ignore };

    public static PaintedSheet Plain() => new(PaintedFrames.Sheet, new(26, 26));

    /// <summary>The room inside it, as it is measured in the painting.</summary>
    public Vector2 Room => Size / PaintedPage.Unit - 2 * edge;

    public override void _Ready()
    {
        (MouseFilter, TextureFilter) = (MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);
        _inside.Position = edge * PaintedPage.Unit;
        AddChild(_inside);
    }

    public override void _Draw() => frame.Draw(this, new(Vector2.Zero, Size));

    /// <param name="at">Measured in the painting, from where the inside begins.</param>
    public T Put<T>(T what, Rect2 at) where T : Control
    {
        (what.CustomMinimumSize, what.Position, what.Size) = (Vector2.Zero, at.Position, at.Size);
        _inside.AddChild(what);
        return what;
    }

    public void Clear()
    {
        foreach (Node old in _inside.GetChildren()) old.QueueFree();
    }
}

/// <summary>One of the interface's painted pieces, stretched to its place.</summary>
internal sealed partial class PaintedPiece(string piece) : Control
{
    public override void _Ready() => (MouseFilter, TextureFilter) = (MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);
    public override void _Draw() => DrawTextureRect(Printed.Of(piece), new(Vector2.Zero, Size), false);
}

/// <summary>A splash in its gilt frame.</summary>
internal sealed partial class GiltPicture : Control
{
    private const float Rim = 14 * PaintedPage.Unit;
    private readonly PictureBox _picture;

    /// <param name="idFromLeft">Something lies over its corner.</param>
    public GiltPicture(KitTools kit, string key, float idFromLeft = 0)
    {
        (MouseFilter, TextureFilter) = (MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);
        AddChild(_picture = new(kit, key, fills: true) { IdFromLeft = idFromLeft });
        this.LaysOut(() => (_picture.Position, _picture.Size) = (new(Rim, Rim), Size - 2 * new Vector2(Rim, Rim)));
    }

    public string Key { set => _picture.Key = value; }

    public override void _Draw() => PaintedFrames.Gilt.Draw(this, new(Vector2.Zero, Size));
}

/// <summary>A painted board with live words on it.</summary>
internal sealed partial class PaintedButton : Pressable
{
    private readonly Words _words;

    /// <param name="piece">Of the printed pieces in company/.</param>
    public PaintedButton(KitTools kit, Line says, string piece, TextSize letters, Color ink, Action does) : base(kit, does)
    {
        (Piece, TextureFilter) = ("company/" + piece, TextureFilterEnum.LinearWithMipmaps);
        AddChild(_words = new(kit, says, letters, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center, GivesWay = true, Ink = ink, UseParentMaterial = true });
        this.LaysOut(Changed);
    }

    public static PaintedButton Main(KitTools kit, Line says, Action does, TextSize letters = TextSize.Title) => new(kit, says, "button-main", letters, Colours.OnDark, does);
    public static PaintedButton Small(KitTools kit, Line says, Action does, TextSize letters = TextSize.Plain) => new(kit, says, "cream-button", letters, Colours.Ink, does);

    /// <summary>What it is painted on.</summary>
    internal string Piece { get; private set; }

    /// <summary>A tab: the one that is open.</summary>
    public bool IsOn
    {
        set
        {
            (Piece, _words.Ink) = value ? ("company/button-main", Colours.OnDark) : ("company/cream-button", Colours.Ink);
            QueueRedraw();
        }
    }

    protected override string PressSound => "confirm";

    public override void _Draw()
    {
        DrawTextureRect(Printed.Of(Piece), new(0, Down, Size), false, PaintedSign.LightOf(State));
        DrawFocus(new(0, Down, Size));
    }

    protected override void Changed()
    {
        base.Changed();
        Material = State == PressState.Impossible ? Colours.Locked : null;
        // The base sets its state before there is anything inside.
        if (_words is not null) (_words.Position, _words.Size) = (new(Size.X * .08f, Down), new(Size.X * .84f, Size.Y));
    }

    private float Down => State == PressState.Pressed ? 2 : 0;
}

/// <summary>A painted piece that is pressed: an arrow, the trash can, a die.</summary>
internal sealed partial class PaintedSign : Pressable
{
    private readonly string _piece;

    public PaintedSign(KitTools kit, string piece, Line name, Action does) : base(kit, does) => (_piece, Tip, TextureFilter) = ("company/" + piece, new(name), TextureFilterEnum.LinearWithMipmaps);

    public static PaintedSign Before(KitTools kit, Line name, Action does) => new(kit, "arrow", name, does) { Turned = Mathf.Pi };
    public static PaintedSign Next(KitTools kit, Line name, Action does) => new(kit, "arrow", name, does);

    /// <summary>So far round: the arrow is painted pointing to the right.</summary>
    public float Turned { get; init; }

    public static Color LightOf(PressState state) => state switch { PressState.Under => new(1.12f, 1.12f, 1.12f), PressState.Pressed => new(.9f, .9f, .9f), _ => Colors.White };

    public override void _Draw()
    {
        DrawSetTransform(Size / 2, Turned);
        DrawTextureRect(Printed.Of(_piece), new(-Size / 2, Size), false, State == PressState.Impossible ? new(1, 1, 1, .35f) : LightOf(State));
        DrawSetTransform(Vector2.Zero);
        DrawFocus(new(Vector2.Zero, Size));
    }
}

/// <summary>A plain − or +.</summary>
internal sealed partial class StepSign : Pressable
{
    private readonly bool _isMore;

    public StepSign(KitTools kit, bool isMore, Line name, Action does) : base(kit, does) => (_isMore, Tip) = (isMore, new(name));

    public bool IsMore => _isMore;

    public override void _Draw()
    {
        const float Long = .26f, Thick = .105f;
        Color ink = State switch { PressState.Impossible => Colours.Ink with { A = .35f }, PressState.Under => Colours.Bad, _ => Colours.Ink };
        Vector2 middle = Size / 2;
        float half = Math.Min(Size.X, Size.Y), reach = half * Long, thick = half * Thick;
        DrawRect(new(middle - new Vector2(reach, thick / 2), 2 * reach, thick), ink);
        if (_isMore) DrawRect(new(middle - new Vector2(thick / 2, reach), thick, 2 * reach), ink);
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-4));
    }
}

/// <summary>A woodcut in a small painted frame that is on or off: a gender, a race.</summary>
internal sealed partial class FramedSign : Pressable
{
    private readonly Icon _icon;

    public FramedSign(KitTools kit, string icon, Action does) : base(kit, does)
    {
        TextureFilter = TextureFilterEnum.LinearWithMipmaps;
        AddChild(_icon = new(kit, icon, null) { CustomMinimumSize = Vector2.Zero });
        this.LaysOut(() =>
        {
            float side = Size.X * .74f;
            (_icon.Position, _icon.Size) = (new((Size.X - side) / 2, (Size.Y - side) / 2), new(side, side));
        });
    }

    public bool IsOn { get; set { if (field != value) { field = value; QueueRedraw(); } } }

    protected override string PressSound => "toggle";

    public override void _Draw()
    {
        DrawRect(new(Size * new Vector2(.1f, .1f), Size * new Vector2(.8f, .81f)), IsOn ? Colours.PickedCard : Colours.Card);
        DrawTextureRect(Printed.Of(IsOn ? "company/head-frame-picked" : State is PressState.Under or PressState.Pressed ? "company/head-frame-hover" : "company/head-frame"), new(Vector2.Zero, Size), false);
        DrawFocus(new(Vector2.Zero, Size));
    }
}
