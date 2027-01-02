using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page.Envoys;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Map;

/// <summary>The world with its nine kingdoms: their borders, seals and names lie over the picture, which has no words of its own (docs/design/world-map.md).</summary>
internal sealed partial class CountryMap : Control
{
    private const float Border = 4, Seal = 46;
    private const int Letters = 24, Edge = 8;
    private readonly List<(Vector2 At, string Name)> _names = [];

    /// <param name="wide">Its height follows.</param>
    public CountryMap(KitTools kit, Seq<CountryOnMap> countries, float wide)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        float scale = wide / MapPaths.GridWide;
        Size = new(wide, MapPaths.GridHigh * scale);
        AddChild(new PictureBox(kit, "map/world", fills: true) { Size = Size, ShowBehindParent = true });
        foreach (CountryOnMap country in countries)
        {
            foreach (Vector2[] piece in MapPaths.Of(country.Outline))
            {
                Vector2[] line = [.. piece.Append(piece[0]).Select(point => point * scale)];
                AddChild(new Line2D { Points = line, Width = Border, DefaultColor = new Color(country.Colour) with { A = .75f }, Antialiased = true, ShowBehindParent = true });
            }
            Vector2 at = new Vector2(country.Label.X, country.Label.Y) * scale;
            AddChild(Icon.OfPicture(kit, "icons/" + FactionArt.Seal(country.Faction), null, new(at - new Vector2(Seal / 2, Seal + 4), new(Seal, Seal))));
            _names.Add((at, kit.Book.Say(country.Name)));
        }
    }

    /// <summary>Where only a little of it is seen they would be cut off.</summary>
    public bool HasNames { get; init; } = true;

    public override void _Draw()
    {
        if (!HasNames) return;
        Font font = Type.Of(Weight.Heavy);
        foreach ((Vector2 at, string name) in _names)
        {
            Vector2 from = at + new Vector2(-font.GetStringSize(name, fontSize: Letters).X / 2, Letters);
            DrawStringOutline(font, from, name, fontSize: Letters, size: Edge, modulate: Colours.Shade with { A = .85f });
            DrawString(font, from, name, fontSize: Letters, modulate: Colours.OnDark);
        }
    }
}
