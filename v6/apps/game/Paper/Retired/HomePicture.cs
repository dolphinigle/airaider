using Godot;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Paper.Retired;

/// <summary>
/// Where somebody who retired lives now, with them in it (concept-art.md, "A merc retires, and comes back"): the home was painted without anybody, and everywhere
/// it is shown they stand in its middle. Whoever is back steps out of it over its frame.
/// </summary>
internal sealed partial class HomePicture : Control
{
    /// <summary>So much whoever steps out of it needs below its frame.</summary>
    public const float Under = 26;
    // How the homes were painted: twice as wide as high, and so large and so low a grown man stands in them (assets, v6/homes/homes.json).
    public const float Shape = 2;
    private const float Person = 190, PersonHigh = .74f, Feet = .96f;
    private const float Frame = 3, OverTheHead = 12, StepsOutHigh = .86f, MostSteppingOut = 390, Outline = 4, ShadowFlat = .2f, ShadowWide = .8f;
    private static readonly GradientTexture2D Soft = new()
    {
        Width = 64,
        Height = 64,
        Fill = GradientTexture2D.FillEnum.Radial,
        FillFrom = new(.5f, .5f),
        FillTo = new(1, .5f),
        Gradient = new() { Colors = [Colours.Shade with { A = .55f }, Colors.Transparent], Offsets = [0, 1] },
    };
    private readonly Control _room = new() { ClipContents = true, MouseFilter = MouseFilterEnum.Ignore };
    private readonly PictureBox _home;
    private readonly TextureRect _shadow = new() { Texture = Soft, ExpandMode = TextureRect.ExpandModeEnum.IgnoreSize, MouseFilter = MouseFilterEnum.Ignore };
    private readonly Figure _figure;
    private readonly Figures _figures;
    private CastView? _who;
    private readonly bool _stepsOut;

    /// <param name="stepsOut">They are back.</param>
    public HomePicture(KitTools kit, NewLifeView life, bool stepsOut = false) : this(kit, stepsOut) => Show(life);

    /// <summary>One that is filled anew while a list scrolls.</summary>
    public HomePicture(KitTools kit, bool stepsOut = false)
    {
        (_stepsOut, _figures, MouseFilter) = (stepsOut, new(kit.Tables), MouseFilterEnum.Ignore);
        _figure = new(kit) { Outline = stepsOut ? Outline : 0 };
        AddChild(_room);
        _room.AddChild(_home = new(kit, "homes/farm", fills: true));
        Control stage = stepsOut ? this : _room;
        stage.AddChild(_shadow);
        stage.AddChild(_figure);
        Resized += Place;
    }

    /// <summary>It has no frame of its own where it fills something that has one.</summary>
    public bool HasFrame { get; init; } = true;

    public void Show(NewLifeView life)
    {
        (_who, _home.Key) = (life.Who, life.Picture);
        Place();
    }

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => Place();

    public override void _Draw()
    {
        if (HasFrame) DrawRect(new Rect2(Vector2.Zero, Size).Grow(Frame), Colours.Ink);
    }

    private void Place()
    {
        if (_who is not { } who || Size.X <= 0 || Size.Y <= 0) return;
        _room.Size = Size;
        // Its ground stays in sight whatever the shape of the place is; what is cut off is sky and ceiling.
        float high = Math.Max(Size.Y, Size.X / Shape);
        (_home.Position, _home.Size) = (new((Size.X - high * Shape) / 2, Size.Y - high), new(high * Shape, high));
        float person = _stepsOut ? Math.Min(MostSteppingOut, Size.Y * StepsOutHigh) : high * PersonHigh, centimetre = person / Person;
        Vector2 feet = new(Size.X / 2, _stepsOut ? Size.Y + Under - 6 : Size.Y - high * (1 - Feet));
        FigureView drawn = CastRow.DrawnAs(who);
        // Whoever is tall, or has something over their head, is a little smaller, for a wide picture cuts its top off.
        if (!_stepsOut) centimetre = Math.Min(centimetre, (feet.Y - OverTheHead) / _figures.Of(drawn).SizeAt(1).Y);
        float wide = _figures.Of(drawn).SizeAt(centimetre).X * ShadowWide;
        _figure.Show(drawn, who.Unit.Number, centimetre, feet);
        (_shadow.Size, _shadow.Position) = (new(wide, wide * ShadowFlat), feet - new Vector2(wide, wide * ShadowFlat) / 2);
        QueueRedraw();
    }
}
