using System.Text.RegularExpressions;
using Godot;
using Misfits.Core;

namespace Misfits.Game.Kit.Pieces;

/// <summary>
/// Live text. Where a name is too long for its place it gets smaller, then breaks into lines; it is never cut. In a line of the book an icon can stand among
/// the words (point 4765): "10 [company-numbers/gold] at the Market".
/// </summary>
public sealed partial class Words : Control
{
    private const int Smallest = 13, MostWidths = 5000;
    private static readonly Dictionary<(string, TextSize, Weight, bool), float> Widths = [];
    private const float LeastBeforeBreaking = .72f;
    private readonly TextParagraph _set = new();
    private TextSize _size;
    private readonly Weight _weight;
    private string _text;
    private int _shown;
    private (string Text, int Size) _isSet;
    private float _needs;
    // The icons among the words, in their order, and the pieces of text round them.
    private readonly List<Icon> _icons = [];
    private string[] _between;

    /// <summary>Text that is already in the player's words: a name they typed, a number.</summary>
    public Words(string text, TextSize size = TextSize.Plain, Weight weight = Weight.Plain)
    {
        (_text, _between, _size, _weight, _shown) = (text, [text], size, weight, (int)size);
        MouseFilter = MouseFilterEnum.Ignore;
        Resized += Fit;
    }

    public Words(KitTools kit, Line line, TextSize size = TextSize.Plain, Weight weight = Weight.Plain) : this(kit.Book.Say(line), size, weight)
    {
        if (!_text.Contains('[', StringComparison.Ordinal)) return;
        string[] parts = IconInText().Split(_text);
        // Text and icon by turns. What is no icon of the game was meant as it stands there.
        if (parts.Length < 3 || parts.Where((_, at) => at % 2 == 1).Any(key => !kit.Pictures.Has("icons/" + key))) return;
        _between = [.. parts.Where((_, at) => at % 2 == 0)];
        foreach (string key in parts.Where((_, at) => at % 2 == 1))
        {
            Icon icon = new(kit, key, null) { CustomMinimumSize = Vector2.Zero };
            _icons.Add(icon);
            AddChild(icon);
        }
    }

    [GeneratedRegex(@"\[([a-z-]+/[a-z0-9-]+)\]")]
    private static partial Regex IconInText();

    public Color Ink { get; set { field = value; QueueRedraw(); } } = Colours.Ink;
    /// <summary>Soft light behind the letters, in the colour of the paper, where they lie over a woodcut (D-1103 point 2683).</summary>
    public Color? Glow { get; init; }
    public HorizontalAlignment Align { get; init; } = HorizontalAlignment.Left;
    /// <summary>Takes as many lines as it needs. Otherwise it wants one line and as much room as that needs.</summary>
    public bool Wraps { get; init; }
    /// <summary>In one line that may be shorter than the text: the text gives way, not what stands beside it.</summary>
    public bool GivesWay { get; init; }
    public bool IsSlanted { get; init; }
    /// <summary>A title, a sign, a big button: in the other font. Nothing one reads a sentence of.</summary>
    public bool IsSign { get; init; }
    /// <summary>How small the letters may get before a line is broken. None: not very small. For a name that has one line and no more.</summary>
    public int? Least { get; init; }
    /// <summary>How much of it is written already, 0 to 1, letter by letter. Its place is that of the whole text.</summary>
    public float Written { get; set { if (field != value) { field = value; QueueRedraw(); } } } = 1;

    /// <summary>How large it is where it has room.</summary>
    public TextSize Letters
    {
        get => _size;
        set
        {
            if (_size == value) return;
            _size = value;
            UpdateMinimumSize();
            Fit();
        }
    }

    public string Text
    {
        get => _text;
        set
        {
            if (_text == value) return;
            _text = value;
            _between = [value];
            foreach (Icon icon in _icons) icon.QueueFree();
            _icons.Clear();
            UpdateMinimumSize();
            Fit();
        }
    }

    public static float WidthOf(string text, TextSize size, Weight weight, bool isSign = false) => Widths.TryGetValue((text, size, weight, isSign), out float known) ? known
        : Remember((text, size, weight, isSign), MathF.Ceiling((isSign ? Type.Sign(weight) : Type.Of(weight)).GetStringSize(text, HorizontalAlignment.Left, -1, (int)size).X) + 1);

    private static float Remember((string, TextSize, Weight, bool) of, float width)
    {
        // The same words are asked for again and again; names and numbers come and go.
        if (Widths.Count > MostWidths) Widths.Clear();
        return Widths[of] = width;
    }

    /// <summary>How high all its lines are in a place so wide.</summary>
    public float HighAt(float wide)
    {
        Set((int)_size, wide);
        return MathF.Ceiling(_set.GetSize().Y);
    }

    public override Vector2 _GetMinimumSize()
    {
        float line = Writing.GetHeight((int)_size);
        if (!Wraps) return new(GivesWay ? 0 : _between.Sum(text => WidthOf(text, _size, _weight, IsSign)) + _icons.Count * SideOf((int)_size), Math.Max(line, _needs));
        Set((int)_size, Math.Max(Size.X, CustomMinimumSize.X));
        return new(0, Math.Max(line, _set.GetSize().Y));
    }

    private Font Writing => IsSign ? Type.Sign(_weight) : Type.Of(_weight, IsSlanted);

    public override void _Ready() => Fit();

    public override void _Draw()
    {
        float down = Wraps ? 0 : (Size.Y - _set.GetSize().Y) / 2;
        if (Glow is { } glow)
        {
            // Two, one over the other: the edge is soft.
            _set.DrawOutline(GetCanvasItem(), new(0, MathF.Max(0, down)), 16, glow with { A = .45f });
            _set.DrawOutline(GetCanvasItem(), new(0, MathF.Max(0, down)), 8, glow with { A = .9f });
        }
        if (Written >= 1) _set.Draw(GetCanvasItem(), new(0, MathF.Max(0, down)), Ink);
        else Write(MathF.Max(0, down));
    }

    private void Write(float down)
    {
        TextServer writing = TextServerManager.GetPrimaryInterface();
        int lines = _set.GetLineCount();
        float left = Written * Enumerable.Range(0, lines).Sum(line => _set.GetLineWidth(line));
        for (int line = 0; line < lines && left > 0; line++)
        {
            float wide = _set.GetLineWidth(line), at = FromLeft(wide);
            writing.ShapedTextDraw(_set.GetLineRid(line), GetCanvasItem(), new(at, down + _set.GetLineAscent(line)), 0, left, Ink);
            down += _set.GetLineSize(line).Y;
            left -= wide;
        }
    }

    private void Fit()
    {
        if (Size.X <= 0) return;
        if (Wraps) UpdateMinimumSize();
        _shown = (int)_size;
        Set(_shown, Size.X);
        if (!Wraps)
        {
            int least = Least ?? Math.Max(Smallest, (int)((int)_size * LeastBeforeBreaking));
            while (_shown > least && _set.GetLineCount() > 1) Set(--_shown, Size.X);
            // Two lines want more height; where there is none to be had, they get smaller still.
            if (_needs != (_needs = _set.GetLineCount() > 1 ? _set.GetSize().Y : 0)) UpdateMinimumSize();
            while (_shown > Smallest && _set.GetSize().Y > Size.Y + 1) Set(--_shown, Size.X);
        }
        PlaceIcons();
        QueueRedraw();
    }

    /// <summary>An icon is a little higher than the capitals beside it.</summary>
    private static float SideOf(int letters) => MathF.Round(letters * 1.3f);

    private void PlaceIcons()
    {
        if (_icons.Count == 0) return;
        float down = Wraps ? 0 : MathF.Max(0, (Size.Y - _set.GetSize().Y) / 2);
        for (int line = 0; line < _set.GetLineCount(); line++)
        {
            foreach (Variant at in _set.GetLineObjects(line))
            {
                Rect2 lies = _set.GetLineObjectRect(line, at);
                // Across it is told from where the line begins, and down from the letters' own line.
                _icons[at.AsInt32()].Position = new Vector2(FromLeft(_set.GetLineWidth(line)) + lies.Position.X, down + _set.GetLineAscent(line) + lies.Position.Y).Round();
                _icons[at.AsInt32()].Size = lies.Size;
            }
        }
    }

    private float FromLeft(float wide) => Align switch { HorizontalAlignment.Center => (Size.X - wide) / 2, HorizontalAlignment.Right => Size.X - wide, _ => 0 };

    /// <summary>Shaping the letters is the dear part, so another width alone only breaks the lines anew.</summary>
    private void Set(int size, float width)
    {
        _set.Width = width <= 0 ? -1 : width;
        if (_isSet == (_text, size)) return;
        _isSet = (_text, size);
        _set.Clear();
        _set.Alignment = Align;
        _set.BreakFlags = TextServer.LineBreakFlag.Mandatory | TextServer.LineBreakFlag.WordBound | TextServer.LineBreakFlag.Adaptive;
        foreach ((int at, string text) in _between.Index())
        {
            if (at > 0) _set.AddObject(at - 1, new(SideOf(size), SideOf(size)), InlineAlignment.Center);
            _set.AddString(text, Writing, size);
        }
    }
}
