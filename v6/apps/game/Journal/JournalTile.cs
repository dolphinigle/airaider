using Godot;
using Misfits.Fight;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Journal;

/// <summary>Something that was found, as a small picture. Pressed, it lies large on the right page.</summary>
internal sealed partial class JournalTile : Pressable
{
    private const float Edge = 5, NameHigh = 50, Mark = 34;
    private readonly bool _isPicked, _isNew;
    private readonly string? _name;

    /// <param name="picture">Its picture, or the woodcut "icons/…" that stands for it.</param>
    /// <param name="name">Written under it. None: the picture says enough.</param>
    public JournalTile(KitTools kit, string picture, bool isCut, string? name, Rank rank, bool isPicked, bool isNew, Vector2 size, Action picks) : base(kit, picks)
    {
        (_isPicked, _isNew, _name, Size) = (isPicked, isNew, name, size);
        float high = size.Y - 2 * Edge - (name is null ? 0 : NameHigh);
        AddChild(new PictureBox(kit, picture, fills: !isCut) { Position = new(Edge, Edge), Size = new(size.X - 2 * Edge, high) });
        if (name is not null) AddChild(new Words(name, TextSize.Small, Weight.Heavy) { GivesWay = true, Position = new(Edge + 3, Edge + high), Size = new(size.X - 2 * Edge - 6, NameHigh), Align = HorizontalAlignment.Center, Least = 16 });
        if (rank != Rank.Normal) AddChild(new Icon(kit, rank == Rank.Boss ? "quest-and-route/boss" : "quest-and-route/elite", null) { Position = new(size.X - Mark - 6, size.Y - Mark - 6), Size = new(Mark, Mark) });
    }

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        Framed.Card(this, box, State == PressState.Under ? Colours.PickedCard : Colours.Card, Colours.Ink);
        if (_isPicked) DrawRect(box.Grow(4), Colours.Stamp, false, 6, true);
        if (_isNew) DrawCircle(new(Size.X - 4, 4), 8, Colours.Stamp, antialiased: true);
        DrawFocus(box.Grow(5));
    }
}

/// <summary>A place for something that isn't found yet.</summary>
internal sealed partial class NotFound : Control
{
    private readonly Color _ink = Colours.Faint with { A = .75f };

    public NotFound(Vector2 size) => (Size, MouseFilter) = (size, MouseFilterEnum.Ignore);

    public override void _Draw()
    {
        Framed.Card(this, new(Vector2.Zero, Size), Colours.Paper, Colours.Faint);
        Font font = Type.Of(Weight.Heavy);
        int letters = (int)Math.Min(44, Size.Y * .5f);
        Vector2 size = font.GetStringSize("?", fontSize: letters);
        DrawString(font, new((Size.X - size.X) / 2, Size.Y / 2 + letters * .36f), "?", fontSize: letters, modulate: _ink);
    }
}
