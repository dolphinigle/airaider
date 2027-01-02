using Misfits.Core;
using Misfits.Events;
using Misfits.Fight;
using Misfits.Fort;
using Misfits.Prestige;
using Misfits.Quests;
using Misfits.Records;
using Misfits.Stock;
using Misfits.Work;

namespace Misfits.Player;

/// <summary>All that the played games met of what there is, so that it can be said what nobody has tried yet.</summary>
internal sealed class Reached
{
    private readonly HashSet<Type> _commands = [], _facts = [];
    private readonly HashSet<string> _met = [];
    private readonly Dictionary<Type, TimeSpan> _longest = [];

    public bool HasDone(Type command) => _commands.Contains(command);

    /// <param name="after">The game as it is now that it is done.</param>
    public void Did(Reading after, Command command, Seq<Fact> told)
    {
        _commands.Add(command.GetType());
        foreach (Fact fact in told)
        {
            _facts.Add(fact.GetType());
            switch (fact)
            {
                case GoalDone done: Meet(done.Goal); break;
                case RungReached reached: Meet(reached.Rung); break;
                case TierReached reached: Meet(reached.Tier); break;
                case EventCame came: Meet(after.NewsStory(came.Story)!.Event); break;
                case SquadLeft { Quest: var quest }:
                    Meet(quest.Place);
                    Meet(quest.Difficulty);
                    foreach (Key<FoeMod> mod in quest.Mods) Meet(mod);
                    foreach (OnCard condition in quest.Conditions) Meet(condition.What);
                    break;
            }
        }
    }

    /// <summary>A click the player has to wait for is a fault too.</summary>
    public void Took(Command command, TimeSpan time)
    {
        if (time > _longest.GetValueOrDefault(command.GetType())) _longest[command.GetType()] = time;
    }

    public IEnumerable<string> Slowest(int howMany) => _longest.OrderByDescending(one => one.Value).Take(howMany).Select(one => $"  {one.Key.Name}: {one.Value.TotalMilliseconds:0.0} ms");

    /// <summary>What there is now, once a week.</summary>
    public void Stands(Reading now)
    {
        foreach (Building building in now.Buildings())
        {
            Meet(building.Kind);
            foreach (Upgrade upgrade in now.UpgradesOf(building.Kind)) Meet(upgrade.Kind);
        }
        foreach (Good good in now.Defs<Good>())
            if (now.EverMade(good.Key)) Meet(good.Key);
    }

    public IEnumerable<string> NeverMet(Reading content) =>
    [
        .. Of<BuildingKind>(content, "buildings"), .. Of<UpgradeKind>(content, "upgrades"), .. Of<Good>(content, "goods made"), .. Of<Goal>(content, "goals"), .. Of<Rung>(content, "steps of Prestige"),
        .. Of<Tier>(content, "tiers of Prestige"), .. Of<Difficulty>(content, "difficulties"), .. Of<Place>(content, "places"), .. Of<FoeMod>(content, "marks of foes"), .. Of<QuestCondition>(content, "conditions"),
        .. Of<Event>(content, "events"), .. Kinds<Command>("commands", _commands), .. Kinds<Fact>("facts", _facts),
    ];

    private void Meet<T>(Key<T> what) => _met.Add($"{typeof(T).Name}/{what}");

    private IEnumerable<string> Of<T>(Reading content, string name) where T : class, IRow<T>
    {
        string[] all = [.. content.Defs<T>().Select(row => row.Key.Name)], missing = [.. all.Where(key => !_met.Contains($"{typeof(T).Name}/{key}"))];
        return Said(name, all.Length, missing);
    }

    private static IEnumerable<string> Kinds<T>(string name, HashSet<Type> met)
    {
        Type[] all = [.. AppDomain.CurrentDomain.GetAssemblies().Where(one => one.GetName().Name!.StartsWith("Misfits.", StringComparison.Ordinal)).SelectMany(one => one.GetTypes()).Where(type => !type.IsAbstract && type.IsSubclassOf(typeof(T)))];
        return Said(name, all.Length, [.. all.Where(type => !met.Contains(type)).Select(type => type.Name).Order(StringComparer.Ordinal)]);
    }

    private static IEnumerable<string> Said(string name, int all, string[] missing) => [$"{name}: {all - missing.Length} of {all}", .. missing.Select(one => "  " + one), ""];
}
