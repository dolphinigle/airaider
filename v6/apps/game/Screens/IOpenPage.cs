using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.Screens;

/// <summary>A page that lies over the fort and lives on as the game does: after every command it is shown the whole again.</summary>
internal interface IOpenPage
{
    /// <param name="coming">What the week will bring. Null: it is still being worked out.</param>
    void Show(FortPageView fort, Forecast? coming);

    /// <returns>Whether Escape had something to go back from; otherwise the page closes.</returns>
    bool StepBack();
}
