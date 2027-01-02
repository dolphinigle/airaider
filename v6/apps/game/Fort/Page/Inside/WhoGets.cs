using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>Who gets one good, over the plates: everybody, nobody, or each face by a press; then also whether whoever joins gets it.</summary>
internal sealed partial class WhoGets : Control
{
    private const float Edge = 12, Head = 62, Choices = 60;
    private static readonly Vector2 Face = new(96, 124);
    private readonly KitTools _kit;
    private readonly Action<Command> _does;
    private readonly Action _closes;
    private (ServingView View, string Spirits, Amount Gives)? _shown;
    private int _first;

    public WhoGets(KitTools kit, Action<Command> does, Action closes) => (_kit, _does, _closes, MouseFilter) = (kit, does, closes, MouseFilterEnum.Stop);

    public void Show(ServingView view, string spirits, Amount gives)
    {
        if (_shown == (view, spirits, gives)) return;
        if (_shown?.View.Name != view.Name) _first = 0;
        _shown = (view, spirits, gives);
        Lay();
    }

    public override void _Draw()
    {
        DrawRect(new(Vector2.Zero, Size), Colours.Paper);
        DrawRect(new Rect2(Vector2.Zero, Size).Grow(-2), Colours.Ink, false, 3);
    }

    private void Lay()
    {
        foreach (Node old in GetChildren()) old.QueueFree();
        if (_shown is not var (view, spirits, gives)) return;
        Put(new SignButton(_kit, "arrow", Line.Of("kit/back"), _closes, 44), new(Edge, 9, 44, 44));
        if (view.Good is { } good) Put(new Icon(_kit, "goods/" + good.Key, good.Name), new(Edge + 54, 6, 50, 50));
        float left = view.Good is null ? Edge + 56 : Edge + 112;
        Put(new Words(_kit, view.Name, TextSize.Heading, Weight.Heavy) { IsSign = true, GivesWay = true }, new(left, 6, Size.X - left - 150, 50));
        Put(new Icon(_kit, spirits, null), new(Size.X - 138, 12, 38, 38));
        Put(new Words(Numbers.Change(gives), TextSize.Strong, Weight.Heavy) { Ink = Colours.Good }, new(Size.X - 96, 8, 90, 46));

        float y = Head;
        if (view.Rule is { } rule)
        {
            HBoxContainer row = new();
            row.AddThemeConstantOverride("separation", 8);
            row.AddChild(Choice(Line.Of("fort-page/inside/everyone"), "buttons/everyone", rule.IsForAll, rule.ToAll));
            row.AddChild(Choice(Line.Of("fort-page/inside/nobody"), "buttons/take-off", rule.IsForNobody, rule.ToNobody));
            if (rule is { NewcomersToo: { } too, Newcomers: { } newcomers })
            {
                row.AddChild(new Control { SizeFlagsHorizontal = SizeFlags.ExpandFill, MouseFilter = MouseFilterEnum.Ignore });
                row.AddChild(new Icon(_kit, "buttons/new-recruits-too", Line.Of("fort-page/inside/newcomers")) { CustomMinimumSize = new(40, 40) });
                row.AddChild(new Kit.Pieces.Switch(_kit, too, _ => _does(newcomers)) { Tip = new(Line.Of("fort-page/inside/newcomers")), SizeFlagsVertical = SizeFlags.ShrinkCenter });
            }
            Put(row, new(Edge, y, Size.X - 2 * Edge, Choices - 10));
            y += Choices;
        }
        Paged.Lay(_kit, this, view.Who.Count, Face, new(Edge, y, Size.X - 2 * Edge, Size.Y - y - Edge), _first, Turn, at => new FaceTick(_kit, view.Who[at], () => _does(view.Who[at].Does)));
    }

    private WordButton Choice(Line says, string icon, bool isOn, Command does) => new(_kit, says, () => { if (!isOn) _does(does); }, isOn ? Deed.Main : Deed.Plain, ButtonSize.Small, icon);

    private void Turn(int first)
    {
        _first = first;
        Lay();
    }

    private void Put(Control part, Rect2 where)
    {
        if (part is not BoxContainer) part.CustomMinimumSize = Vector2.Zero;
        AddChild(part);
        (part.Position, part.Size) = (where.Position, where.Size);
    }

    /// <summary>A face that gets it, or doesn't. Where each has a wish of their own, it lies at the corner.</summary>
    private sealed partial class FaceTick : Pressable
    {
        private readonly ServedView _one;
        private readonly Texture2D _paper;

        public FaceTick(KitTools kit, ServedView one, Action does) : base(kit, does)
        {
            (_one, _paper, TextureFilter) = (one, UnitCard.PaperOf(one.Who.Star), TextureFilterEnum.LinearWithMipmaps);
            Line name = Line.Of("kit/name", ("name", one.Who.Name));
            Tip = new(name, one.Wish?.Name);
            this.Meets(kit, one.Who.Unit);
            if (one.IsKept) WhyNot = [Line.Of("fort-page/inside/last-of-it")];
            FaceBox face = new(kit, one.Who.Unit, one.Who.Look) { Position = new(7, 6), Size = new(Face.X - 14, Face.Y - 36), Material = one.Gets ? null : Colours.Locked };
            AddChild(face);
            AddChild(new Words(one.Who.Name, TextSize.Small, Weight.Bold) { Align = HorizontalAlignment.Center, GivesWay = true, Ink = one.Gets ? Colours.Ink : Colours.Faint, Position = new(5, Face.Y - 30), Size = new(Face.X - 10, 24) });
            if (one.Wish is { } wish) AddChild(new Icon(kit, "goods/" + wish.Key, null) { CustomMinimumSize = Vector2.Zero, Position = new(Face.X - 46, Face.Y - 72), Size = new(42, 42), IsGrey = one.IsOut });
            if (one.Gets) AddChild(new Ticked(one.IsKept ? Colours.Faint : Colours.Good) { Position = new(2, 2), Size = new(30, 30) });
        }

        protected override string PressSound => "toggle";

        public override void _Draw()
        {
            Rect2 box = new(Vector2.Zero, Size);
            DrawTextureRect(_paper, box, false);
            if (_one.IsOut) Dashed.Draw(this, box.Grow(-2), Colours.Bad);
            if (State is PressState.Under or PressState.Pressed) DrawRect(box, Colours.Picked, false, 3);
            DrawFocus(box.Grow(-4));
        }
    }

    private sealed partial class Ticked : Control
    {
        private readonly Color _ink;

        public Ticked(Color ink) => (_ink, MouseFilter) = (ink, MouseFilterEnum.Ignore);

        public override void _Draw()
        {
            Framed.Disc(this, Size / 2, Size.X / 2, Colours.Card, Colours.Card);
            Drawn.Of("done").Stamp(this, new Rect2(Vector2.Zero, Size).Grow(-1), _ink);
        }
    }
}
