using Misfits.Core;

namespace Misfits.Relations;

/// <summary>Who feels what for whom, and who is family.</summary>
public sealed class RelationsModule : Module
{
    /// <summary>After the quest and the work, which say who was together; before Morale is set, so that this week's moods count in it.</summary>
    public static readonly Step PeopleMeet = new("people meet", MeetingEachOther.Run, ThrowsDice: true);

    public override void Add(Registry to)
    {
        to.Content<TraitInLove>("relations/traits");
        to.Content<Tie>("relations/ties");
        to.Numbers<RelationNumbers>("relations/numbers");
        ContentRules.Add(to);
        to.Part(RelationState.Pairs.Table);
        to.Part(RelationState.Kin.Table);
        to.Part(RelationState.BreakUps.Table);
        to.Fact<StatusChanged>();
        to.Fact<FellInLove>();
        to.Fact<MadeUp>();
        to.Fact<GotEngaged>();
        to.Fact<WeddingDue>();
        to.Fact<GotMarried>();
        to.Fact<InTrouble>();
        to.Fact<BrokeUp>();
        to.Fact<Divorced>();
        to.Fact<KinFound>();
        to.Fact<KinInChains>();
        to.Called<Person>(reading => reading.Of(RelationState.Kin.Table).Keys, (reading, person) => reading.CalledOnTree(person));
        BesideEachOther.Add(to);
        NewAndGone.Add(to);
        TiedInContent.Add(to);
    }
}
