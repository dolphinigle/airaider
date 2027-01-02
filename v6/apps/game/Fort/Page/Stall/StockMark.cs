using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page.Goods;
using Misfits.Game.Kit;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Fort.Page.Stall;

/// <summary>On the corner of a good's card: out, short, or the few weeks it still lasts. In a crowd the words are the signs of the goods bar.</summary>
internal sealed partial class StockMark : Control
{
    private const int Letters = 17;
    private const float High = 27, Side = 9;
    private readonly GoodView _good;
    private readonly string? _word;

    private StockMark(GoodView good, string? word) => (_good, _word, MouseFilter) = (good, word, MouseFilterEnum.Ignore);

    /// <returns>None: there is enough of it.</returns>
    public static StockMark? Of(KitTools kit, GoodView good, bool isSmall)
    {
        if (!good.IsOut && !good.IsShort && !good.RunsLow) return null;
        return new(good, isSmall || good.RunsLow ? null : kit.Book.Say(good.IsOut ? Line.Of("market/out") : Line.Of("market/short")));
    }

    public override void _Draw()
    {
        if (_good.RunsLow) OnPaper.Weeks(this, Vector2.Zero, _good.Weeks ?? 0);
        else if (_word is { } word)
        {
            Font font = Type.Of(Weight.Heavy);
            Framed.Plate(this, new(0, 0, font.GetStringSize(word, fontSize: Letters).X + 2 * Side, High), _good.IsOut ? Colours.Stamp : Colours.Picked, Colours.Card);
            DrawString(font, new(Side, High / 2 + Letters * .36f), word, fontSize: Letters, modulate: _good.IsOut ? Colours.Card : Colours.Ink);
        }
        else if (_good.IsOut) OnPaper.Out(this, new(12, 12));
        else OnPaper.Short(this, new(12, 12));
    }
}
