using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>The traits of the person they make, each with what it does and a can for taking it away, and below them the way to all there are.</summary>
internal sealed partial class PickedTraits
{
    /// <summary>Three of character, three of body, and one mood: more a person can't have.</summary>
    private const int Most = 7;
    private const float Gap = 4, From = 38, Room = 462, Highest = 80, Wide = 238;
    private readonly StartTools _tools;
    private readonly Control _all;
    private readonly PaintedSlot _choose;
    private readonly Dictionary<string, TraitSlip> _slips = [];

    /// <param name="on">282 by 552 in the painting.</param>
    public PickedTraits(StartTools tools, PaintedSheet on, Action chooses)
    {
        _tools = tools;
        on.Put(new Words(tools.Kit, Line.Of("start/traits"), TextSize.Strong, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center }, PaintedPage.At(0, -4, 230, 38));
        _all = on.Put(new Control { MouseFilter = Control.MouseFilterEnum.Ignore }, PaintedPage.At(-4, 0, Wide, 500));
        _all.AddChild(_choose = new(tools.Kit, Line.Of("start/choose-trait"), chooses));
    }

    public void Show(MakingView making, Gender gender)
    {
        TraitForSale[] has = [.. making.Traits.Where(trait => trait.IsPicked)];
        foreach (string gone in _slips.Keys.Except(has.Select(trait => trait.Mark.Key)).ToArray())
        {
            _slips[gone].QueueFree();
            _slips.Remove(gone);
        }
        float high = Math.Min(Highest, MathF.Floor(Room / Math.Min(has.Length + 1, Most)) - Gap);
        foreach ((int at, TraitForSale trait) in has.Index())
        {
            if (!_slips.TryGetValue(trait.Mark.Key, out TraitSlip? slip)) _all.AddChild(slip = _slips[trait.Mark.Key] = new(_tools));
            Place(slip, at);
            slip.Show(trait, gender);
        }
        _choose.Visible = has.Length < Most;
        Place(_choose, has.Length);

        void Place(Control what, int at)
        {
            Rect2 place = PaintedPage.At(0, From + at * (high + Gap), Wide, high);
            (what.Position, what.Size) = (place.Position, place.Size);
        }
    }

    private sealed partial class TraitSlip : Control
    {
        private const float Away = 36 * PaintedPage.Unit, Sign = 46, Edge = 14;
        private readonly Printing _print = new();
        private readonly Icon _sign;
        private readonly Words _name = new("", TextSize.Plain, Weight.Heavy) { IsSign = true, GivesWay = true, Least = 16 };
        private readonly PaintedSign _away;
        private TraitForSale? _of;

        public TraitSlip(StartTools tools)
        {
            Kit = tools.Kit;
            _sign = new(Kit, "buttons/do", null) { CustomMinimumSize = Vector2.Zero };
            _away = new(Kit, "trash", Line.Of("start/take-away"), () => tools.Does(_of!.Press));
            (MouseFilter, TextureFilter) = (MouseFilterEnum.Pass, TextureFilterEnum.LinearWithMipmaps);
            foreach (Control part in new Control[] { _print, _sign, _name, _away }) AddChild(part);
            MouseEntered += () => { if (_of is { } of) Kit.Tips.Show(Kit, TraitFacts.TipOf(of), this); };
            MouseExited += () => Kit.Tips.Hide(this);
            TreeExiting += () => Kit.Tips.Hide(this);
        }

        private KitTools Kit { get; }

        public void Show(TraitForSale trait, Gender gender)
        {
            const int Letters = 18;
            _of = trait;
            (_sign.Key, _name.Text) = ("icons/" + Signs.Of(trait.Mark, gender), Kit.Book.Say(trait.Mark.Name));
            (_sign.Position, _sign.Size) = (new(Edge, (Size.Y - Sign) / 2), new(Sign, Sign));
            (_away.Position, _away.Size) = (new(Size.X - Away - 9, (Size.Y - Away) / 2), new(Away, Away));
            float left = Edge + Sign + 8, room = _away.Position.X - left - 4;
            _print.Clear();
            (string Says, Color Ink)[] does = [.. trait.Does.Select(fact => TraitFacts.Short(Kit, fact))];
            float[] wide = [.. does.Select(one => Words.WidthOf(one.Says, TextSize.Small, Weight.Heavy) + 8)];
            // Beside each other if there is room, otherwise below each other.
            bool isOneLine = wide.Sum() <= room;
            int lines = does.Length == 0 ? 0 : isOneLine ? 1 : does.Length;
            const float Line = 21, NameHigh = 28;
            float top = (Size.Y - NameHigh - lines * Line) / 2, x = left;
            (_name.Position, _name.Size) = (new(left, top), new(room, NameHigh));
            for (int i = 0; i < does.Length; i++)
            {
                _print.Text(does[i].Says, new(x, top + NameHigh + (isOneLine ? 0 : i * Line), isOneLine ? wide[i] : room, Line), Letters, does[i].Ink, Weight.Heavy);
                if (isOneLine) x += wide[i];
            }
        }

        public override void _Draw() => PaintedFrames.Slip.Draw(this, new(Vector2.Zero, Size));
    }
}

/// <summary>An empty place where something is chosen.</summary>
internal sealed partial class PaintedSlot : Pressable
{
    private readonly Words _says;

    public PaintedSlot(KitTools kit, Line says, Action does) : base(kit, does)
    {
        TextureFilter = TextureFilterEnum.LinearWithMipmaps;
        AddChild(_says = new(kit, says, TextSize.Strong, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center, GivesWay = true, Ink = Colours.Low });
        this.LaysOut(() => _says.Size = Size);
    }

    public override void _Draw()
    {
        PaintedFrames.Empty.Draw(this, new(Vector2.Zero, Size), PaintedSign.LightOf(State));
        DrawFocus(new(Vector2.Zero, Size));
    }
}
