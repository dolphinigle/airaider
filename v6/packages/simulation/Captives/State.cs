using Misfits.Core;
using Misfits.Units;

namespace Misfits.Captives;

public enum Mark
{
    Train,
    /// <summary>And they are sold as soon as they obey.</summary>
    TrainThenSell,
    DontTrain,
}

/// <param name="Obedience">Work done on them. They obey when it is what they need.</param>
internal sealed record Captivity(Amount Obedience, Mark Mark)
{
    public static readonly Captivity New = new(Amount.Zero, Mark.Train);
}

/// <summary>Whom the training takes before all others, the next first.</summary>
/// <param name="ForBuyers">Somebody has asked for them, and they go before the player's.</param>
internal sealed record FirstInRow(Seq<Id<Unit>> ForBuyers, Seq<Id<Unit>> ForPlayer)
{
    public static readonly FirstInRow Nobody = new([], []);
}

/// <summary>Somebody who was a captive and is one of us.</summary>
/// <param name="Weeks">In all.</param>
/// <param name="Left">With this one. It can be more than in all when something held them up; no more than at first is lost then.</param>
/// <param name="WorkLost">At first.</param>
/// <param name="MoodLost">Of the Morale or Terror that their level needs, at first.</param>
public sealed record Recovery(int Weeks, int Left, Share WorkLost, Share MoodLost)
{
    public Share WorkLostNow => Now(WorkLost);
    public Share MoodLostNow => Now(MoodLost);

    private Share Now(Share atFirst) => new(Rounding.Divide((Int128)atFirst.Parts * Math.Min(Left, Weeks), Weeks));
}

internal static class CaptiveState
{
    public static readonly TablePen<Id<Unit>, Captivity> Captivity = new("captivity", 1);
    public static readonly TablePen<Id<Unit>, Recovery> Recovery = new("recovery", 1);
    public static readonly Pen<FirstInRow> First = new("trained-first", 1, FirstInRow.Nobody);
}
