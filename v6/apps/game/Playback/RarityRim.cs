using Godot;
using Misfits.Core;
using Misfits.Game.Kit;

namespace Misfits.Game.Playback;

/// <summary>The frame in the colour of a rarity; between two of them it is striped in both (ui-language.md, "Rarity").</summary>
internal static class RarityRim
{
    private const float Stripe = 13;

    public static void Draw(CanvasItem on, Rect2 box, Star star, float thick, float round)
    {
        int whole = Math.Clamp(star.Halves / 2, 1, 5);
        bool isBetween = star.Halves % 2 == 1 && whole < 5;
        Frame(Colours.Ink, box.Grow(2), thick + 4);
        Frame(Light(whole), box, thick);
        if (!isBetween) return;
        Color other = Light(whole + 1);
        float inner = thick / 2;
        for (float at = round; at < box.Size.X - round; at += Stripe * 2)
        {
            Slash(box.Position + new Vector2(at, inner), new(Stripe, 0));
            Slash(new(box.Position.X + at, box.End.Y - inner), new(Stripe, 0));
        }
        for (float at = round; at < box.Size.Y - round; at += Stripe * 2)
        {
            Slash(box.Position + new Vector2(inner, at), new(0, Stripe));
            Slash(new(box.End.X - inner, box.Position.Y + at), new(0, Stripe));
        }

        void Slash(Vector2 from, Vector2 along) => on.DrawLine(from, from + along, other, thick);

        void Frame(Color colour, Rect2 where, float wide)
        {
            StyleBoxFlat frame = new() { DrawCenter = false, BorderColor = colour, AntiAliasing = true };
            frame.SetBorderWidthAll((int)wide);
            frame.SetCornerRadiusAll((int)round);
            on.DrawStyleBox(frame, where);
        }
    }

    /// <summary>Over a painted scene they shine a little more than on paper.</summary>
    public static Color Light(int stars) => Colours.Rarity(stars).Lightened(.22f);
}
