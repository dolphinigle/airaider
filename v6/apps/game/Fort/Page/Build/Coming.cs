namespace Misfits.Game.Fort.Page.Build;

/// <summary>
/// How something new comes to the fort (concept-art.md "The fort's animations"; the seconds are those of the accepted mock, E-0685). Each kind is a row; so far there is the new
/// building (D-1103 point 4366). To come: a place on top, a building moved, a place dug.
/// </summary>
/// <param name="Changes">From then on the new thing stands where the old one was.</param>
/// <param name="Lands">When it drops onto its floor and settles.</param>
/// <param name="Lasts">Then it is over, and the fort's own picture shows it.</param>
/// <param name="Drape">The cloth that hides it meanwhile. None: one sees it change.</param>
/// <param name="Heard">What is heard of it, and when.</param>
/// <param name="Flies">What flies about, and when.</param>
internal sealed record Coming(double Changes, double Lands, double Lasts, Coming.Cloth? Drape, IReadOnlyList<(double At, string Sound)> Heard, IReadOnlyList<Coming.Dust> Flies)
{
    /// <param name="Opens">It isn't taken away before the new thing is there.</param>
    internal sealed record Cloth(double Falls, double Opens, double Lasts);

    /// <param name="X">Where at the place, from its left edge to its right, and how far down.</param>
    /// <param name="Wide">How much of the place it takes up.</param>
    internal sealed record Dust(double At, string Kind, float X, float Y, float Wide, bool IsBurst = false);

    /// <summary>One drape falls, hammers work behind it, it is whipped away: the same for every building.</summary>
    public static readonly Coming Building = new(Changes: .96, Lands: 1.13, Lasts: 1.55, new(Falls: 0, Opens: .9, Lasts: 1.42),
        [(0, "build-cloth"), (.33, "build-tools"), (1.06, "build-off"), (1.2, "build-land")],
        [
            new(.16, "dust", .5f, 1, 1), new(.46, "wood chips", .04f, .6f, .1f, IsBurst: true), new(.65, "wood chips", .96f, .6f, .1f, IsBurst: true), new(.84, "wood chips", .1f, .6f, .1f, IsBurst: true),
            new(1.06, "dust", .5f, 1, 1.1f), new(1.06, "wood chips", .5f, .5f, .8f, IsBurst: true), new(1.2, "dust", .5f, 1, 1),
        ]);
}

/// <summary>How a thing is pressed and drawn out at a moment. All of it goes from the edge that holds it: a cloth from its top, a room from its floor.</summary>
/// <param name="Across">So many of its own widths beside its place, and so many of its heights under it.</param>
/// <param name="Slant">In radians.</param>
internal readonly record struct Shape(float Wide, float High, float Across = 0, float Down = 0, float Slant = 0)
{
    private enum Goes { Out, In, InOut }

    /// <summary>Falls, bulges to the hammering, draws in, is blown out round and whipped away.</summary>
    private static readonly (float At, Shape Is, Goes To)[] OfDrape =
    [
        (0, new(1, 0), Goes.In), (.13f, new(.96f, 1.14f), Goes.InOut), (.2f, new(1.02f, .95f), Goes.InOut), (.27f, new(1, 1), Goes.Out), (.33f, new(1.05f, 1.03f), Goes.In), (.4f, new(1, 1), Goes.Out),
        (.46f, new(1.04f, 1.05f), Goes.In), (.53f, new(1, 1), Goes.Out), (.59f, new(1.05f, 1.03f), Goes.In), (.66f, new(.95f, .93f), Goes.Out), (.76f, new(1.15f, 1.16f), Goes.In),
        (.84f, new(.8f, 1.12f, .2f, 0, -.28f), Goes.In), (1, new(.12f, .8f, 1.1f, -.31f, -.7f), Goes.In),
    ];
    private static readonly (float At, Shape Is, Goes To)[] OfLanding = [(0, new(1, .9f), Goes.Out), (.4f, new(.97f, 1.09f), Goes.InOut), (.72f, new(1.02f, .97f), Goes.InOut), (1, new(1, 1), Goes.In)];

    public static Shape Drape(float share) => At(OfDrape, share);
    public static Shape Landing(float share) => At(OfLanding, share);

    private static Shape At((float At, Shape Is, Goes To)[] all, float share)
    {
        int next = Array.FindIndex(all, key => key.At >= share);
        if (next <= 0) return next == 0 ? all[0].Is : all[^1].Is;
        (float from, Shape one, Goes to) = all[next - 1];
        float way = (share - from) / (all[next].At - from);
        way = to switch { Goes.Out => 1 - (1 - way) * (1 - way), Goes.In => way * way, _ => way * way * (3 - 2 * way) };
        Shape other = all[next].Is;
        return new(On(one.Wide, other.Wide), On(one.High, other.High), On(one.Across, other.Across), On(one.Down, other.Down), On(one.Slant, other.Slant));

        float On(float a, float b) => a + (b - a) * way;
    }
}
