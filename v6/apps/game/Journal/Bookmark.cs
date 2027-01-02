using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Journal;

/// <summary>A chapter's bookmark at the book's left edge. The open one is red and longer.</summary>
internal sealed partial class Bookmark : Pressable
{
    public const float High = 74;
    private const float Sign = 46, SignAt = 44, Gap = 10, LongRest = 236, LongOpen = 288, CountSide = 15;
    private static readonly string[] Papers = ["journal/paper-1", "journal/paper-2", "journal/paper-3"];
    private readonly PictureBox _paper;
    private readonly Icon _sign;
    private readonly Words _name;
    private readonly int _which;

    /// <param name="which">Its place among all: they aren't all of one paper, and don't stick out alike.</param>
    public Bookmark(KitTools kit, int which, string sign, Line name, Action opens) : base(kit, opens)
    {
        _which = which;
        AddChild(_paper = new(kit, Papers[which % Papers.Length], fills: true) { ShowBehindParent = true });
        AddChild(_sign = new(kit, sign, null) { Position = new(SignAt, (High - Sign) / 2), Size = new(Sign, Sign) });
        AddChild(_name = new(kit, name, TextSize.Strong, Weight.Heavy) { Position = new(SignAt + Sign + Gap, 0), GivesWay = true });
        IsOpen = false;
    }

    public bool IsOpen
    {
        get;
        set
        {
            field = value;
            (Size, Position) = (new(value ? LongOpen : LongRest, High), new(value ? 2 : 6 + _which * 7 % 12, Position.Y));
            (_paper.Key, _paper.Size) = (value ? "journal/open" : Papers[_which % Papers.Length], Size);
            (_name.Size, _name.Ink) = (new(LongRest - _name.Position.X - 12, High), value ? Colours.OnDark : Colours.Ink);
            QueueRedraw();
        }
    }

    /// <summary>So many things in it the player hasn't looked at.</summary>
    public int New { get; set { field = value; QueueRedraw(); } }

    /// <summary>Its building doesn't stand.</summary>
    public bool IsLocked { get; set { field = value; _sign.IsGrey = value; _paper.Modulate = value ? new(.78f, .74f, .68f) : Colors.White; } }

    public override void _Draw()
    {
        _paper.SelfModulate = State == PressState.Under ? new(1.1f, 1.1f, 1.1f) : Colors.White;
        if (New > 0) Framed.Count(this, new(Size.X - CountSide - 4, CountSide + 2), CountSide, Colours.Stamp, Colours.Card);
        if (New > 0) Number();
        DrawFocus(new(Vector2.Zero, Size));
    }

    private void Number()
    {
        string many = New > 99 ? "99" : $"{New}";
        Font font = Type.Of(Weight.Bold);
        const int Letters = 16;
        Vector2 size = font.GetStringSize(many, fontSize: Letters);
        DrawString(font, new(Size.X - CountSide - 4 - size.X / 2, CountSide + 2 + Letters * .36f), many, fontSize: Letters, modulate: Colours.OnDark);
    }
}
