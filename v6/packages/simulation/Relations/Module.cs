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
        to.Part(RelationState.Children.Table);
        to.Part(RelationState.Courtship.Part);
        to.Part(RelationState.ChildrenSetting.Part);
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
        to.Fact<CloseTo>();
        to.Fact<ExpectingDue>();
        to.Fact<BirthDue>();
        to.Fact<BirthdayDue>();
        to.Fact<ReturnDue>();
        to.Fact<ChildBorn>();
        to.Fact<ChildLost>();
        to.Called<Child>(reading => reading.Of(RelationState.Children.Table).Keys, (reading, child) => new Word(reading.Child(child).Ticket?.Name.Given ?? ""));
        to.Said<OnTree>((reading, one) => reading.CalledOnTree(one.Person));
        to.Called<Person>(reading => reading.Of(RelationState.Kin.Table).Keys, (reading, person) => reading.CalledOnTree(person));
        BesideEachOther.Add(to);
        NewAndGone.Add(to);
        YourMarriage.Add(to);
        GrowingUp.Add(to);
        ParentsTogether.Add(to);
        TiedInContent.Add(to);
    }
}
