namespace Misfits.Core;

/// <summary>Any share from one to the other, all as likely.</summary>
public sealed record AnyShare(Share From, Share Until)
{
    public Share Throw(Dice dice) => From + new Share(dice.Below((int)(Until - From).Parts + 1));
}
