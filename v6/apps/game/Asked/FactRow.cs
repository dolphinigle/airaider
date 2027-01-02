using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Game.People.Relics;
using Misfits.Views;

namespace Misfits.Game.Asked;

/// <summary>One line of a popup: a picture, a name over a small word, and a number. What has a popup of its own opens it.</summary>
internal sealed partial class FactRow : Pressable
{
    private readonly FactView _of;

    public FactRow(KitTools kit, FactView of, Vector2 size, Action? opens) : base(kit, opens ?? (() => { }))
    {
        (_of, CustomMinimumSize, Size) = (of, size, size);
        if (opens is null) (FocusMode, MouseDefaultCursorShape, MouseFilter) = (FocusModeEnum.None, CursorShape.Arrow, MouseFilterEnum.Ignore);
        float icon = size.Y - 12, left = icon + 22;
        Put(new Icon(kit, TopicSigns.Of(of), null) { IsGrey = of.IsLocked }, new(8, 6, icon, icon));
        string number = of.Number is { } says ? SaidOf(says) : "";
        float wide = number == "" ? 0 : Words.WidthOf(number, TextSize.Strong, Weight.Heavy) + 6;
        if (of.IsLocked) Put(new Icon(kit, "states-of-things-and-buildings/locked", null), new(size.X - 40, (size.Y - 30) / 2, 30, 30));
        float end = size.X - 14 - wide - (of.IsLocked ? 34 : 0), high = size.Y;
        bool hasSmall = of.Small is not null;
        Put(new Words(kit, of.Name, TextSize.Plain, Weight.Heavy) { GivesWay = true, Least = 14 }, new(left, hasSmall ? 4 : high / 2 - 16, end - left - 8, hasSmall ? high * .5f : 32));
        if (of.Small is { } small) Put(new Words(kit, small, TextSize.Small) { GivesWay = true, Least = 13, Ink = Colours.Faint }, new(left, high * .54f, end - left - 8, high * .38f));
        if (number != "") Put(new Words(number, TextSize.Strong, Weight.Heavy) { Align = HorizontalAlignment.Right, Ink = InkOf(of.Feel) }, new(end, 0, wide, size.Y));
    }

    public static string SaidOf(FactNumber number) => number switch
    {
        FactNumber.Change change => Numbers.Change(change.By),
        FactNumber.ByShare share => Numbers.Percent(share.By),
        FactNumber.Fine fine => RelicSigns.Says(fine.By, default),
        FactNumber.Much much => Numbers.Rounded(much.HowMuch),
        FactNumber.Part part => Numbers.PartOf(part.Of),
        FactNumber.Times times => Numbers.Times(times.Of),
        FactNumber.OutOf of => $"{of.HowMany}/{of.Of}",
        _ => "",
    };

    /// <summary>The same under the pointer, where there is no popup.</summary>
    public static TipRow TipOf(FactView fact) => new(fact.Small is { } small ? Line.Of("things/with-word", ("name", new Phrase(fact.Name)), ("word", new Phrase(small))) : fact.Name)
    {
        Number = fact.Number is { } number ? new(SaidOf(number), InkOf(fact.Feel)) : null,
    };

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        if (_of.IsLocked) Framed.Stitched(this, box, _of.IsPicked || State is PressState.Under or PressState.Pressed ? Colours.PickedCard : Colours.Card with { A = .4f }, Colours.Faint);
        else Framed.Card(this, box, _of.IsPicked || State is PressState.Under or PressState.Pressed ? Colours.PickedCard : Colours.Card, Colours.Low);
        DrawFocus(box.Grow(-4));
    }

    private static Color InkOf(Feel feel) => feel switch { Feel.Good => Colours.High, Feel.Bad => Colours.Bad, _ => Colours.Ink };

    private void Put(Control part, Rect2 where)
    {
        (part.CustomMinimumSize, part.Position, part.Size, part.MouseFilter) = (Vector2.Zero, where.Position, where.Size, MouseFilterEnum.Ignore);
        AddChild(part);
    }
}

/// <summary>Somebody who has it: their face, their name, and how much of it.</summary>
internal sealed partial class HolderFace : Pressable
{
    public static readonly Vector2 Whole = new(96, 118);
    private const float Side = 84;
    private readonly bool _makesDo;

    public HolderFace(KitTools kit, HolderView of, Action opens) : base(kit, opens)
    {
        (CustomMinimumSize, Size) = (Whole, Whole);
        float left = (Whole.X - Side) / 2;
        AddChild(new FaceBox(kit, of.Who.Unit, of.Who.Look) { Position = new(left + 3, 3), Size = new(Side - 6, Side - 6) });
        if (of.Who.Place is { } works) AddChild(new Icon(kit, Signs.Of(works), null) { CustomMinimumSize = Vector2.Zero, Position = new(left + Side - 32, Side - 32), Size = new(36, 36), MouseFilter = MouseFilterEnum.Ignore });
        if (of.FightsWith is { } skill) AddChild(new Icon(kit, Signs.Of(skill), null) { CustomMinimumSize = Vector2.Zero, Position = new(left - 4, Side - 32), Size = new(36, 36), MouseFilter = MouseFilterEnum.Ignore });
        _makesDo = of.MakesDo;
        string number = of.Number is { } says ? FactRow.SaidOf(says) : $"{of.Who.Level}";
        float wide = Math.Max(30, Words.WidthOf(number, TextSize.Small, Weight.Heavy) + 12);
        AddChild(new ColorRect { Color = Colours.Shade, Position = new(left, 0), Size = new(wide, 26), MouseFilter = MouseFilterEnum.Ignore });
        AddChild(new Words(number, TextSize.Small, Weight.Heavy) { CustomMinimumSize = Vector2.Zero, Position = new(left, 0), Size = new(wide, 26), Align = HorizontalAlignment.Center, Ink = Colours.OnDark });
        float under = _makesDo ? 20 : 30;
        AddChild(new Words(of.Who.Name, TextSize.Small, Weight.Bold) { CustomMinimumSize = Vector2.Zero, Position = new(0, Side + (_makesDo ? 0 : 2)), Size = new(Whole.X, under), Align = HorizontalAlignment.Center, GivesWay = true, Least = 12 });
        // Whoever has no skill for fighting makes do.
        if (_makesDo) AddChild(new Words(kit, Line.Of("things/improvised"), TextSize.Small, Weight.Bold) { Ink = Colours.Bad, CustomMinimumSize = Vector2.Zero, Position = new(left, Side + 17), Size = new(Side, 18), Align = HorizontalAlignment.Center, GivesWay = true, Least = 12 });
    }

    public override void _Draw()
    {
        float left = (Whole.X - Side) / 2;
        DrawRect(new(left, 0, Side, Side), State is PressState.Under or PressState.Pressed ? Colours.Picked : Colours.Ink);
        if (_makesDo) Dashed.Draw(this, new Rect2(left, 0, Side, Side).Grow(-1), Colours.Bad);
        DrawFocus(new Rect2(left, 0, Side, Side).Grow(-2));
    }
}
