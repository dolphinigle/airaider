using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Stock;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Fort.Page.Stall;

/// <summary>
/// A good the Market sells, on both of its parts: its picture, its name, what there is of what the week needs, and how pressing it is. A press picks it; once it
/// is picked it says how many, and takes more or fewer.
/// </summary>
internal sealed partial class WareCard : Pressable
{
    private const float In = 8, Gap = 9, LargestPicture = 92, NameShare = .5f, Quiet = .42f;
    private const int LeastLetters = 12;
    private readonly WareView _ware;
    private readonly Picks _picks;
    private readonly Icon _picture;
    private readonly Words _name;
    private readonly Control? _gold;
    private readonly int _letters;
    private readonly bool _isQuiet;
    private PickedRow? _row;
    private int _picked;

    /// <param name="letters">How large its name is, if it fits.</param>
    /// <param name="hasPrice">What it costs stands on it. Else the whole tier says it.</param>
    /// <param name="isQuiet">Its tier is switched off: it stands back a little, and can be picked all the same.</param>
    public WareCard(KitTools kit, WareView ware, Picks picks, Vector2 size, int letters, bool hasPrice, bool isQuiet, bool isSmall) : base(kit, () => picks.Adds(ware))
    {
        (_ware, _picks, _letters, _isQuiet, Size, CustomMinimumSize) = (ware, picks, letters, isQuiet, size, Vector2.Zero);
        float side = Math.Min(LargestPicture, size.Y - 2 * In);
        _picture = new(kit, "goods/" + ware.Good.Good, null) { CustomMinimumSize = Vector2.Zero, Position = new(In, (size.Y - side) / 2), Size = new(side, side), Modulate = isQuiet ? Colors.White with { A = Quiet } : Colors.White };
        _name = new(kit, ware.Good.Name, TextSize.Strong, Weight.Bold) { GivesWay = true, Least = LeastLetters };
        AddChild(_picture);
        AddChild(_name);
        if (hasPrice) AddChild(_gold = new GoldPlate(kit, ware.Gold, letters, Math.Min(letters * 1.7f, size.Y * (1 - NameShare) - 5), isQuiet));
        if (StockMark.Of(kit, ware.Good, isSmall) is { } mark)
        {
            mark.Position = new(-7, -8);
            AddChild(mark);
        }
        Renew();
    }

    public Key<Good> Good => _ware.Good.Good;

    /// <summary>Where its picture is on the screen.</summary>
    public Rect2 PictureAt => _picture.GetGlobalRect();

    private float Left => In + _picture.Size.X + Gap;

    /// <summary>How many of it are picked now.</summary>
    public void Renew()
    {
        int picked = _picked = _picks.Of(_ware.Good.Good);
        bool isPicked = picked > 0;
        float line = Size.Y * NameShare - 3, wide = Size.X - Left - In;
        float beside = isPicked ? WidthOf(Stock(), _letters) + Gap : 0;
        (_name.Position, _name.Size) = (new(Left, 4), new(wide - beside, line));
        _name.Letters = (TextSize)_letters;
        if (_gold is not null)
        {
            _gold.Visible = !isPicked;
            _gold.Position = new(Size.X - In - _gold.Size.X, Size.Y - 5 - _gold.Size.Y);
        }
        if (isPicked && _row is null) AddChild(_row = new(Kit, _ware, _picks, Math.Min(Size.Y * NameShare - 6, 44)));
        if (_row is not null)
        {
            _row.Visible = isPicked;
            (_row.Position, _row.Size) = (new(Left, Size.Y * NameShare), new(wide, Size.Y * NameShare - 6));
            _row.Show(picked);
        }
        QueueRedraw();
    }

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        Color tier = Colours.Tier(_ware.Tier), ground = _picked > 0 ? Colours.PickedCard : State is PressState.Under or PressState.Pressed ? Colours.Card.Lightened(.5f) : Colours.Card;
        Framed.Card(this, box, _isQuiet && _picked == 0 ? ground with { A = .3f } : ground, _isQuiet ? tier with { A = .45f } : tier);
        DrawFocus(box.Grow(-5));
        bool isPicked = _picked > 0;
        string stock = Stock(), needs = Needs();
        float x = isPicked ? Size.X - In - WidthOf(stock, _letters) : Left, y = isPicked ? Size.Y * NameShare * .5f + _letters * .36f + 4 : Size.Y * NameShare + _letters;
        string has = stock[..^needs.Length];
        Font font = Type.Of(Weight.Heavy);
        DrawString(font, new(x, y), has, fontSize: _letters, modulate: _ware.Good.IsOut ? Colours.Bad : _ware.Good.IsShort ? Colours.Low : Colours.Ink);
        if (needs.Length > 0) DrawString(font, new(x + font.GetStringSize(has, fontSize: _letters).X, y), needs, fontSize: _letters, modulate: Colours.Ink);
    }

    /// <summary>"2/12": in the stores, and what the week takes from there beside what it makes itself. The bare number when it takes nothing.</summary>
    private string Stock() => Numbers.Rounded(_ware.Good.Stock) + Needs();

    private string Needs() => _ware.Good.FromStock > Amount.Zero ? "/" + Numbers.Rounded(_ware.Good.FromStock) : "";

    private static float WidthOf(string words, int letters) => Type.Of(Weight.Heavy).GetStringSize(words, fontSize: letters).X;

    /// <summary>What a press costs. It is the card that is pressed.</summary>
    private sealed partial class GoldPlate : Control
    {
        private readonly string _gold;
        private readonly int _letters;
        private readonly Print _print;
        private readonly float _left;

        public GoldPlate(KitTools kit, Amount gold, int letters, float high, bool isQuiet)
        {
            (_gold, _letters, _print, MouseFilter) = (Numbers.Rounded(gold), letters, isQuiet ? new(Colours.Card, Colours.Good, Colours.Good) : Colours.Deed, MouseFilterEnum.Ignore);
            float coin = Math.Min(letters * 1.2f, high - 4);
            _left = coin + 11;
            Size = new(coin + WidthOf(_gold, letters) + 22, high);
            AddChild(new Icon(kit, Signs.Numbers + "gold", null) { CustomMinimumSize = Vector2.Zero, Position = new(7, (high - coin) / 2), Size = new(coin, coin) });
        }

        public override void _Draw()
        {
            Framed.Plate(this, new(Vector2.Zero, Size), _print.Ground, _print.Line);
            DrawString(Type.Of(Weight.Heavy), new(_left, Size.Y / 2 + _letters * .36f), _gold, fontSize: _letters, modulate: _print.Words);
        }
    }
}
