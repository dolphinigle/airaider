using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Stock;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Goods;

/// <summary>What a good is made from, back to the raw goods, and what it is made into (point 3798). A red line leads to what is missing, a dotted one isn't used now.</summary>
internal sealed partial class ChainDrawing : Control
{
    private const float Head = 46;
    private const int StepsALine = 24;
    private readonly KitTools _kit;
    private readonly ChainPlan _plan;
    private readonly int _tier;

    public ChainDrawing(KitTools kit, ChainView chain, Vector2 room, Action<Key<Good>> opens)
    {
        (_kit, MouseFilter) = (kit, MouseFilterEnum.Ignore);
        _plan = new(chain, room);
        CustomMinimumSize = new(room.X, Head + _plan.High);
        Put(() => new Words(kit, Line.Of("fort-page/goods/chain"), TextSize.Plain, Weight.Heavy) { Ink = Colours.Low }, new(0, 0, room.X, 32));
        Dictionary<Key<Good>, GoodCardView> cards = chain.Cards.ToDictionary(card => card.Good.Good);
        foreach ((Key<Good> good, Vector2 at) in _plan.All) kit.Turns.Take(this, () => AddChild(new GoodCard(kit, cards[good], _plan.CardSize, () => opens(good)) { Position = at + new Vector2(0, Head) }));
        GoodCardView middle = cards[chain.Of];
        _tier = middle.Tier;
        Rect2 centre = new(_plan.Centre.Position + new Vector2(0, Head), _plan.Centre.Size);
        Put(() => new Icon(kit, "goods/" + chain.Of, null), new(centre.Position + new Vector2((centre.Size.X - 78) / 2, 8), new(78, 78)));
        Put(() => new Words(kit, middle.Good.Name, TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true }, new(centre.Position + new Vector2(8, 84), new(centre.Size.X - 16, 34)));
    }

    public override void _Draw()
    {
        DrawRect(new(0, 34, Size.X, 2), Colours.Low with { A = .6f });
        DrawSetTransform(new(0, Head));
        if (_plan.Frame is { } frame) DrawRect(frame, Colours.Low with { A = .7f }, false, 2);
        // The red ones over the others.
        foreach (ChainLine line in _plan.Lines.OrderBy(line => line.Link.IsMissing)) Trace(line);
        DrawRect(_plan.Centre, Colours.Card);
        DrawRect(_plan.Centre.Grow(-2.5f), Colours.Tier(_tier), false, 5);
        DrawSetTransform(Vector2.Zero);
    }

    private void Trace(ChainLine line)
    {
        List<Vector2> points = [line.Through[0]];
        foreach ((Vector2 from, Vector2 to) in line.Through.Zip(line.Through.Skip(1)))
        {
            Vector2 half = new((to.X - from.X) / 2, 0);
            for (int step = 1; step <= StepsALine; step++) points.Add(from.BezierInterpolate(from + half, to - half, to, step / (float)StepsALine));
        }
        (Color ink, float thick) = line.Link.IsMissing ? (Colours.Stamp, 7f) : (Colours.Low, 4f);
        if (line.Link.IsUsed) DrawPolyline([.. points], ink, thick, true);
        else foreach (Vector2 point in points) DrawCircle(point, 2, ink with { A = .8f }, antialiased: true);
    }

    private void Put(Func<Control> make, Rect2 where) => _kit.Turns.Take(this, () =>
    {
        Control part = make();
        (part.CustomMinimumSize, part.MouseFilter) = (Vector2.Zero, MouseFilterEnum.Ignore);
        AddChild(part);
        (part.Position, part.Size) = (where.Position, where.Size);
    });
}
