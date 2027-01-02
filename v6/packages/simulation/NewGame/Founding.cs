using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Fort;
using Misfits.Prestige;
using Misfits.Quests;
using Misfits.Records;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.NewGame;

/// <summary>The pages of the start open, and everything on them is filled in already.</summary>
public sealed record NewCompany(PlayedBefore Before) : Command;

public sealed record PickDifficulty(Key<GameDifficulty> Difficulty) : Command;

public sealed record PickHome(Key<Place> Place) : Command;

/// <summary>The first day of the company.</summary>
public sealed record Begin : Command;

public sealed record CompanyBegan : Fact;

/// <summary>From the first page to the first day.</summary>
public static class Founding
{
    /// <summary>A company is being chosen, and none is there yet.</summary>
    public static bool IsChoosing(this Reading reading) => reading.Draft() is not null;

    /// <summary>Where the fort will stand.</summary>
    public static Key<Place> ChosenHome(this Reading reading) => reading.MustDraft().Home;

    internal static Draft? Draft(this Reading reading) => reading.Of(NewGameState.Draft.Part).It;

    internal static Draft MustDraft(this Reading reading) => reading.Draft() ?? throw new InvalidOperationException("No company is being chosen.");

    internal static void Add(Registry to)
    {
        to.Command<NewCompany>((reading, _) => reading.TheCompany() is null ? null : Refusal.Because("new-game/is-there"), (change, open) => Open(change, open.Before), throwsDice: true);
        WhileChoosing<PickDifficulty>(to, (_, _) => null, (change, pick) => change.SetCompany(company => company with { Difficulty = pick.Difficulty }));
        WhileChoosing<PickHome>(to, (reading, pick) => reading.CantSettle(pick.Place), (change, pick) => change.Draw(draft => draft with { Home = pick.Place }));
        WhileChoosing<Begin>(to, (reading, _) => reading.WhyNotBegin(), (change, _) => Start(change), throwsDice: true);
    }

    /// <summary>What can be done only before the company begins.</summary>
    internal static void WhileChoosing<T>(Registry to, Func<Reading, T, Refusal?> check, Action<Change, T> run, bool throwsDice = false) where T : Command =>
        to.Command((reading, command) => reading.IsChoosing() ? check(reading, command) : Refusal.Because("new-game/has-begun"), run, throwsDice);

    internal static void Draw(this Change change, Func<Draft, Draft> set) => change.Set(NewGameState.Draft, new(set(change.Now.MustDraft())));

    private static void Open(Change change, PlayedBefore before)
    {
        change.Christen();
        change.SetCompany(company => company with { MayCourtFromStart = before.MayCourt });
        Reading now = change.Now;
        Key<Place> home = change.Dice("where the fort stands").Pick([.. now.Defs<Place>().Select(place => place.Key).Where(place => now.CantSettle(place) is null)]);
        Dice dice = change.Dice("the first choices");
        SelfMade choices = new(dice.Pick([Gender.Man, Gender.Woman]), dice.Pick(now.Defs<People>(), people => people.Weight).Key, ImmutableSortedDictionary<Key<Skill>, Star>.Empty,
            now.Defs<AttributeKind>().ToImmutableSortedDictionary(attribute => attribute.Key, _ => Choosing.UsualAttribute), [], Style: null, Move: null);
        Wish any = new(null, null);
        change.Set(NewGameState.Draft, new(new(change.NewId<Unit>(), change.NewId<Unit>(), IsMade: false, any, new(1, any), choices, before.LastSelf, before, home)));
        change.PutYourself(isMade: false);
        change.PutYourself(isMade: true);
    }

    /// <summary>The first scenario, the usual difficulty, and a name and a flag by chance.</summary>
    internal static void Christen(this Change change)
    {
        Scenario scenario = change.Now.Defs<Scenario>()[0];
        change.Set(NewGameState.Company, new(new(scenario.Key, change.Now.Defs<GameDifficulty>().Single(one => one.IsDefault).Key, scenario.Names.Deal(change.Dice("the company's name")), change.Dice("the company's flag").Deal(change.Now), Dealt: 0)));
    }

    private static Refusal? WhyNotBegin(this Reading reading) => reading.MustDraft().IsMade && reading.PointsLeft() < 0 ? Refusal.Because("new-game/too-dear", ("over", Amount.Of(-reading.PointsLeft()))) : null;

    /// <summary>The fort before the people who need a bed, and they before the goals that ask for them.</summary>
    private static void Start(Change change)
    {
        Draft draft = change.Now.MustDraft();
        Scenario scenario = change.Now.Def(change.Now.TheCompany()!.Scenario);
        change.Found(scenario.Buildings);
        change.CloseWhatRungsOpen();
        change.SetHeld(Holdings.Gold, scenario.Gold);
        foreach ((Key<Good> good, Amount howMuch) in scenario.Goods) change.SetHeld(Holdings.Of(good), howMuch);
        foreach ((Holding what, Amount howMuch) in scenario.AlsoPaid.SelectMany(building => change.Now.Def(building).Build.Pays)) change.SetHeld(what, change.Now.Held(what) + howMuch);
        change.SettleAt(draft.Home);

        change.Unmake(draft.IsMade ? draft.FromDice : draft.FromChoices);
        Id<Unit> you = draft.IsMade ? draft.FromChoices : draft.FromDice;
        change.UseName(change.Now.Unit(you).Name);
        change.Join(you, Standing.Merc, Arrival.Start);
        // The player has seen them, so the AI may only add words.
        change.AskWords(you);

        change.BeginGoals(draft.Before.Goals.Select(goal => (goal.Goal, goal.Done)));
        foreach (Key<Decoration> decoration in draft.Before.Decorations) change.Win(decoration);
        change.Step(QuestsModule.DealFirstBoard);
        change.Set(NewGameState.Draft, new(null));
        change.Tell(new CompanyBegan());
    }
}
