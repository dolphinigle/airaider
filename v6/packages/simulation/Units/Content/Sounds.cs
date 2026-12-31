using Misfits.Core;

namespace Misfits.Units;

/// <summary>What of a figure is heard: how a blow starts, how it lands, what is struck, what rattles along; the work, and what sounds beside it.</summary>
public enum FigurePart { Start, Blow, Touches, Along, Work, Beside }

public enum Loudness { Normal, Soft, Loud }

/// <summary>A sound a figure can have, in one of its parts.</summary>
/// <param name="Called">Its name when the AI is asked.</param>
[Words("name")]
public sealed record FigureSound(Key<FigureSound> Key, FigurePart Part, string Called) : IRow<FigureSound>
{
    /// <summary>Names an AI made up that mean this one.</summary>
    public Seq<string> AlsoCalled { get; init; } = [];
    /// <summary>The game's sound; none is silence.</summary>
    public string? Sound { get; init; }
    public Key<FigureSoundGroup>? Group { get; init; }
    /// <summary>A blow of which one hears what the weapon is made of.</summary>
    public bool HearsMaterial { get; init; }
    /// <summary>It comes back every now and then instead of running on.</summary>
    public bool NowAndThen { get; init; }
}

/// <summary>Where the player finds a sound when they pick one.</summary>
[Words("name")]
public sealed record FigureSoundGroup(Key<FigureSoundGroup> Key) : IRow<FigureSoundGroup>;

public sealed record AttackSounds(Key<FigureSound> Start, Key<FigureSound> Blow)
{
    /// <summary>None: light or plain force, nothing is struck.</summary>
    public Key<FigureSound>? Touches { get; init; }
    public Seq<Key<FigureSound>> Along { get; init; } = [];
    public Loudness Loud { get; init; }
}

/// <summary>What a look sounds like. What isn't said is silent.</summary>
public sealed record LookSounds(AttackSounds Attack)
{
    public Key<FigureSound>? Work { get; init; }
    public Loudness WorkLoud { get; init; }
    public Key<FigureSound>? WorkBeside { get; init; }
    public Key<FigureSound>? Leisure { get; init; }
}

/// <summary>What one person's figures sound like, each by itself. None: as without it.</summary>
public sealed record OwnSounds
{
    public AttackSounds? Attack { get; init; }
    public WorkSounds? Work { get; init; }
    public LeisureSound? Leisure { get; init; }

    /// <summary>These, and the others where there are none here.</summary>
    internal OwnSounds Over(OwnSounds others) => new() { Attack = Attack ?? others.Attack, Work = Work ?? others.Work, Leisure = Leisure ?? others.Leisure };

    internal OwnSounds Only(Func<Figure, bool> which) => new() { Attack = which(Figure.Attack) ? Attack : null, Work = which(Figure.Work) ? Work : null, Leisure = which(Figure.Leisure) ? Leisure : null };

    internal LookSounds On(LookSounds look) => look with
    {
        Attack = Attack ?? look.Attack,
        Work = Work is null ? look.Work : Work.Work,
        WorkLoud = Work?.Loud ?? look.WorkLoud,
        WorkBeside = Work is null ? look.WorkBeside : Work.Beside,
        Leisure = Leisure is null ? look.Leisure : Leisure.Sound,
    };
}

/// <summary>Both can be silent.</summary>
public sealed record WorkSounds(Key<FigureSound>? Work, Loudness Loud, Key<FigureSound>? Beside);

public sealed record LeisureSound(Key<FigureSound>? Sound);

/// <summary>The attack of whoever the AI gave none.</summary>
public sealed record StandInSounds(Key<StandInSounds> Key, AttackSounds Attack) : IRow<StandInSounds>
{
    /// <summary>What they fight as; none: they are no fighter.</summary>
    public Key<Skill>? Class { get; init; }
}
