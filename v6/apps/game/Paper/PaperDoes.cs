using Misfits.Core;
using Misfits.Quests;
using Misfits.Units;

namespace Misfits.Game.Paper;

/// <summary>What can be done on a newspaper.</summary>
/// <param name="Closes">To the fort.</param>
/// <param name="ToQuest">To the board, where this one hangs.</param>
/// <param name="Opens">One of the small news, by its place.</param>
/// <param name="ToYear">To the page of a whole year.</param>
/// <param name="ToLetter">The whole letter of somebody who retired.</param>
internal sealed record PaperDoes(Action Closes, Action<Id<Quest>> ToQuest, Action<int> Opens, Action<int> ToYear, Action<Id<Unit>> ToLetter);
