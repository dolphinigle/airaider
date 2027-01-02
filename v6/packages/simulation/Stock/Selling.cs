using Misfits.Core;

namespace Misfits.Stock;

/// <summary>How a system sells something: what the button shows is what is checked, and what is checked is what is paid.</summary>
public static class Selling
{
    /// <param name="check">Every reason against it but the price.</param>
    /// <param name="price">Also asked when it can't be done: then nothing, if there is no next one to buy.</param>
    /// <param name="run">Gets the number by which the Prestige it holds is released, if it holds any.</param>
    public static void Sells<T>(this Registry to, Func<Reading, T, Refusal?> check, Func<Reading, T, Cost> price, Func<Reading, T, Line> why, Action<Change, T, Id<SetAside>?> run, bool throwsDice = false) where T : Command => to.Command<T>(
        (reading, command) => check(reading, command) ?? reading.CantPay(price(reading, command)),
        (change, command) => run(change, command, change.Pay(price(change.Now, command), why(change.Now, command))),
        throwsDice,
        price);
}
