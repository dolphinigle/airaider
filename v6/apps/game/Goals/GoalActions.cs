using Misfits.Core;
using Misfits.Views;

namespace Misfits.Game.Goals;

/// <summary>What can be done from a goal, wherever it stands.</summary>
/// <param name="Leads">To where a step is done.</param>
/// <param name="Does">Puts it on the list, or takes it off.</param>
internal sealed record GoalActions(Action<GoalWay> Leads, Action<Command> Does);
