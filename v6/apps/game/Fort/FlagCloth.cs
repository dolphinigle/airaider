using Godot;
using Misfits.Game.Pictures;
using Misfits.Views;

namespace Misfits.Game.Fort;

/// <summary>The company's flag at one place of the fort, flying from a pole or hanging from a rod (docs/design/flag-art.md).</summary>
internal sealed partial class FlagCloth : FlagDesign
{
    // The shader's quad is this much larger than the cloth on each side, so that it has room to wave.
    private const float Room = .1f, Whole = 1 - 2 * Room, Hanging = 1.5f, Flying = 2 / 3f;
    private readonly FlagPlace _place;

    public FlagCloth(PictureLoader pictures, FlagView flag, FlagPlace place)
        : base(pictures, place.IsHanging ? "flag/cloth-hanging" : "flag/cloth-flying", place.IsHanging ? "hanging" : "flying", "flag", place.IsHanging ? Hanging : Flying, detail: .3f)
    {
        _place = place;
        Size = new Vector2(place.Wide, place.Wide * (place.IsHanging ? Hanging : Flying)) / Whole;
        Position = place.At - Size * Room;
        Visible = false;
        Look("is_hanging", place.IsHanging);
        Look("phase", (place.At.X + place.At.Y) % MathF.Tau);
        Show(flag);
    }

    protected override Vector2 EmblemBox => _place.IsHanging ? new(.72f, .74f) : new(.66f, .74f);
}
