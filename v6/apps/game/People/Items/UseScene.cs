using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.People.Items;

/// <summary>The item in hand, large, with what it is good for.</summary>
internal sealed partial class ItemHead(KitTools kit) : Control
{
    private ItemView? _item;

    public void Show(ItemView item)
    {
        if (item == _item) return;
        _item = item;
        foreach (Node old in GetChildren()) old.QueueFree();
        AddChild(ItemTile.Picture(kit, item, new(18, 14, 116, 116)));
        if (item.Star is { } star) Put(this, new StarRow(star) { IsCentred = true }, new(18, 138, 116, 22));
        Put(this, new Words(kit, item.Name, TextSize.Heading, Weight.Heavy) { IsSign = true, GivesWay = true }, new(152, 18, Size.X - 170, 44));
        Put(this, new Words(kit, item.Does, TextSize.Plain) { Wraps = true }, new(152, 64, Size.X - 170, 98));
        QueueRedraw();
    }

    public override void _Draw()
    {
        if (_item is not null) ItemLook.Frame(this, new(Vector2.Zero, Size), Colours.Card, _item.Rarity);
    }

    private static void Put(Control on, Control part, Rect2 where)
    {
        on.AddChild(part);
        (part.CustomMinimumSize, part.Position, part.Size) = (Vector2.Zero, where.Position, where.Size);
    }
}

/// <summary>Whoever gets it, as they stand; before that the thing itself.</summary>
internal sealed partial class UseScene : Control
{
    private const float Floor = 350, Centimetre = 1.62f, NameHigh = 44;
    private readonly KitTools _kit;
    private readonly Figure _figure;
    private readonly Words _name = new("", TextSize.Heading, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center, GivesWay = true };
    private Control? _thing;

    public UseScene(KitTools kit)
    {
        (_kit, MouseFilter) = (kit, MouseFilterEnum.Ignore);
        AddChild(_figure = new(kit));
        AddChild(_name);
    }

    public void Show(ItemView item) => Stand(ItemTile.Picture(_kit, item, new((Size.X - 230) / 2, 70, 230, 230)), "");

    public void Show(RelicCardView relic)
    {
        PictureBox picture = new(_kit, "relics/" + relic.Thing) { Position = new((Size.X - 270) / 2, 36), Size = new(270, 270) };
        Put(picture, new StarRow(relic.Star) { IsCentred = true }, new(0, 276, 270, 30));
        Stand(picture, _kit.Book.Say(relic.Name));
    }

    public void Show(PersonView person, string pose)
    {
        Stand(null, person.Name);
        _figure.Show(new(person.Look.Name, pose), person.Unit.Number, Centimetre, new(Size.X / 2, Floor));
    }

    private void Stand(Control? thing, string name)
    {
        _thing?.QueueFree();
        _thing = thing;
        if (thing is not null) AddChild(thing);
        _figure.Visible = thing is null;
        _name.Text = name;
        (_name.Position, _name.Size) = (new(0, Size.Y - NameHigh - 10), new(Size.X, NameHigh));
    }

    private static void Put(Control on, Control part, Rect2 where)
    {
        on.AddChild(part);
        (part.CustomMinimumSize, part.Position, part.Size) = (Vector2.Zero, where.Position, where.Size);
    }
}
