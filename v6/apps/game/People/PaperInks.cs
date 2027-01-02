using Godot;

namespace Misfits.Game.People;

/// <summary>
/// The three colours of somebody as inks for the drawing on their paper (art-on-paper.md, "Colouring it"): the most colourful leads; what is too pale or too dark comes to a middle
/// lightness; none is loud beside the words.
/// </summary>
internal readonly record struct PaperInks(Color First, Color Second, Color Third)
{
    private const float MostColourful = .28f, Apart = .2f;
    private static readonly Color Pale = Color.Color8(236, 222, 196), Dark = Color.Color8(44, 36, 34);

    /// <param name="colours">Three, written #4b4fa8.</param>
    public static PaperInks Of(IEnumerable<string> colours)
    {
        Color[] all = [.. colours.Select(code => Color.FromHtml(code)).OrderByDescending(Colourful)];
        Color lead = all[0];
        (Color paler, Color darker) = Light(all[1]) >= Light(all[2]) ? (all[1], all[2]) : (all[2], all[1]);
        // A pale one without a colour takes a hint of the lively one.
        if (Colourful(paler) < .16f) paler = paler.Lerp(lead, .28f);
        Color first = Calm(Lifted(Deeper(lead, .46f), .3f)), second = Calm(Lifted(Deeper(paler, .54f), .34f)), third = Calm(Lifted(Deeper(darker, .42f), .3f));
        // Two that are nearly the same are pushed apart in lightness.
        for (int time = 0; time < 6 && Far(first, second) < Apart; time++) second = second.Lerp(Pale, .18f);
        for (int time = 0; time < 8 && Math.Min(Far(third, first), Far(third, second)) < Apart; time++) third = third.Lerp(Dark, .16f);
        return new(first, second, third);
    }

    internal static float Light(Color of) => .299f * of.R + .587f * of.G + .114f * of.B;
    internal static float Colourful(Color of) => Math.Max(of.R, Math.Max(of.G, of.B)) - Math.Min(of.R, Math.Min(of.G, of.B));
    private static float Far(Color one, Color other) => new Vector3(one.R - other.R, one.G - other.G, one.B - other.B).Length();

    private static Color Deeper(Color of, float most)
    {
        float light = Light(of);
        return light <= most ? of : Each(of, part => Math.Max(0, light + (part - light) * 1.7f) * most / light);
    }

    private static Color Lifted(Color of, float least)
    {
        float light = Light(of);
        return light >= least ? of : Each(of, part => part + (1 - part) * (least - light) / (1 - light));
    }

    private static Color Calm(Color of)
    {
        float light = Light(of), colourful = Colourful(of);
        return colourful <= MostColourful ? of : Each(of, part => light + (part - light) * MostColourful / colourful);
    }

    private static Color Each(Color of, Func<float, float> change) => new(change(of.R), change(of.G), change(of.B));
}
