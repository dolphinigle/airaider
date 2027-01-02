using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>The sheet of the Holiday Room (point 4167): its places with who has them, large, and what a vacation means.</summary>
internal sealed partial class HolidaySheet : InsideSheet
{
    private const float Head = 64, Facts = 62, Gap = 12, MostHigh = 374, Half = 6;
    private const int InARow = 2;
    private readonly KitTools _kit;
    private readonly Dictionary<GuestCard, (VacationPlaceView Place, GuestView Guest)> _cards = [];
    private HolidayView? _view, _laid;

    public HolidaySheet(KitTools kit)
    {
        (_kit, MouseFilter) = (kit, MouseFilterEnum.Ignore);
        Resized += () => { _laid = null; Lay(); };
    }

    /// <summary>Somebody is in hand who could take a place: each says that it can be had.</summary>
    public bool CanBeHad { set { foreach (GuestCard card in _cards.Keys) card.CanBeHad = value; } }

    public override void Show(InsideView view)
    {
        _view = view.Holiday;
        Lay();
    }

    /// <summary>Whose card it is at this point of the screen.</summary>
    public (VacationPlaceView Place, GuestView Guest)? At(Vector2 onScreen)
    {
        foreach ((GuestCard card, (VacationPlaceView, GuestView) of) in _cards) if (card.GetGlobalRect().HasPoint(onScreen)) return of;
        return null;
    }

    public Control? CardOf(Id<Units.Unit> unit) => _cards.FirstOrDefault(card => card.Value.Guest.Who.Unit == unit).Key;

    private void Lay()
    {
        if (Size.X <= 0 || _view is not { } view || _laid == view) return;
        _laid = view;
        foreach (Node old in GetChildren()) old.QueueFree();
        _cards.Clear();
        Put(new Icon(_kit, Signs.Is + "on-vacation", Line.Of("fort-page/inside/on-vacation")), new(0, 6, 54, 54));
        Put(new Words($"{view.Taken} / {view.Open}", TextSize.Title, Weight.Heavy), new(66, 0, 260, Head));
        float wide = (Size.X - 2 * Gap) / 3;
        foreach ((int at, (string sign, Line says)) in new (string, Line)[]
        {
            (Signs.Tabs + "comforts", Line.Of("fort-page/inside/uses-less", ("share", view.Saves))),
            (Signs.Numbers + "wages", Line.Of("fort-page/inside/wage-is-paid")),
            (Signs.Is + "held-back", Line.Of("fort-page/inside/cant-level")),
        }.Index()) Put(new ShortFact(_kit, sign, says), new(at * (wide + Gap), Head, wide, Facts));

        int rows = (view.Places.Count + InARow - 1) / InARow;
        float top = Head + Facts + Gap, each = (Size.X - Gap) / InARow, high = Math.Min(MostHigh, (Size.Y - top + Gap) / rows - Gap);
        foreach ((int at, VacationPlaceView place) in view.Places.Index()) LayPlace(place, new(at % InARow * (each + Gap), top + at / InARow * (high + Gap), each, high));
    }

    private void LayPlace(VacationPlaceView place, Rect2 where)
    {
        if (place.Guests.Count == 0)
        {
            Put(new OpenPlace(_kit, place.FromTier), where);
            return;
        }
        float half = (where.Size.X - Half) / 2;
        foreach ((int at, GuestView guest) in place.Guests.Index())
        {
            Rect2 own = guest.IsHalf ? new(where.Position + new Vector2(at * (half + Half), 0), half, where.Size.Y) : where;
            GuestCard card = new(_kit, guest, own.Size);
            _cards[card] = (place, guest);
            Put(card, own);
        }
        if (place.HasHalf) Put(new OpenPlace(_kit, null), new(where.Position + new Vector2(half + Half, 0), half, where.Size.Y));
    }

    private void Put(Control part, Rect2 where)
    {
        part.CustomMinimumSize = Vector2.Zero;
        AddChild(part);
        Lie(part, where);
    }

    /// <summary>A picture and two or three words on a small card.</summary>
    private sealed partial class ShortFact : Control
    {
        public ShortFact(KitTools kit, string sign, Line says)
        {
            MouseFilter = MouseFilterEnum.Ignore;
            Icon picture = new(kit, sign, null) { CustomMinimumSize = Vector2.Zero, Position = new(8, 9), Size = new(44, 44) };
            Words words = new(kit, says, TextSize.Plain, Weight.Heavy) { Wraps = true, Position = new(58, 0) };
            AddChild(picture);
            AddChild(words);
            Resized += () => words.Size = new(Size.X - 64, Size.Y);
        }

        public override void _Draw() => DrawStyleBox(Sheet.LookOf(SheetKind.Card), new(Vector2.Zero, Size));
    }

    /// <summary>Nobody has it, or it comes with a later tier.</summary>
    private sealed partial class OpenPlace : Control
    {
        public OpenPlace(KitTools kit, int? fromTier)
        {
            MouseFilter = MouseFilterEnum.Ignore;
            List<Control> parts = fromTier is { } tier
                ? [new TierBanner(tier, 54) { Size = new(54, 62) }, new Icon(kit, "states-of-things-and-buildings/locked", null) { CustomMinimumSize = Vector2.Zero, Size = new(64, 64) }]
                : [new Icon(kit, Signs.Is + "on-vacation", null) { CustomMinimumSize = Vector2.Zero, Size = new(96, 96), Modulate = Colors.White with { A = .55f } },
                    new Words(kit, Line.Of("fort-page/inside/vacation-free"), TextSize.Strong, Weight.Bold) { Ink = Colours.Faint, Align = HorizontalAlignment.Center, Size = new(140, 36) }];
            foreach (Control part in parts) AddChild(part);
            Resized += () =>
            {
                float y = (Size.Y - parts.Sum(part => part.Size.Y + 12) + 12) / 2;
                foreach (Control part in parts)
                {
                    part.Position = new((Size.X - part.Size.X) / 2, y);
                    y += part.Size.Y + 12;
                }
            };
        }

        public override void _Draw()
        {
            DrawRect(new Rect2(Vector2.Zero, Size).Grow(-2), Colours.Card with { A = .4f });
            Dashed.Draw(this, new Rect2(Vector2.Zero, Size).Grow(-2), Colours.Faint);
        }
    }
}

/// <summary>Somebody on vacation: as much of their splash as fits, who they are across its foot, and since when.</summary>
internal sealed partial class GuestCard : Control
{
    private const float Edge = 4, Band = 86, Shape = .75f, Top = .03f, Swap = 84;
    private readonly Color _rarity;
    private readonly SwapSign _swap;

    public GuestCard(KitTools kit, GuestView of, Vector2 size)
    {
        (_rarity, Size, MouseDefaultCursorShape) = (Colours.Rarity(of.Who.Star.Whole), size, CursorShape.PointingHand);
        this.Tells(kit, new(Line.Of("kit/name", ("name", of.Who.Name))));
        this.Meets(kit, of.Who.Unit);
        Vector2 room = size - new Vector2(2 * Edge, 2 * Edge);
        float aspect = room.X / room.Y, tall = Math.Min(1 - Top, Shape / aspect), wide = Math.Min(1, aspect / Shape);
        Put(new PictureBox(kit, $"people/{of.Who.Look}/splash", fills: true) { Part = new((1 - wide) / 2, Top, wide, tall) }, new(Edge, Edge, room.X, room.Y));
        Put(new ColorRect { Color = Colours.Shade with { A = .76f } }, new(Edge, size.Y - Edge - Band, room.X, Band));
        float left = of.IsHalf ? 46 : 60;
        Put(new LevelDisc(of.Who.Level) { Scale = Vector2.One * (of.IsHalf ? 1.1f : 1.4f) }, new(Edge + 4, size.Y - Edge - Band + (of.IsHalf ? 14 : 18), 34, 34));
        Put(new Words(of.Who.Name, of.IsHalf ? TextSize.Plain : TextSize.Heading, Weight.Heavy) { Ink = Colours.OnDark, GivesWay = true, Least = 12 }, new(Edge + left, size.Y - Edge - Band + 6, room.X - left - 6, 42));
        Put(new StarRow(of.Who.Star), new(Edge + left, size.Y - Edge - Band + 50, room.X - left - 6, of.IsHalf ? 18 : 24));

        Words weeks = new(of.Weeks == 0 ? kit.Book.Say(Line.Of("fort-page/inside/new-here")) : of.IsHalf ? $"{of.Weeks}" : kit.Book.Say(RecoveryBlock.WeeksOf(of.Weeks)), TextSize.Plain, Weight.Heavy);
        float since = Words.WidthOf(weeks.Text, TextSize.Plain, Weight.Heavy) + 52;
        Put(new Pill(kit, weeks), new(size.X - Edge - 5 - since, Edge + 5, since, 42));
        Put(_swap = new SwapSign { Visible = false }, new((size.X - Swap) / 2, size.Y * .38f - Swap / 2, Swap, Swap));
    }

    public bool CanBeHad
    {
        set
        {
            _swap.Visible = value;
            QueueRedraw();
        }
    }

    public override void _Draw()
    {
        if (_swap.Visible) DrawRect(new Rect2(Vector2.Zero, Size).Grow(4), Colours.Picked);
        DrawRect(new(Vector2.Zero, Size), _rarity.Lerp(Colours.Ink, .25f));
    }

    private void Put(Control part, Rect2 where)
    {
        part.CustomMinimumSize = Vector2.Zero;
        (part.Position, part.Size, part.MouseFilter) = (where.Position, where.Size, MouseFilterEnum.Ignore);
        AddChild(part);
    }

    private sealed partial class Pill : Control
    {
        private readonly StyleBoxFlat _look = Sheet.LookOf(SheetKind.Card);

        public Pill(KitTools kit, Words weeks)
        {
            _look.SetCornerRadiusAll(21);
            AddChild(new Icon(kit, "time/calendar", null) { CustomMinimumSize = Vector2.Zero, Position = new(5, 3), Size = new(36, 36) });
            AddChild(weeks);
            (weeks.Position, weeks.Size) = (new(43, 0), new(Words.WidthOf(weeks.Text, TextSize.Plain, Weight.Heavy) + 1, 42));
        }

        public override void _Draw() => DrawStyleBox(_look, new(Vector2.Zero, Size));
    }

    /// <summary>Two arrows, one each way: here somebody else can be put.</summary>
    private sealed partial class SwapSign : Control
    {
        public SwapSign() => TextureFilter = TextureFilterEnum.LinearWithMipmaps;

        public override void _Draw()
        {
            Vector2 middle = Size / 2;
            DrawCircle(middle, Size.X / 2, Colours.Ink, antialiased: true);
            DrawCircle(middle, Size.X / 2 - 3, Colours.Picked, antialiased: true);
            foreach (float side in new[] { 1f, -1f })
            {
                DrawSetTransform(middle + new Vector2(0, -13 * side), 0, new(side, 1));
                Drawn.Of("then").Stamp(this, new(-26, -14, 52, 28), Colours.Ink);
            }
            DrawSetTransform(Vector2.Zero);
        }
    }
}
