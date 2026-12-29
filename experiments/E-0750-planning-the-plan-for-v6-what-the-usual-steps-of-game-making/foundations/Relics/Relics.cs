using Misfits.Core;
using Misfits.Units;
namespace Misfits.Relics;

/// <summary>What a relic does is content: the name of a number and how much. This module doesn't know who uses that number.</summary>
public sealed record Relic(Id<Relic> Id, string Stat, Share Times, Id<Unit>? Holder);

public sealed record Everybody : Whom;

public sealed class RelicsModule : Module
{
    internal static readonly TablePen<Id<Relic>, Relic> Pen = new("relics", 1);
    public static readonly Table<Id<Relic>, Relic> Relics = Pen.Table;
    /// <summary>What all relics' gifts are multiplied by. Itself a number others may raise.</summary>
    public static readonly Stat<string> Strength = new("relics.strength", (_, _) => [new Everybody()]);
    public override void Add(Registry to)
    {
        to.Part(Relics);
        to.Gives((r, stat) => r.Of(Relics).Values.Where(k => k.Holder is not null && k.Stat == stat)
            .Select(k => new Bonus(Line.Of("relic", k.Id.ToString()), new ThatUnit(k.Holder!.Value), Amount.Zero, new((k.Times.Parts * r.Raise(Strength, "", Amount.Of(1)).Total.Hundredths) / 100))));
        to.Hear<UnitLeft>((x, f) => { foreach (Relic k in x.Now.Of(Relics).Values.Where(k => k.Holder == f.Unit)) Find(x, k with { Holder = null }); });
    }
    public static void Find(Change x, Relic k) => x.Put(Pen, k.Id, k);
}
