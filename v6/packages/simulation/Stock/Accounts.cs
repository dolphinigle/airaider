using Misfits.Core;

namespace Misfits.Stock;

/// <summary>Everything that makes more or less of what the fort has. Each says why, so the reasons always add up to the change.</summary>
public static class Accounts
{
    private static readonly Line PromisedBack = Line.Of("stock/taken-back");

    /// <summary>Takes gold and goods, and keeps the Prestige in use for as long as the thing stands. Gives the number to release it by.</summary>
    public static Id<SetAside>? Pay(this Change change, Cost cost, Line why)
    {
        if (change.Now.Lacks(cost) is { Count: > 0 } lacks) throw new InvalidOperationException($"{why.Key}: {lacks[0].Needed} {lacks[0].What} to pay and {lacks[0].Free} free.");
        foreach (Price price in cost.Pays) Move(change, price.What, -price.HowMuch, why);
        return cost.Holds.Count == 0 ? null : PutAside(change, SetAsideKind.InUse, cost.Holds, why);
    }

    /// <summary>What was in use for it is free again.</summary>
    public static void Release(this Change change, Id<SetAside> id) => TakeRow(change, id, SetAsideKind.InUse);

    public static void Gain(this Change change, Holding what, Amount howMuch, Line why) => Move(change, what, NotLess(howMuch), why);

    /// <summary>The fort's own work made it.</summary>
    public static void Make(this Change change, Key<Good> good, Amount howMuch, Line why)
    {
        change.Gain(Holdings.Of(good), howMuch, why);
        Write(change, Holdings.Of(good), page => page with { Made = page.Made + howMuch });
    }

    /// <summary>Work or needs use it up. Wanted is what they would have used, had there been enough.</summary>
    public static void Use(this Change change, Key<Good> good, Amount howMuch, Amount wanted, Line why)
    {
        Holding what = Holdings.Of(good);
        if (howMuch > wanted) throw new ArgumentOutOfRangeException(nameof(wanted));
        change.Take(what, howMuch, why);
        Write(change, what, page => page with { Used = page.Used + howMuch, Wanted = page.Wanted + wanted });
        if (howMuch > Amount.Zero && change.Now.Held(what) == Amount.Zero) change.Tell(new RanOut(good));
    }

    /// <summary>Exactly this much. Whoever takes has looked before: too little is a fault of the program.</summary>
    public static void Take(this Change change, Holding what, Amount howMuch, Line why)
    {
        if (howMuch > Amount.Zero && howMuch > change.Now.Free(what)) throw new InvalidOperationException($"{why.Key}: {howMuch} {what} to take and {change.Now.Free(what)} free.");
        Move(change, what, -NotLess(howMuch), why);
    }

    /// <summary>What there is, at most this much. Says how much it was.</summary>
    public static Amount TakeUpTo(this Change change, Holding what, Amount howMuch, Line why)
    {
        Amount free = change.Now.Free(what), taken = free <= Amount.Zero ? Amount.Zero : free < howMuch ? free : howMuch;
        change.Take(what, taken, why);
        return taken;
    }

    /// <summary>Wages, and nothing else: they are paid also when it brings the fort into debt.</summary>
    public static void Owe(this Change change, Amount gold, Line why)
    {
        bool wasInDebt = change.Now.Held(Holdings.Gold) < Amount.Zero;
        Move(change, Holdings.Gold, -NotLess(gold), why);
        if (!wasInDebt && change.Now.Held(Holdings.Gold) < Amount.Zero) change.Tell(new FellInDebt());
    }

    /// <summary>Takes it out of the stock until the week ends: then it is delivered, unless it is taken back before.</summary>
    public static Id<SetAside> Promise(this Change change, Seq<Price> what, Line toWhom)
    {
        foreach (Price price in what) change.Take(price.What, price.HowMuch, toWhom);
        return PutAside(change, SetAsideKind.Promised, what, toWhom);
    }

    public static void TakeBack(this Change change, Id<SetAside> id)
    {
        foreach (Price price in TakeRow(change, id, SetAsideKind.Promised).What) change.Gain(price.What, price.HowMuch, PromisedBack);
    }

    /// <summary>It goes for good, and what was promised is what goes.</summary>
    public static Seq<Price> Deliver(this Change change, Id<SetAside> id) => TakeRow(change, id, SetAsideKind.Promised).What;

    /// <summary>For what is counted anew and not paid or earned: Prestige each week, the start of a game.</summary>
    public static void SetHeld(this Change change, Holding what, Amount howMuch)
    {
        if (what == Holdings.Gold && howMuch != Rounding.DownToWhole(howMuch.Hundredths, 1)) throw new ArgumentOutOfRangeException(nameof(howMuch), $"Gold is whole, not {howMuch}.");
        if (howMuch == Amount.Zero) change.Drop(StockState.Held, what);
        else change.Put(StockState.Held, what, new(howMuch));
    }

    internal static void Move(Change change, Holding what, Amount by, Line why)
    {
        if (by == Amount.Zero) return;
        change.SetHeld(what, change.Now.Held(what) + by);
        Write(change, what, page => page with { Entries = Added(page.Entries, new(by, why)) });
    }

    /// <summary>What comes or goes for the same reason is one line of the book, however many tiles it came from.</summary>
    private static Seq<Entry> Added(Seq<Entry> entries, Entry one)
    {
        Entry[] all = [.. entries];
        int same = Array.FindIndex(all, entry => entry.Why == one.Why && entry.Amount > Amount.Zero == one.Amount > Amount.Zero);
        if (same < 0) return [.. all, one];
        all[same] = all[same] with { Amount = all[same].Amount + one.Amount };
        return Seq.Of<Entry>(all);
    }

    private static void Write(Change change, Holding what, Func<BookPage, BookPage> write) => change.Put(StockState.ThisWeek, what, write(change.Now.ThisWeek(what)));

    private static Id<SetAside> PutAside(Change change, SetAsideKind kind, Seq<Price> what, Line why)
    {
        Id<SetAside> id = change.NewId<SetAside>();
        change.Put(StockState.SetAside, id, new(id, kind, what, why));
        return id;
    }

    private static SetAside TakeRow(Change change, Id<SetAside> id, SetAsideKind kind)
    {
        if (change.Now.SetAside(id) is not { } row || row.Kind != kind) throw new InvalidOperationException($"Nothing is {kind} under number {id.Number}.");
        change.Drop(StockState.SetAside, id);
        return row;
    }

    private static Amount NotLess(Amount howMuch) => howMuch >= Amount.Zero ? howMuch : throw new ArgumentOutOfRangeException(nameof(howMuch));
}
