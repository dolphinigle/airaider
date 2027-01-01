using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.People;

/// <summary>The one picked in a list, large at its right: the splash, and every fact with its bonus. The way to their page.</summary>
internal sealed partial class PersonSheet : LargePaper
{
    private const float Foot = 66, Shape = 4 / 3f;
    private readonly WordButton _open;

    public PersonSheet(KitTools kit, Action<PersonView> opens) : base(kit)
    {
        _open = new(kit, Line.Of("people/open"), () => opens(Person!), Deed.Main);
        AddChild(_open);
    }

    protected override void Lay(PersonView person)
    {
        // As much of the splash as the facts below leave: at 1080 all of it but its lowest edge.
        const float Below = 316;
        Rect2 splash = new(Broad, 0, Size.X - Broad, Math.Min((Size.X - Broad) * Shape, Size.Y - Below));
        Head(person, splash);
        float x = Broad + 18, wide = Size.X - Broad - 36, y = splash.End.Y + 10;
        Facts(person, new(x, y, wide, 224));

        Rect2 foot = new(x, Size.Y - Foot - 8, wide, Foot);
        Spirits(person, new(foot.Position, 104, 40));
        Relic(person, new(foot.Position.X + 114, foot.Position.Y - 4, 56, 56), Under, hasEmpty: true);
        Place(person, new(foot.Position.X + 184, foot.Position.Y + 6, wide - 184 - 160, 36), 20);
        (_open.Position, _open.Size) = (new(foot.End.X - 150, foot.Position.Y - 6), new(150, 56));
    }
}
