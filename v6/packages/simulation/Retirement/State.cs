using Misfits.Core;
using Misfits.Factions;
using Misfits.Units;

namespace Misfits.Retirement;

/// <summary>What became of somebody who retired. Made once: whoever comes back and retires again leads the same life as before.</summary>
/// <param name="Job">If the AI thought of another, the one of ours that is most like it.</param>
/// <param name="Title">What the paper says as they leave.</param>
public sealed record Epilogue(Key<NewJob> Job, Key<NewHome> Home, Key<Faction> Zone, HomePose Pose, Said Title, Letter Letter)
{
    /// <summary>What the AI calls the job. None: it is one of ours.</summary>
    public string? JobInWords { get; init; }
}

/// <summary>What they write to the fort: a greeting, what they do now, some memories, a farewell.</summary>
public abstract record Letter;

/// <summary>One put together from what is written for everybody like them.</summary>
/// <param name="Greeting">One that goes with any life, from 0. None: that of this life.</param>
public sealed record WrittenLetter(Key<LetterVoice> Voice, OneLife Life, int? Greeting, Seq<ToldMemory> Memories) : Letter;

/// <summary>Which of a voice's lives it is.</summary>
/// <param name="Number">From 0.</param>
public sealed record OneLife(Key<Skill> BestSkill, bool IsMaster, int Number);

/// <param name="Version">From 0.</param>
/// <param name="With">What goes into its text.</param>
public sealed record ToldMemory(Key<LetterMemory> Of, int Version, Seq<Slot> With);

public sealed record LetterFromAi(string Greeting, string Life, Seq<string> Memories, string Farewell) : Letter;

/// <summary>What somebody says about it in the paper. It stays as it was said, whatever becomes of who said it.</summary>
/// <param name="Line">A number that picks one of the lines they have for the moment.</param>
public sealed record Remark(Id<Unit> By, Tongue Tongue, Key<Moment> Moment, int Line)
{
    /// <summary>The AI's words in place of the line.</summary>
    public string? Says { get; init; }
    /// <summary>How the AI's words are said. None: as everything at this moment.</summary>
    public Key<Noise>? Sounds { get; init; }
}

/// <summary>The paper of a week: one may have retired, and one may be back.</summary>
public sealed record RetirementNews
{
    public Leaver? Leaver { get; init; }
    public Returner? Returner { get; init; }
}

/// <summary>All else of them stands in their epilogue.</summary>
/// <param name="Remark">None: nobody here got on with them.</param>
public sealed record Leaver(Id<Unit> Unit, Remark? Remark);

public sealed record Returner(Id<Unit> Unit, Said Title, Remark OwnWords, Remark? Remark);

/// <summary>Who was called back this week. Until it ends, they can be told to stay where they are.</summary>
internal sealed record Coming(Id<Unit>? Unit);

internal static class RetirementState
{
    public static readonly TablePen<Id<Unit>, Epilogue> Epilogues = new("epilogues", 1);
    /// <summary>By the week whose paper tells it. Old papers can be opened, so it is kept for good.</summary>
    public static readonly TablePen<int, RetirementNews> News = new("retirement-news", 1);
    public static readonly Pen<Coming> Coming = new("coming-back", 1, new(Unit: null));
}
