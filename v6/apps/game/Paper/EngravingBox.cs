using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Records;
using Misfits.Views;

namespace Misfits.Game.Paper;

/// <summary>A picture the newspaper prints where it has room, with its line under it if it has one.</summary>
internal sealed partial class EngravingBox : Control
{
    /// <summary>How high it is for its width: every one of a kind has nearly the same shape.</summary>
    private const float LargeShape = 2f / 3, NewsShape = .476f, AdvertShape = .62f, LineHigh = 34, Least = .66f;
    private readonly PictureBox _picture;
    private readonly Words? _says;

    public EngravingBox(KitTools kit, EngravedView engraved)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        AddChild(_picture = new(kit, $"paper/news/{engraved.Engraving}"));
        if (engraved.Says is { } line) AddChild(_says = new(kit, line, TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true });
        Resized += Place;
    }

    /// <summary>Where there is less room than it wants it may be so much smaller, rather than leave the room empty.</summary>
    public static float LeastHighAt(EngravingKind kind, float wide) => HighAt(kind, wide) * Least;

    public static float HighAt(EngravingKind kind, float wide) => kind switch
    {
        EngravingKind.Large => wide * LargeShape,
        EngravingKind.News => wide * NewsShape + LineHigh,
        _ => wide * AdvertShape + LineHigh,
    };

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => Place();

    private void Place()
    {
        float line = _says is null ? 0 : LineHigh;
        _picture.Size = new(Size.X, Size.Y - line);
        if (_says is not null) (_says.Position, _says.Size) = (new(0, Size.Y - line), new(Size.X, line));
    }
}
