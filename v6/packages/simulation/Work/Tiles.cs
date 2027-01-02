using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Work;

/// <summary>What keeps a tile from more work, or from any.</summary>
public enum TileStop
{
    /// <summary>It is worked all week.</summary>
    None,
    Empty,
    /// <summary>The building can't make it yet.</summary>
    Locked,
    OutOfSeason,
    /// <summary>There is as much as the player wants.</summary>
    Reached,
    /// <summary>Something it is made of is gone.</summary>
    GoodsShort,
    NobodyHere,
    /// <summary>Nobody here has the level the good asks for.</summary>
    NobodyAble,
    /// <summary>The tiles before it took all the work of those who could.</summary>
    NoWorkLeft,
}

/// <summary>What becomes of one tile in a week.</summary>
/// <param name="Filled">Of the work a tile can take.</param>
/// <param name="Uses">Of each good its recipe is made of, in that order.</param>
/// <param name="By">Who works on it.</param>
/// <param name="Missing">Only when goods stop it: which.</param>
public sealed record TileWeek(int Number, Key<Recipe>? Recipe, Share Filled, Amount Makes, Seq<Amount> Uses, Seq<Id<Unit>> By, TileStop Stop, Seq<Key<Good>> Missing)
{
    /// <summary>What it would have used of each, had nothing been short. What it did use can be more: then the tiles before it left their work to it.</summary>
    public Seq<Amount> Wants { get; init; } = [];
}

/// <summary>Something that would have been made, had these been there.</summary>
public sealed record PassedOver(Holding What, Seq<Key<Good>> Missing);

/// <summary>A week of all tiles of a building.</summary>
/// <param name="Taken">The work the tiles take.</param>
/// <param name="Wasted">What is left over.</param>
public sealed record TilePlan(Seq<TileWeek> Tiles, Amount Taken, Amount Wasted, Seq<PassedOver> PassedOver);

/// <summary>Goods as they will be: what one tile makes, the next can use.</summary>
internal sealed class Shelf(Reading reading)
{
    private readonly Dictionary<Holding, Amount> _changed = [];

    public Amount this[Holding what]
    {
        get => _changed.TryGetValue(what, out Amount amount) ? amount : reading.Free(what);
        set => _changed[what] = value;
    }

    public Amount this[Key<Good> good]
    {
        get => this[Holdings.Of(good)];
        set => this[Holdings.Of(good)] = value;
    }

    /// <summary>What it is made of and isn't there, or not enough to make anything.</summary>
    public Seq<Key<Good>> Missing(Recipe recipe)
    {
        List<Key<Good>>? missing = null;
        for (int one = 0; one < recipe.From.Count; one++)
            if (this[recipe.From[one]] / recipe.Takes[one] <= Amount.Zero) (missing ??= []).Add(recipe.From[one]);
        return missing?.ToSeq() ?? [];
    }
}

/// <summary>
/// Who is there and what work each has left. The least able go first, so the best are left for what only they can do. Asked several times for
/// every tile of every building, so it goes straight through them.
/// </summary>
internal sealed class Hands
{
    private readonly (Worker Who, Share Left)[] _hands;

    public Hands(Seq<Worker> workers) => _hands = [.. workers.OrderBy(worker => worker.Level).Select(worker => (worker, worker.Work.AsShare()))];

    public bool AreHere => _hands.Length > 0;
    public Share Left => LeftFor(1);

    public bool AnyoneFor(int level)
    {
        foreach ((Worker who, _) in _hands)
            if (CanDo(who, level)) return true;
        return false;
    }

    public Share LeftFor(int level)
    {
        Share sum = Share.None;
        foreach ((Worker who, Share left) in _hands)
            if (CanDo(who, level)) sum += left;
        return sum;
    }

    public Seq<Id<Unit>> Take(Share work, int level)
    {
        List<Id<Unit>> by = [];
        for (int one = 0; one < _hands.Length && work > Share.None; one++)
        {
            (Worker who, Share left) = _hands[one];
            Share takes = left < work ? left : work;
            if (takes <= Share.None || !CanDo(who, level)) continue;
            _hands[one] = (who, left - takes);
            work -= takes;
            by.Add(who.Unit);
        }
        return by.ToSeq();
    }

    // The first level asks for nothing.
    private static bool CanDo(Worker who, int level) => level <= 1 || who.Level >= Amount.Of(level);
}

/// <summary>How much comes of work. All is multiplied first and rounded once.</summary>
internal readonly record struct Pace(Share Effectiveness, Share GoodsMade, Share OutputTimes)
{
    private const int Hundredths = 100;
    private static readonly Int128 Whole = (Int128)Share.Whole * Share.Whole * Share.Whole;
    private Int128 All => (Int128)Effectiveness.Parts * GoodsMade.Parts * OutputTimes.Parts;

    public Amount Makes(Recipe recipe, Share filled) => new(Rounding.Divide(filled.Parts * All * Hundredths, recipe.Work.Parts * Whole));

    /// <summary>The work it takes to make so much, on a tile that is filled as far as this at most.</summary>
    public Share Filled(Recipe recipe, Amount makes, Share atMost)
    {
        if (All == 0) return atMost;
        Share filled = new(Rounding.Divide(makes.Hundredths * Whole * recipe.Work.Parts, All * Hundredths));
        return filled < atMost ? filled : atMost;
    }
}

/// <summary>Works out a week of the tiles, one after the other. It carries nothing out: the week does, and the screens show it before.</summary>
internal sealed class TilePlanner(Reading reading, Building building, Painting painting, Seq<Worker> workers, Pace pace, Shelf shelf)
{
    private readonly Hands _hands = new(workers), _handsIfNothingWereShort = new(workers);
    private readonly Season _season = reading.SeasonOf(reading.Week());

    public TilePlan Plan(int tiles)
    {
        AutoPainter? auto = painting.IsAuto ? new(reading, building, painting, shelf, _hands) : null;
        List<TileWeek> weeks = [];
        for (int number = 0; number < tiles; number++)
        {
            Key<Recipe>? painted = painting.Tiles.TryGetValue(number, out Key<Recipe> recipe) ? recipe : null;
            weeks.Add(Week(number, auto is null ? painted : auto.Paint(painted)));
        }
        Amount staff = workers.Aggregate(Amount.Zero, (sum, worker) => sum + worker.Work);
        Amount taken = Amount.Of(1) * weeks.Aggregate(Share.None, (sum, week) => sum + week.Filled);
        return new(weeks.ToSeq(), taken, staff - taken, auto?.PassedOver ?? []);
    }

    private TileWeek Week(int number, Key<Recipe>? painted)
    {
        if (painted is null) return Stopped(TileStop.Empty);
        Recipe recipe = reading.Def(painted.Value);
        if (!reading.IsUnlocked(recipe)) return Stopped(TileStop.Locked);
        if (recipe.NotIn.Contains(_season.Key)) return Stopped(TileStop.OutOfSeason);
        Amount? room = painting.LimitsOf(recipe.Makes).Until - Counted(recipe.Makes);
        if (room <= Amount.Zero) return Stopped(TileStop.Reached);
        if (shelf.Missing(recipe) is { Count: > 0 } missing) return Stopped(TileStop.GoodsShort) with { Missing = missing, Wants = Wants(recipe, room) };
        int level = reading.LevelFor(recipe.Makes);
        if (!_hands.AreHere) return Stopped(TileStop.NobodyHere);
        if (!_hands.AnyoneFor(level)) return Stopped(TileStop.NobodyAble);
        Share left = _hands.LeftFor(level);
        if (left <= Share.None) return Stopped(TileStop.NoWorkLeft);
        return Worked(number, recipe, level, left < Share.All ? left : Share.All, room);

        TileWeek Stopped(TileStop stop) => new(number, painted, Share.None, Amount.Zero, [], [], stop, []);
    }

    /// <summary>It makes what the work gives, less when the good reaches its end or something it is made of runs out.</summary>
    private TileWeek Worked(int number, Recipe recipe, int level, Share work, Amount? room)
    {
        Seq<Amount> wants = Wants(recipe, room);
        Amount makes = pace.Makes(recipe, work);
        TileStop stop = work < Share.All ? TileStop.NoWorkLeft : TileStop.None;
        if (room < makes) (makes, stop) = (room.Value, TileStop.Reached);
        Amount[] enoughFor = [.. recipe.From.Select((good, one) => shelf[good] / recipe.Takes[one])];
        if (enoughFor.Any(enough => enough < makes)) (makes, stop) = (enoughFor.Min(), TileStop.GoodsShort);
        bool isShort = stop == TileStop.GoodsShort;
        // What stops it is used to the last bit, so no crumb is left over that could never be used.
        Amount[] uses = [.. recipe.From.Select((good, one) => isShort && enoughFor[one] == makes || makes * recipe.Takes[one] > shelf[good] ? shelf[good] : makes * recipe.Takes[one])];
        Share filled = stop is TileStop.Reached or TileStop.GoodsShort ? pace.Filled(recipe, makes, work) : work;
        for (int one = 0; one < uses.Length; one++) shelf[recipe.From[one]] -= uses[one];
        shelf[recipe.Makes] += makes;
        return new(number, recipe.Key, filled, makes, uses.ToSeq(), _hands.Take(filled, level), stop, isShort ? recipe.From.Where((_, one) => enoughFor[one] == makes).ToSeq() : []) { Wants = wants };
    }

    private Seq<Amount> Wants(Recipe recipe, Amount? room)
    {
        int level = reading.LevelFor(recipe.Makes);
        Share left = _handsIfNothingWereShort.LeftFor(level), work = left < Share.All ? left : Share.All;
        Amount makes = pace.Makes(recipe, work);
        if (room < makes) (makes, work) = (room.Value, pace.Filled(recipe, room.Value, work));
        _handsIfNothingWereShort.Take(work, level);
        return recipe.Takes.Select(takes => makes * takes).ToSeq();
    }

    /// <summary>A building that paints by itself keeps enough for the week to come, too.</summary>
    private Amount Counted(Holding what) => painting.IsAuto ? shelf[what] - reading.UsedInAWeek(what) : shelf[what];
}
