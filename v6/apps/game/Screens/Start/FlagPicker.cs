using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>All patterns, or all emblems, one family at a time; each tile is dyed as the flag is now.</summary>
internal sealed partial class FlagPicker : Control
{
    private const int Columns = 7, Rows = 3;
    private const float Arrow = 42, Head = 40, Gap = 6;
    private readonly KitTools _kit;
    private readonly Seq<FlagSheet> _sheets;
    private readonly bool _isOfEmblems;
    private readonly Words _family = new("", TextSize.Plain, Weight.Bold) { GivesWay = true }, _which = new("", TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Right };
    private readonly List<FlagTile> _tiles = [];
    private FlagView? _flag;
    private int _open = -1;

    /// <param name="headWide">So much of the line above the tiles is its own.</param>
    /// <param name="picks">The name of a pattern's or an emblem's picture.</param>
    public FlagPicker(KitTools kit, Seq<FlagSheet> sheets, bool isOfEmblems, Vector2 size, float headWide, Action<string> picks)
    {
        (_kit, _sheets, _isOfEmblems, Size, MouseFilter) = (kit, sheets, isOfEmblems, size, MouseFilterEnum.Ignore);
        const float Number = 56;
        (_family.Position, _family.Size) = (new(Arrow + Gap, 0), new(headWide - Number, Head - 4));
        (_which.Position, _which.Size) = (new(Arrow + Gap + headWide - Number, 0), new(Number, Head - 4));
        AddChild(_family);
        AddChild(_which);
        float across = size.X - 2 * (Arrow + Gap), down = size.Y - Head, middle = Head + (down - Arrow) / 2;
        AddChild(new SignButton(kit, "arrow", Line.Of("start/family-before"), () => Turn(-1), Arrow) { Position = new(0, middle) });
        AddChild(new SignButton(kit, "arrow", Line.Of("start/family-next"), () => Turn(1), Arrow) { IsMirrored = true, Position = new(size.X - Arrow, middle) });
        Vector2 each = new((across - (Columns - 1) * Gap) / Columns, (down - (Rows - 1) * Gap) / Rows);
        for (int i = 0; i < Columns * Rows; i++)
        {
            int at = i;
            FlagTile tile = new(kit, isOfEmblems, () => picks(_sheets[_open].Parts[at].Key)) { Position = new(Arrow + Gap + i % Columns * (each.X + Gap), Head + i / Columns * (each.Y + Gap)), Size = each };
            _tiles.Add(tile);
            AddChild(tile);
        }
    }

    /// <param name="isOther">Dealt by the die: the family of what it dealt opens.</param>
    public void Show(FlagView flag, bool isOther)
    {
        _flag = flag;
        string picked = _isOfEmblems ? flag.Emblem : flag.Pattern;
        if (isOther || _open < 0) _open = _sheets.ToList().FindIndex(sheet => sheet.Parts.Any(part => part.Key == picked));
        FlagSheet open = _sheets[_open];
        (_family.Text, _which.Text) = (_kit.Book.Say(open.Family), $"{_open + 1}/{_sheets.Count}");
        for (int i = 0; i < _tiles.Count; i++)
        {
            _tiles[i].Visible = i < open.Parts.Count;
            if (i < open.Parts.Count) _tiles[i].Show(open.Parts[i], flag, open.Parts[i].Key == picked);
        }
    }

    private void Turn(int by)
    {
        _open = (_open + by + _sheets.Count) % _sheets.Count;
        Show(_flag!, isOther: false);
    }

    private sealed partial class FlagTile : Pressable
    {
        private readonly bool _isOfEmblem;
        private PictureBox? _picture;
        private FlagView? _flag;
        private bool _isPicked;

        public FlagTile(KitTools kit, bool isOfEmblem, Action does) : base(kit, does) => _isOfEmblem = isOfEmblem;

        protected override string PressSound => "toggle";

        public void Show(FlagPart part, FlagView flag, bool isPicked)
        {
            (_flag, _isPicked, Tip) = (flag, isPicked, new(part.Name));
            if (_picture is null)
            {
                float edge = _isOfEmblem ? 7 : 5;
                AddChild(_picture = new(Kit, KeyOf(part), fills: !_isOfEmblem) { Position = new(edge, edge), Size = Size - 2 * new Vector2(edge, edge) });
            }
            _picture.Key = KeyOf(part);
            _picture.SelfModulate = new(_isOfEmblem ? flag.EmblemColour : flag.Second);
            QueueRedraw();
        }

        public override void _Draw()
        {
            Rect2 box = new(Vector2.Zero, Size);
            DrawRect(box.Grow(-4), new(_flag!.Cloth));
            DrawRect(box.Grow(-4), Colours.Ink, false, 2);
            if (_isPicked) DrawRect(box.Grow(-1), Colours.Picked, false, 5);
            else if (State is PressState.Under or PressState.Pressed) DrawRect(box.Grow(-1), Colours.Card, false, 4);
            DrawFocus(box);
        }

        private string KeyOf(FlagPart part) => _isOfEmblem ? $"flag/emblems/{part.Key}" : $"flag/patterns/{part.Key}-flying";
    }
}
