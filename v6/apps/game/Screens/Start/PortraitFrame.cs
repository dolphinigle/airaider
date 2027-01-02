using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>Their splash in the colour of their stars, as on every card.</summary>
internal sealed partial class PortraitFrame : Control
{
    private const float Rim = 12;
    private readonly PictureBox _splash;
    private Color _rarity = Colours.Rarity(1);

    /// <param name="idFromLeft">Something lies over its corner.</param>
    public PortraitFrame(KitTools kit, float idFromLeft = 0)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        AddChild(_splash = new(kit, "icons/" + Signs.Is + "merc", fills: true) { IdFromLeft = idFromLeft });
    }

    public void Show(PersonView who)
    {
        (_splash.Key, _splash.Position, _splash.Size) = ($"people/{who.Look}/splash", new(Rim, Rim), Size - 2 * new Vector2(Rim, Rim));
        _rarity = Colours.Rarity(who.Star.Whole);
        QueueRedraw();
    }

    public override void _Draw() => DrawStyleBox(new StyleBoxFlat { BgColor = _rarity, BorderColor = Colours.Ink, BorderWidthLeft = 3, BorderWidthRight = 3, BorderWidthTop = 3, BorderWidthBottom = 3, ShadowColor = Colours.Shadow, ShadowSize = 20 }, new(Vector2.Zero, Size));
}
