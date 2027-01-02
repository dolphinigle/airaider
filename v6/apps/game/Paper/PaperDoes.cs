using Misfits.Core;
using Misfits.Quests;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Paper;

/// <summary>What can be done on a newspaper.</summary>
/// <param name="Closes">To the fort.</param>
/// <param name="ToQuest">To the board, where this one hangs.</param>
/// <param name="Opens">One of the small news, by its place.</param>
/// <param name="OpensStory">One of the front.</param>
/// <param name="OpensList">All the small news one under the other; those the column had no room for first.</param>
/// <param name="ToYear">To the page of a whole year.</param>
/// <param name="ToLetter">The whole letter of somebody who retired.</param>
internal sealed record PaperDoes(Action Closes, Action<Id<Quest>> ToQuest, Action<int> Opens, Action<FrontStory> OpensStory, Action<int> OpensList, Action<int> ToYear, Action<Id<Unit>> ToLetter);
