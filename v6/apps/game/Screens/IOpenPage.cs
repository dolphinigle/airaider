using Misfits.Views;

namespace Misfits.Game.Screens;

/// <summary>A page that lies over the fort and lives on as the game does: after every command it is shown the whole again.</summary>
internal interface IOpenPage
{
    bool Show(FortPageView view);

    /// <returns>Whether Escape had something to go back from; otherwise the page closes.</returns>
    bool StepBack();
}
