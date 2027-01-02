using Misfits.Core;
using Misfits.Game.Kit.Layers;
using Misfits.Views;

namespace Misfits.Game.Asked;

/// <summary>A thing in short, under the pointer: its name, and for what somebody is or has each effect with its number (D-1103 point 4812). The popup says the rest.</summary>
internal static class TopicTips
{
    public static Tip Of(TopicView view) => view.Topic switch
    {
        Topic.OfMark or Topic.OfPeople or Topic.OfInjury or Topic.OfMood => new(view.Name, view.Facts.Count == 0 ? view.Flavor : null) { Rows = view.Facts.Select(FactRow.TipOf).ToSeq() },
        Topic.OfEpithet => new(view.Name, view.Flavor),
        _ => new(view.Name),
    };
}
