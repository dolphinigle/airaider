using Misfits.Core;

namespace Misfits.Relations;

/// <summary>Two people during the step in which everybody meets. What doesn't change in it is reckoned once, since each pair of thousands is asked for again and again.</summary>
internal sealed class Twosome(RelationNumbers numbers, Heart first, Heart second, int naturalChemistry, Amount fixedOpinion)
{
    private Amount _meetings;

    public Heart First => first;
    public Heart Second => second;
    public PairOf Key => new(first.Unit, second.Unit);
    public Pair Pair { get; private set; } = Pair.Strangers;
    public int Chemistry => numbers.Together(naturalChemistry, Pair.Romance);
    public Amount Opinion => numbers.Together(fixedOpinion, Pair.Romance, _meetings);
    /// <summary>The latest this week, which may be why they stand as they do.</summary>
    public Meeting? MetNow { get; private set; }
    /// <summary>All that isn't settled by who they are comes out of these, so nobody else's luck changes theirs.</summary>
    public Dice? Dice { get; set; }

    /// <summary>As the week finds them: meetings of which nothing is left are forgotten.</summary>
    public void Begin(Pair pair, int week)
    {
        Pair = pair.Meetings.Count > 0 && IsOver(pair.Meetings[0]) ? pair with { Meetings = pair.Meetings.Where(meeting => !IsOver(meeting)).ToSeq() } : pair;
        foreach (Meeting meeting in Pair.Meetings) _meetings += numbers.LeftOf(meeting, week);

        bool IsOver(Meeting meeting) => week - meeting.Week >= numbers.Meetings.Fades;
    }

    public void Add(Meeting meeting)
    {
        MetNow = meeting;
        _meetings += meeting.Worth;
        Pair = Pair with { Meetings = [.. Pair.Meetings, meeting] };
    }

    /// <summary>Only the circle, which counts what somebody is to all others.</summary>
    public void Becomes(Pair pair) => Pair = pair;
}
