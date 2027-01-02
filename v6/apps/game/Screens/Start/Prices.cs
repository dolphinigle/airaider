using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Screens.Start;

/// <summary>What something costs of the points for one's own person: a gold coin and a number. What is given back is green and has a plus. Nothing is said of what is free.</summary>
internal static class Prices
{
    private const float Coin = .95f, Gap = 3;

    /// <summary>In the middle of its place.</summary>
    public static void Price(this Printing on, int price, Rect2 where)
    {
        if (price == 0) return;
        string says = price < 0 ? $"+{-price}" : $"{price}";
        float high = where.Size.Y, coin = high * Coin;
        int size = (int)(high * .82f);
        float wide = Type.Of(Weight.Heavy).GetStringSize(says, fontSize: size).X, from = where.Position.X + (where.Size.X - coin - Gap - wide) / 2;
        on.Picture(Printed.Of("coin"), new(from, where.Position.Y + (high - coin) / 2, coin, coin));
        on.Text(says, new(from + coin + Gap, where.Position.Y, wide + 2, high), size, price < 0 ? Colours.High : Colours.Ink);
    }
}

/// <summary>What a tile of the shop says.</summary>
/// <param name="Stars">How good they are at it. None: it has no stars, or they can't do it.</param>
/// <param name="Price">What a press costs now; of what they have, what it gives back.</param>
/// <param name="IsOpen">Its steps stand below.</param>
internal sealed record TileSays(string Sign, Line Name, Star? Stars, Seq<FactView> Does, int Price, bool IsPicked, bool IsOpen, Line? WhyNot)
{
    /// <summary>All of it, under the pointer.</summary>
    public Tip Tip { get; init; } = new(Name);
}

/// <summary>Something that can be had: its sign, its name, what it does and what it costs.</summary>
internal sealed partial class ShopTile : Pressable
{
    private const float Row = 20;
    private const int Letters = 15;
    private readonly Printing _print = new();
    private readonly Icon _sign;
    private readonly Words _name = new("", TextSize.Small, Weight.Bold) { GivesWay = true, Least = 13, Align = HorizontalAlignment.Center };
    private readonly List<Icon> _facts = [];
    private TileSays? _says;

    public ShopTile(KitTools kit, Action does) : base(kit, does)
    {
        _sign = new(kit, "buttons/do", null) { CustomMinimumSize = Vector2.Zero };
        foreach (Control part in new Control[] { _print, _sign, _name }) AddChild(part);
    }

    protected override string PressSound => "toggle";

    public void Show(TileSays says)
    {
        if (says == _says) return;
        _says = says;
        WhyNot = says.WhyNot is { } why ? [why] : [];
        Tip = says.Tip;
        Lay(says);
    }

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        if (_says is { IsPicked: true }) Framed.Card(this, box, Colours.PickedCard, Colours.Picked);
        else if (State is PressState.Under or PressState.Pressed) Framed.Card(this, box, Colours.Card, Colours.Sunk);
        if (_says is { IsOpen: true }) Framed.Card(this, box, Colors.Transparent, Colours.Ink);
        DrawFocus(box.Grow(-4));
    }

    private void Lay(TileSays says)
    {
        _print.Clear();
        foreach (Icon old in _facts) old.QueueFree();
        _facts.Clear();
        Seq<FactView>[] rows = [.. Rows(says.Does)];
        bool hasPrice = says.Price != 0 && says.Stars is null;
        float high = Row * (says.Stars is null ? rows.Length : 1), foot = high + (hasPrice ? Row : 0) + 6, name = 36, sign = Math.Min(Size.X - 24, Size.Y - foot - name - 6);
        (_sign.Key, _sign.IsGrey, _sign.Position, _sign.Size) = ("icons/" + says.Sign, says.WhyNot is not null, new((Size.X - sign) / 2, 5), new(sign, sign));
        (_name.Text, _name.Ink) = (Kit.Book.Say(says.Name), says.WhyNot is null ? Colours.Ink : Colours.Faint);
        (_name.Position, _name.Size) = (new(3, sign + 5), new(Size.X - 6, name));
        float y = sign + 5 + name;
        if (says.Stars is { } stars) _print.Stars(new Rect2(8, y + 2, Size.X - 16, Row - 4), stars);
        else foreach ((int at, Seq<FactView> row) in rows.Index()) Facts(row, y + at * Row);
        if (hasPrice) _print.Price(says.Price, new(0, y + high, Size.X, Row));
        QueueRedraw();
    }

    /// <summary>As many beside each other as have room.</summary>
    private IEnumerable<Seq<FactView>> Rows(Seq<FactView> does)
    {
        List<FactView> row = [];
        foreach (FactView one in does.AsEnumerable())
        {
            if (row.Count > 0 && WideOf([.. row, one]) > Size.X - 6)
            {
                yield return [.. row];
                row.Clear();
            }
            row.Add(one);
        }
        if (row.Count > 0) yield return [.. row];
    }

    private static string NumberOf(FactView fact) => fact.Number is { } number ? Asked.FactRow.SaidOf(number) : "";
    private static float WideOf(string number) => Type.Of(Weight.Heavy).GetStringSize(number, fontSize: Letters).X;
    private static float WideOf(Seq<FactView> row) => row.Sum(one => WideOf(NumberOf(one)) + Row + 2) + (row.Count - 1) * 4;

    /// <summary>"+1" and the sign of Strength, each in its colour.</summary>
    private void Facts(Seq<FactView> does, float y)
    {
        string[] numbers = [.. does.Select(NumberOf)];
        float[] wide = [.. numbers.Select(WideOf)];
        float x = (Size.X - WideOf(does)) / 2;
        for (int i = 0; i < does.Count; i++)
        {
            _print.Text(numbers[i], new(x, y, wide[i] + 2, Row), Letters, does[i].Feel == Feel.Bad ? Colours.Bad : Colours.High);
            Icon sign = new(Kit, Asked.TopicSigns.Of(does[i]), null) { CustomMinimumSize = Vector2.Zero, Position = new(x + wide[i] + 1, y), Size = new(Row, Row) };
            _facts.Add(sign);
            AddChild(sign);
            x += wide[i] + Row + 6;
        }
    }
}
