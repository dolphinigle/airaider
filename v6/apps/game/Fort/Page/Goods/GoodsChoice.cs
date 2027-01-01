using Misfits.Core;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Goods;

/// <summary>How a good's week goes.</summary>
internal enum GoodsState { OutOrShort, RunningOut, Growing, Steady, NotUsed }

internal enum GoodsOrder { Workplace, Tier, Name, Stock, Change }

/// <summary>Goods that stand together. Only those of a building or a tier have a heading.</summary>
internal sealed record GoodsGroup(string Key, GoodsOfView? Maker, int? Tier, Seq<GoodCardView> Goods)
{
    public bool HasHead => Maker is not null || Tier is not null;
    /// <summary>What is still seen of it when it is closed.</summary>
    public IEnumerable<GoodCardView> Troubled => Goods.Where(card => card.Good.IsOut || card.Good.IsShort).OrderBy(card => card.Good.Stock);
}

/// <summary>Which goods the page shows, and in which order (points 3798, 3803).</summary>
/// <param name="IsTurned">The same order from its other end.</param>
internal sealed record GoodsChoice(Seq<GoodsState> States, Seq<int> Tiers, Seq<UseKind> Uses, bool ShowsLocked, GoodsOrder Order, bool IsTurned)
{
    public static readonly GoodsChoice All = new([], [], [], false, GoodsOrder.Workplace, false);

    public GoodsChoice Turned(GoodsState state) => this with { States = Turned(States, state) };
    public GoodsChoice Turned(int tier) => this with { Tiers = Turned(Tiers, tier) };
    public GoodsChoice Turned(UseKind use) => this with { Uses = Turned(Uses, use) };
    /// <summary>The order that is chosen already is turned round.</summary>
    public GoodsChoice By(GoodsOrder order) => this with { Order = order, IsTurned = order == Order && !IsTurned };

    public static bool Is(GoodCardView card, GoodsState state) => !card.IsLocked && state switch
    {
        GoodsState.OutOrShort => card.Good.IsOut || card.Good.IsShort,
        GoodsState.RunningOut => card.Good is { IsOut: false, IsShort: false, Weeks: not null },
        GoodsState.Growing => card.Good.Change > Amount.Zero,
        GoodsState.Steady => card.Good.Change == Amount.Zero && card.Good.Needed > Amount.Zero,
        _ => card.IsIdle,
    };

    /// <param name="name">Of a good, in the player's words.</param>
    public Seq<GoodsGroup> Groups(GoodsPageView page, Func<Line, string> name)
    {
        IEnumerable<GoodsGroup> groups;
        IEnumerable<GoodCardView> all = page.Makers.SelectMany(maker => maker.Goods).Where(Shows);
        if (Order == GoodsOrder.Workplace) groups = page.Makers.Select(maker => new GoodsGroup(maker.Building.Name, maker, null, maker.Goods.Where(Shows).ToSeq()));
        else if (Order == GoodsOrder.Tier) groups = all.GroupBy(card => card.Tier).OrderBy(tier => tier.Key).Select(tier => new GoodsGroup($"tier-{tier.Key}", null, tier.Key, tier.ToSeq()));
        else
        {
            GoodCardView[] sorted = [.. all.OrderBy(card => name(card.Good.Name), StringComparer.CurrentCulture)];
            sorted = Order switch { GoodsOrder.Stock => [.. sorted.OrderBy(card => card.Good.Stock)], GoodsOrder.Change => [.. sorted.OrderBy(card => card.Good.Change)], _ => sorted };
            if (IsTurned) Array.Reverse(sorted);
            return sorted.Length == 0 ? [] : [new("all", null, null, sorted.OrderBy(card => card.IsLocked).ToSeq())];
        }
        groups = groups.Where(group => group.Goods.Count > 0);
        return (IsTurned ? groups.Reverse() : groups).ToSeq();
    }

    private bool Shows(GoodCardView card) => (ShowsLocked || !card.IsLocked) && (States.Count == 0 || States.Any(state => Is(card, state))) && (Tiers.Count == 0 || Tiers.Contains(card.Tier)) && (Uses.Count == 0 || Uses.Any(card.UsedFor.Contains));

    private static Seq<T> Turned<T>(Seq<T> all, T one) => all.Contains(one) ? all.Where(other => !EqualityComparer<T>.Default.Equals(other, one)).ToSeq() : [.. all, one];
}
