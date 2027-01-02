using Godot;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort;
using Misfits.Game.Fort.Page;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fame;

/// <summary>The carved panel of the gallery: how much Prestige there is, which buildings give it, which use it, and how much is free. A building leads inside it.</summary>
internal sealed partial class PrestigeSide : Control
{
    private const float HeadHigh = 88, EarnHigh = 68, UseHigh = 82, Gap = 10, LineHigh = 46, FreeHigh = 66;
    private const int InARow = 3;
    private readonly KitTools _kit;
    private readonly RoomPictures _rooms;
    private readonly Action<Key<BuildingKind>> _inside;

    public PrestigeSide(KitTools kit, Action<Key<BuildingKind>> inside) => (_kit, _rooms, _inside, MouseFilter) = (kit, new(kit.Tables), inside, MouseFilterEnum.Ignore);

    public void Show(PrestigePageView view, Amount change, Key<Season> season)
    {
        foreach (Node old in GetChildren()) old.QueueFree();
        int lines = (view.Used.Count + InARow - 1) / InARow;
        // With every building there is, all rows get lower together.
        float wanted = view.Earned.Count * (EarnHigh + Gap) + lines * (UseHigh + Gap), room = Size.Y - HeadHigh - LineHigh - FreeHigh - 3 * Gap, part = Math.Min(1, room / Math.Max(1, wanted)), y = HeadHigh + Gap;
        LayHead(view.Held, change);
        foreach (PrestigeThere one in view.Earned)
        {
            Lay(new Place(_kit, one, KeyOf(one), "+" + Numbers.Rounded(one.HowMuch), hasName: true, _inside), new(0, y, Size.X, EarnHigh * part));
            y += (EarnHigh + Gap) * part;
        }
        y += Gap;
        LaySum(view.InUse, Line.Of("prestige/in-use"), y, TextSize.Heading, Colours.OnDark);
        y += LineHigh;
        float wide = (Size.X - (InARow - 1) * Gap) / InARow;
        foreach ((int at, PrestigeThere one) in view.Used.Index())
            Lay(new Place(_kit, one, KeyOf(one), Numbers.Rounded(one.HowMuch), hasName: false, _inside), new(at % InARow * (wide + Gap), y + at / InARow * (UseHigh + Gap) * part, wide, UseHigh * part));
        Lay(new Icon(_kit, Signs.Numbers + "prestige", null) { CustomMinimumSize = Vector2.Zero }, new(0, Size.Y - FreeHigh + 6, 48, 48));
        LaySum(view.Free, Line.Of("prestige/free"), Size.Y - FreeHigh, TextSize.Title, view.Free < Amount.Zero ? Colours.BadOnDark : Colours.OnDark, 58);

        string KeyOf(PrestigeThere one) => _rooms.Of(one.Building, one.Tier, isBelow: false, season).Key;
    }

    public override void _Draw()
    {
        foreach (float y in new[] { Size.Y - FreeHigh - Gap / 2 }) DrawLine(new(0, y), new(Size.X, y), Colours.TabLine, 2);
    }

    private void LayHead(Amount held, Amount change)
    {
        Lay(new Icon(_kit, Signs.Numbers + "prestige", Line.Of("prestige/held")) { CustomMinimumSize = Vector2.Zero }, new(0, 4, 80, 80));
        HBoxContainer row = new() { MouseFilter = MouseFilterEnum.Ignore };
        row.AddThemeConstantOverride("separation", 12);
        string says = Numbers.Rounded(held);
        row.AddChild(new Words(says, says.Length > 3 ? TextSize.Key : TextSize.Masthead, Weight.Heavy) { Ink = Colours.OnDark });
        if (BarThing.Change(change) is { } moved) row.AddChild(moved);
        Lay(row, new(92, 0, Size.X - 92, HeadHigh));
    }

    private void LaySum(Amount much, Line says, float y, TextSize size, Color ink, float left = 0)
    {
        float high = size == TextSize.Title ? FreeHigh - 6 : LineHigh - 6;
        Lay(new Words(Numbers.Rounded(much), size, Weight.Heavy) { Ink = ink }, new(left, y, Size.X / 2, high));
        Lay(new Words(_kit, says, TextSize.Plain, Weight.Bold) { Ink = Colours.OnDark, Align = HorizontalAlignment.Right }, new(Size.X / 2, y, Size.X / 2, high));
    }

    private void Lay(Control part, Rect2 where)
    {
        (part.Position, part.Size) = (where.Position, where.Size);
        AddChild(part);
    }

    /// <summary>A building by its room, with a number on it.</summary>
    private sealed partial class Place : Pressable
    {
        private static readonly GradientTexture2D AcrossIt = Shading(new(1, 0)), DownIt = Shading(new(0, 1));
        private readonly bool _hasName;
        private readonly Veil _veil;

        public Place(KitTools kit, PrestigeThere of, string room, string number, bool hasName, Action<Key<BuildingKind>> inside) : base(kit, () => inside(of.Building))
        {
            (_hasName, ClipContents) = (hasName, true);
            Tip = new(of.Name);
            AddChild(Full(new PictureBox(kit, room, fills: true)));
            AddChild(Full(_veil = new(hasName ? AcrossIt : DownIt)));
            if (hasName) AddChild(Full(new Words(kit, of.Name, TextSize.Plain, Weight.Bold) { Ink = Colours.OnDark, GivesWay = true }, 12, 92));
            AddChild(Full(new Words(number, hasName ? TextSize.Strong : TextSize.Plain, Weight.Heavy) { Ink = Colours.OnDark, Align = HorizontalAlignment.Right }, 12, 10));
        }

        protected override void Changed()
        {
            base.Changed();
            _veil?.Modulate = State == PressState.Under ? new(1, 1, 1, .7f) : Colors.White;
        }

        private static Control Full(Control part, float left = 0, float right = 0)
        {
            part.SetAnchorsPreset(LayoutPreset.FullRect);
            (part.OffsetLeft, part.OffsetRight) = (left, -right);
            return part;
        }

        private static GradientTexture2D Shading(Vector2 to) => new()
        {
            Width = 32,
            Height = 32,
            FillFrom = Vector2.Zero,
            FillTo = to,
            Gradient = new() { Offsets = [0, 1], Colors = [Colours.Plate with { A = .35f }, Colours.Plate with { A = .95f }] },
        };

        /// <summary>So that the words can be read, and the thin edge.</summary>
        private sealed partial class Veil : Control
        {
            private readonly Texture2D _shade;

            public Veil(Texture2D shade) => (_shade, MouseFilter) = (shade, MouseFilterEnum.Ignore);

            public override void _Draw()
            {
                Rect2 all = new(Vector2.Zero, Size);
                DrawTextureRect(_shade, all, false);
                DrawRect(all.Grow(-1), Colours.TabLine, false, 2);
            }
        }
    }
}
