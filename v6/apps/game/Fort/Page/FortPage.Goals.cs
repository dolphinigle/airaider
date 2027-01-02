using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Goals;
using Misfits.Records;
using Misfits.Views;

namespace Misfits.Game.Fort.Page;

/// <summary>The player's goals at the top right of the plain fort, and the ways their steps lead here.</summary>
public sealed partial class FortPage
{
    private const float GoalsDown = 62;
    private readonly GoalCorner _goals;

    /// <summary>A goal was pressed.</summary>
    public event Action<Key<Goal>>? GoalPressed;

    internal GoalCorner Goals => _goals;

    /// <summary>Nothing of what was built last is still on its way.</summary>
    internal bool IsAtRest => _build.Came.IsCompleted && !HoldsSomebody;

    /// <summary>This layer, whatever there was before.</summary>
    internal void ShowLayer(Goes layer)
    {
        if (_tree.Visible) CloseTree();
        if (_layer != layer) Switch(layer);
    }

    /// <summary>The Build layer at this family, with this building in hand.</summary>
    internal void ToBuild(BuildFamily family, Key<BuildingKind>? building)
    {
        ShowLayer(Goes.Build);
        if (building is { } one) _build.Take(one);
        else _build.ShowFamily(family);
    }

    private void PlaceGoals(float goodsLeft) => Lie(_goals, new(goodsLeft - 12 - GoalCorner.Wide, MenuTop + GoalsDown, GoalCorner.Wide, 400));
}
