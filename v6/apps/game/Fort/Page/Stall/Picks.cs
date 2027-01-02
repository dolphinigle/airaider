using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Stock;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Stall;

/// <summary>What a card or a line may do with what is picked.</summary>
/// <param name="Of">How many of a good.</param>
/// <param name="Sets">So many of it, and no more; 0 puts it back.</param>
/// <param name="Costs">So many of it, in gold.</param>
internal sealed record Picks(Func<Key<Good>, int> Of, Action<Key<Good>, int> Sets, Func<Key<Good>, int, Amount> Costs)
{
    /// <summary>First what is lacking; then a week's use, each time.</summary>
    public void Adds(WareView ware) => Sets(ware.Good.Good, Of(ware.Good.Good) is > 0 and var now ? now + Math.Max(1, ware.AWeek) : ware.Adds);
}

/// <summary>Puts it back, one fewer, how many, one more, and a week's use more, unless nothing uses it.</summary>
internal sealed partial class PickedRow : Control
{
    private readonly SignButton _back, _fewer, _more;
    private readonly WordPlate? _week;
    private readonly Words _many = new("", TextSize.Strong, Weight.Heavy) { Align = HorizontalAlignment.Center };
    private readonly float _side;

    public PickedRow(KitTools kit, WareView ware, Picks picks, float side)
    {
        (_side, MouseFilter) = (side, MouseFilterEnum.Ignore);
        Key<Good> good = ware.Good.Good;
        _back = new(kit, "bin", Line.Of("market/put-back"), () => picks.Sets(good, 0), side);
        _fewer = new(kit, "minus", Line.Of("market/fewer"), () => picks.Sets(good, picks.Of(good) - 1), side);
        _more = new(kit, "plus", Line.Of("market/more"), () => picks.Sets(good, picks.Of(good) + 1), side);
        foreach (Control part in new Control[] { _back, _fewer, _many, _more }) AddChild(part);
        if (ware.AWeek > 0) AddChild(_week = new(kit, Line.Of("market/a-week-more"), () => picks.Sets(good, picks.Of(good) + ware.AWeek), side) { Tip = new(Line.Of("market/a-week-more-is", ("many", Amount.Of(ware.AWeek)))) });
        Resized += Lay;
    }

    public void Show(int many)
    {
        _many.Text = Numbers.Rounded(Amount.Of(many));
        Lay();
    }

    // The number takes what the buttons leave.
    private void Lay()
    {
        float y = (Size.Y - _side) / 2, week = _week?.Size.X ?? 0, gap = 4, number = Math.Min(90, Size.X - 3 * _side - week - 4 * gap), x = 0;
        foreach ((Control? part, float wide) in new (Control?, float)[] { (_back, _side), (_fewer, _side), (_many, number), (_more, _side), (_week, week) })
        {
            if (part is null) continue;
            (part.Position, part.Size) = (new(x, y), new(wide, _side));
            x += wide + gap;
        }
    }
}

/// <summary>A small button with a word on it.</summary>
internal sealed partial class WordPlate : Pressable
{
    public WordPlate(KitTools kit, Line says, Action does, float high) : base(kit, does)
    {
        string words = kit.Book.Say(says);
        CustomMinimumSize = Size = new(Words.WidthOf(words, TextSize.Plain, Weight.Bold) + 18, high);
        AddChild(new Words(words, TextSize.Plain, Weight.Bold) { Align = HorizontalAlignment.Center, Size = Size });
    }

    public override void _Draw()
    {
        Print look = State switch { PressState.Under => Colours.Under, PressState.Pressed => Colours.Pressed, PressState.Impossible => Colours.Impossible, _ => Colours.Rest };
        Framed.Plate(this, new(Vector2.Zero, Size), look.Ground, look.Line);
        DrawFocus(new(Vector2.Zero, Size));
    }
}
