using Misfits.Core;
using Misfits.Fort;

namespace Misfits.NewGame;

/// <summary>Name and flag can be changed, as often as the player likes and for free (D-1103 point 4702). While a company is chosen they always can.</summary>
public sealed record ChangesNameAndFlag : Ability;

public sealed record NameCompany(string Name) : Command;

/// <summary>An idea for a name, and another one than now.</summary>
public sealed record DealCompanyName : Command;

public sealed record SetFlag(Flag Flag) : Command;

public sealed record DealFlag : Command;

/// <summary>Never up again.</summary>
public sealed record LowerDifficulty(Key<GameDifficulty> To) : Command;

public sealed record CompanyRenamed(string Name) : Fact;

public sealed record FlagChanged : Fact;

public sealed record DifficultyLowered(Key<GameDifficulty> To) : Fact;

/// <summary>What the company is called, what it flies, and how hard its game is.</summary>
public static class Naming
{
    public const int LongestName = 28;
    /// <summary>They would be read as markup, on a screen or in a letter to the AI.</summary>
    private const string Markup = "{}<>[]*_#|`\"\\";

    /// <summary>Empty: no company was ever founded, as in a test.</summary>
    public static string CompanyName(this Reading reading) => reading.TheCompany()?.Name ?? "";

    public static Flag CompanyFlag(this Reading reading) => reading.TheCompany()?.Flag ?? reading.The<FlagNumbers>().Usual;

    public static GameDifficulty GameDifficulty(this Reading reading) => reading.TheCompany() is { } company ? reading.Def(company.Difficulty) : reading.Defs<GameDifficulty>().Single(one => one.IsDefault);

    public static Scenario Scenario(this Reading reading) => reading.TheCompany() is { } company ? reading.Def(company.Scenario) : reading.Defs<Scenario>()[0];

    internal static TheCompany? TheCompany(this Reading reading) => reading.Of(NewGameState.Company.Part).It;

    /// <summary>None: the company may take another name and another flag.</summary>
    public static Refusal? WhyNotRename(this Reading reading) => reading.IsChoosing() || reading.Able<ChangesNameAndFlag>().Count > 0 ? null : Refusal.Because("new-game/needs-flagpole");

    internal static void SetCompany(this Change change, Func<TheCompany, TheCompany> set) => change.Set(NewGameState.Company, new(set(change.Now.TheCompany()!)));

    internal static void Add(Registry to)
    {
        OfCompany<NameCompany>(to, (reading, set) => reading.WhyNotRename() ?? Clean(set.Name) switch
        {
            "" => Refusal.Because("new-game/no-name"),
            { Length: > LongestName } => Refusal.Because("units/too-long", ("most", Amount.Of(LongestName))),
            _ => null,
        }, (change, set) => Call(change, Clean(set.Name)));
        OfCompany<DealCompanyName>(to, (reading, _) => reading.WhyNotRename(), (change, _) =>
        {
            Dice dice = change.NextDice("another name");
            string was = change.Now.CompanyName(), name = was;
            while (name == was) name = change.Now.Scenario().Names.Deal(dice);
            Call(change, name);
        }, throwsDice: true);
        OfCompany<SetFlag>(to, (reading, set) => reading.The<FlagNumbers>() is var flags && (set.Flag.Size < flags.Smallest || set.Flag.Size > flags.Largest) ? throw new ArgumentException("No emblem has this size.") : reading.WhyNotRename(),
            (change, set) => Fly(change, set.Flag));
        OfCompany<DealFlag>(to, (reading, _) => reading.WhyNotRename(), (change, _) => Fly(change, change.NextDice("another flag").Deal(change.Now)), throwsDice: true);
        OfCompany<LowerDifficulty>(to, (reading, lower) => reading.IsChoosing() || reading.Def(lower.To).Order <= reading.GameDifficulty().Order ? Refusal.Because("new-game/only-easier") : null, (change, lower) =>
        {
            change.SetCompany(company => company with { Difficulty = lower.To });
            change.Tell(new DifficultyLowered(lower.To));
        });
        to.Gives((reading, stat) => reading.TheCompany() is { } company ? reading.Give(stat, reading.Def(company.Difficulty).Bonuses, reading.NameOf(company.Difficulty), new WholeGame(), Cast.Nobody, Share.All) : []);
    }

    /// <summary>In one line and without signs of markup.</summary>
    private static string Clean(string name) => string.Join(' ', new string([.. name.Where(sign => !Markup.Contains(sign))]).Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries));

    internal static Dice NextDice(this Change change, string purpose)
    {
        change.SetCompany(company => company with { Dealt = company.Dealt + 1 });
        return change.Dice(purpose, change.Now.TheCompany()!.Dealt);
    }

    private static void Call(Change change, string name)
    {
        change.SetCompany(company => company with { Name = name });
        change.Tell(new CompanyRenamed(name));
    }

    private static void Fly(Change change, Flag flag)
    {
        change.SetCompany(company => company with { Flag = flag });
        change.Tell(new FlagChanged());
    }

    private static void OfCompany<T>(Registry to, Func<Reading, T, Refusal?> check, Action<Change, T> run, bool throwsDice = false) where T : Command =>
        to.Command((reading, command) => reading.TheCompany() is null ? Refusal.Because("new-game/no-company") : check(reading, command), run, throwsDice);
}
