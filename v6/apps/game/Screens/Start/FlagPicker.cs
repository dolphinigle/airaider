using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>All patterns, or all emblems, a sheet of them at a time, with arrows up and down beside them. The patterns are dyed as the flag is now.</summary>
internal sealed partial class FlagPicker
{
    private const int Columns = 7, Rows = 3, OnASheet = Columns * Rows;
    private readonly KitTools _kit;
    private readonly FlagPart[] _all;
    private readonly bool _isOfEmblems;
    private readonly List<FlagTile> _tiles = [];
    private readonly Words _which = new("", TextSize.Plain, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center };
    private FlagView? _flag;
    private int _sheet = -1;

    /// <param name="picks">The name of a pattern's or an emblem's picture.</param>
    public FlagPicker(KitTools kit, Seq<FlagSheet> sheets, bool isOfEmblems, Action<string> picks)
    {
        (_kit, _isOfEmblems, _all) = (kit, isOfEmblems, [.. sheets.SelectMany(sheet => sheet.Parts.AsEnumerable())]);
        for (int i = 0; i < OnASheet; i++)
        {
            int at = i;
            _tiles.Add(new(kit, isOfEmblems, () => picks(_all[_sheet * OnASheet + at].Key)));
            Tiles.AddChild(_tiles[^1]);
        }
    }

    public Control Tiles { get; } = new() { MouseFilter = Control.MouseFilterEnum.Ignore };
    public Control Turns { get; } = new() { MouseFilter = Control.MouseFilterEnum.Ignore };

    private int Sheets => (_all.Length + OnASheet - 1) / OnASheet;

    public void LayOut(Vector2 tiles, Vector2 turns)
    {
        const float Gap = 7;
        Vector2 each = (tiles - new Vector2(Columns - 1, Rows - 1) * Gap) / new Vector2(Columns, Rows);
        foreach ((int at, FlagTile tile) in _tiles.Index()) (tile.Position, tile.Size) = (new Vector2(at % Columns, at / Columns) * (each + new Vector2(Gap, Gap)), each);
        Vector2 arrow = new(turns.X, turns.X);
        Turns.AddChild(new PaintedSign(_kit, "arrow", Line.Of("start/family-before"), () => Turn(-1)) { Turned = -Mathf.Pi / 2, Size = arrow });
        Turns.AddChild(new PaintedSign(_kit, "arrow", Line.Of("start/family-next"), () => Turn(1)) { Turned = Mathf.Pi / 2, Size = arrow, Position = new(0, turns.Y - arrow.Y) });
        (_which.Position, _which.Size) = (new(-10, turns.Y / 2 - 16), new(turns.X + 20, 32));
        Turns.AddChild(_which);
    }

    /// <param name="isOther">Dealt by the die: the sheet with what it dealt opens.</param>
    public void Show(FlagView flag, bool isOther)
    {
        _flag = flag;
        string picked = _isOfEmblems ? flag.Emblem : flag.Pattern;
        if (isOther || _sheet < 0) _sheet = Math.Max(0, Array.FindIndex(_all, part => part.Key == picked)) / OnASheet;
        _which.Text = $"{_sheet + 1}/{Sheets}";
        foreach ((int at, FlagTile tile) in _tiles.Index())
        {
            FlagPart? part = _all.ElementAtOrDefault(_sheet * OnASheet + at);
            tile.Visible = part is not null;
            if (part is not null) tile.Show(part, flag, part.Key == picked);
        }
    }

    private void Turn(int by)
    {
        _sheet = (_sheet + by + Sheets) % Sheets;
        Show(_flag!, isOther: false);
    }

    private sealed partial class FlagTile(KitTools kit, bool isOfEmblem, Action does) : Pressable(kit, does)
    {
        private PictureBox? _picture;
        private FlagView? _flag;
        private bool _isPicked;

        protected override string PressSound => "toggle";

        public void Show(FlagPart part, FlagView flag, bool isPicked)
        {
            (_flag, _isPicked, Tip) = (flag, isPicked, new(part.Name));
            string key = isOfEmblem ? $"flag/emblems/{part.Key}" : $"flag/patterns/{part.Key}-flying";
            if (_picture is null)
            {
                float edge = isOfEmblem ? 6 : 3;
                AddChild(_picture = new(Kit, key, fills: !isOfEmblem) { Position = new(edge, edge), Size = Size - 2 * new Vector2(edge, edge) });
            }
            _picture.Key = key;
            if (!isOfEmblem) _picture.SelfModulate = new(flag.Second);
            QueueRedraw();
        }

        public override void _Draw()
        {
            Rect2 box = new(Vector2.Zero, Size);
            bool isUnder = State is PressState.Under or PressState.Pressed;
            if (_isPicked) DrawRect(box.Grow(4), Colours.Picked);
            DrawRect(box, _isPicked ? Colours.Ink : isUnder ? Colours.Lit : isOfEmblem ? Colours.Low : Colours.Ink);
            DrawRect(box.Grow(-3), isOfEmblem ? _isPicked ? Colours.PickedCard : Colours.Card : new(_flag!.Cloth));
            DrawFocus(box);
        }
    }
}
