using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Fort.Page.Goods;

/// <summary>A good on a card in the colour of its tier: picture, name, stock, the week's change and its mark. What can't be made yet is pale and has a lock.</summary>
internal sealed partial class GoodCard : Pressable
{
    private const int SmallestName = 15, LargestName = 23, Smallest = 13, LeastLetters = 9;
    private const int MostNames = 3000;
    private static readonly Dictionary<(string, int, float), (string[] Lines, int Letters)> Names = [];
    private readonly GoodCardView _card;
    private readonly int _letters;
    private readonly float _picture;
    private readonly string[] _name;
    private readonly int _nameLetters;

    public GoodCard(KitTools kit, GoodCardView card, Vector2 size, Action does) : base(kit, does)
    {
        (_card, CustomMinimumSize, Size) = (card, Vector2.Zero, size);
        _letters = LettersFor(size);
        _picture = size.Y - 10;
        Tip = card.IsLocked ? new(card.Good.Name, Line.Of("fort-page/goods/locked")) : GoodsRow.TipOf(card.Good);
        Put(new Icon(kit, "goods/" + card.Good.Good, null) { IsGrey = card.IsLocked }, new(6, 5, _picture, _picture));
        float x = _picture + 12;
        (_name, _nameLetters) = Set(kit.Book.Say(card.Good.Name), _letters, size.X - x - 7);
        if (card.IsLocked) Put(new Icon(kit, "states-of-things-and-buildings/locked", null), new(x, NumberLine - size.Y * .3f, size.Y * .36f, size.Y * .36f));
        else AddChild(new Marker(card.Good) { Scale = Vector2.One * Math.Clamp(size.Y / 60, .8f, 1.15f) });
    }

    public static int LettersFor(Vector2 size) => (int)Math.Max(SmallestName, Math.Min(LargestName, Math.Min(size.Y * .29f, size.X * .105f)));

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        bool isUnder = State is PressState.Under or PressState.Pressed;
        if (_card.IsLocked) Framed.Stitched(this, box, isUnder ? Colours.PickedCard : Colours.Sunk with { A = .5f }, Colours.Faint with { A = .7f });
        else Framed.Card(this, box, isUnder ? Colours.PickedCard : Colours.Card, Colours.Tier(_card.Tier));
        DrawFocus(box.Grow(-5));
        float x = _picture + 12;
        foreach ((int at, string words) in _name.Index())
            DrawString(Type.Of(Weight.Bold), new(x, NameLine + at * _nameLetters * Step), words, fontSize: _nameLetters, modulate: _card.IsLocked ? Colours.Faint : Colours.Ink);
        if (_card.IsLocked) return;
        float line = NumberLine;
        string stock = Numbers.Rounded(_card.Good.Stock);
        Font font = Type.Of(Weight.Heavy);
        int digits = Digits;
        DrawString(font, new(x, line), stock, fontSize: digits, modulate: _card.Good.IsOut ? Colours.Bad : Colours.Ink);
        if (_card.Good.Change == Amount.Zero) return;
        string change = Numbers.Change(_card.Good.Change);
        int small = Math.Max(Smallest, digits - 3);
        float wide = font.GetStringSize(change, fontSize: small).X;
        // Two large numbers side by side: the change goes a little smaller rather than over the stock.
        while (small > 11 && x + font.GetStringSize(stock, fontSize: digits).X + 4 > Size.X - wide - 7) wide = font.GetStringSize(change, fontSize: --small).X;
        DrawString(font, new(Size.X - wide - 7, line), change, fontSize: small, modulate: _card.Good.Change > Amount.Zero ? Colours.Good : Colours.Bad);
    }

    // Name and number together stand in the middle of the card, whether the name takes one line or two; measured by what is seen of the letters.
    private const float Above = .75f, Step = .94f;
    private int Digits => _name.Length > 1 ? Math.Min(_letters, Math.Max(Smallest, (int)(Size.Y - 2 * _nameLetters - 10))) : _letters;
    private float Seen => _nameLetters * (Above + (_name.Length - 1) * Step) + Digits * (_name.Length > 1 ? .98f : 1.15f);
    private float NameLine => (Size.Y - Seen) / 2 + _nameLetters * Above;
    private float NumberLine => (Size.Y + Seen) / 2;

    /// <summary>In one line, a little smaller if need be; otherwise in two at a blank; smaller still rather than cut.</summary>
    private static (string[] Lines, int Letters) Set(string name, int letters, float wide)
    {
        // Measuring letters is dear, and the same names come again in the same few sizes.
        if (Names.TryGetValue((name, letters, wide), out (string[], int) known)) return known;
        if (Names.Count > MostNames) Names.Clear();
        return Names[(name, letters, wide)] = Measured(name, letters, wide);
    }

    private static (string[] Lines, int Letters) Measured(string name, int letters, float wide)
    {
        for (int size = letters; size >= Math.Max(Smallest, letters * .8f); size--) if (Fits(name, size)) return ([name], size);
        string[][] ways = [.. Enumerable.Range(1, name.Length - 1).Where(at => name[at] == ' ').Select(at => new[] { name[..at], name[(at + 1)..] }).OrderBy(way => Math.Max(way[0].Length, way[1].Length)), [name]];
        for (int size = letters; size > LeastLetters; size--)
            if (ways.FirstOrDefault(way => way.All(line => Fits(line, size))) is { } fits) return (fits, size);
        return (ways[0], LeastLetters);

        bool Fits(string line, int size) => Type.Of(Weight.Bold).GetStringSize(line, fontSize: size).X <= wide;
    }

    private void Put(Control part, Rect2 where)
    {
        (part.CustomMinimumSize, part.MouseFilter) = (Vector2.Zero, MouseFilterEnum.Ignore);
        AddChild(part);
        (part.Position, part.Size) = (where.Position, where.Size);
    }

    /// <summary>Over the card's corner: out, short, or so few weeks left.</summary>
    private sealed partial class Marker : Control
    {
        private const int FewWeeks = 3;
        private readonly GoodView _good;

        public Marker(GoodView good) => (_good, MouseFilter) = (good, MouseFilterEnum.Ignore);

        public override void _Draw()
        {
            if (_good.IsOut) OnPaper.Out(this, new(6, 5));
            else if (_good.IsShort) OnPaper.Short(this, new(6, 5));
            else if (_good.Weeks is { } weeks && weeks < FewWeeks) OnPaper.Weeks(this, new(-6, -8), weeks);
        }
    }
}

/// <summary>The marks of a good in trouble, on paper.</summary>
internal static class OnPaper
{
    public static void Out(CanvasItem on, Vector2 middle)
    {
        Framed.Disc(on, middle, 11.5f, Colours.Card, Colours.Card);
        Drawn.Of("out").Stamp(on, new(middle - new Vector2(10.5f, 10.5f), 21, 21), Colours.Stamp);
    }

    public static void Short(CanvasItem on, Vector2 middle)
    {
        Framed.Disc(on, middle, 13, Colours.Card, Colours.Card);
        Drawn.Of("short").Stamp(on, new(middle - new Vector2(11, 11.5f), 22, 21), Colours.Low);
    }

    /// <summary>An hourglass and how many are left, on a small plate.</summary>
    public static void Weeks(CanvasItem on, Vector2 at, int weeks)
    {
        Drawn.Of("hourglass-plate").Print(on, new(at, 44, 23), new(Colours.Card, Colours.Low, default));
        on.DrawString(Type.Of(Weight.Heavy), at + new Vector2(23, 17), Numbers.Rounded(Amount.Of(weeks)), fontSize: 16, modulate: Colours.Ink);
    }
}
