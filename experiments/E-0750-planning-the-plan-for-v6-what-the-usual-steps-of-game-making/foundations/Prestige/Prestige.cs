using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Work;
namespace Misfits.Prestige;

public sealed record GoodsEverMade(ImmutableSortedSet<Key<GoodDef>> Goods);

/// <summary>The Garden's own bonus: more output for each kind of good ever made. It stands above Work and yet raises Work's number.</summary>
public sealed class PrestigeModule : Module
{
    internal static readonly Pen<GoodsEverMade> Pen = new("garden", 1, new([]));
    public static readonly Part<GoodsEverMade> Garden = Pen.Part;
    public override void Add(Registry to)
    {
        to.Part(Garden);
        to.Hear<Made>((x, f) => { var was = x.Now.Of(Garden); if (!was.Goods.Contains(f.Good)) x.Set(Pen, new(was.Goods.Add(f.Good))); });
        to.Gives((r, stat) => stat == WorkModule.Output.Name ? [new Bonus(Line.Of("garden"), new AllRooms(), Amount.Zero, Share.Percent(r.Of(Garden).Goods.Count))] : []);
    }
}
