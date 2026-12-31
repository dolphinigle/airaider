using Godot;
using Misfits.Fort;

namespace Misfits.Game.Fort;

/// <summary>Walls, walkways, railings and lamps, a storey at a time.</summary>
public sealed partial class FortLayout
{
    // One wall everywhere: bare or a little cracked are common, dressed ones rare. Behind stairs it is bare. Below the ground no two show the same stones.
    private static readonly int[][] Walls = [[0, 1, 8, 2, 0, 3], [2, 3, 0, 6, 2, 1], [4, 11, 2, 1, 4, 0], [1, 0, 3, 10, 1, 5]];
    private static readonly int[][] CellarWalls = [[0, 1, 12, 4, 7, 3], [5, 8, 2, 15, 9, 6], [10, 13, 11, 0, 16, 14]];
    private static readonly int[][] Edges = [[1, 0], [0, 2], [3, 1], [2, 4]], CellarEdges = [[0, 1], [2, 3], [1, 0]];
    private const int WallWithRod = 7, BareWalls = 6;
    /// <summary>Where the wall and the floor beside it end, from the middle of the outer wall.</summary>
    private const float FloorEnd = 172 * WallScale, RailEnd = 124 * WallScale, CellarEnd = 112;

    private void Front(int storey)
    {
        float floor = FloorOf(storey);
        bool isBelow = storey < 0;
        for (int column = _outline.First; column <= _outline.Last; column++)
        {
            if (!_outline.HasFloor(column, storey)) continue;
            float left = column * Column;
            bool isFlipped = Turn(column, 2) == 1;
            Put(Band.Walks, (storey == 0 ? "curb-" : "deck-") + Walk(Chance(column, storey, 5)), new(isFlipped ? left + Column : left, floor),
                new() { IsBelow = isBelow, IsFlipped = isFlipped, Wider = storey == 0 ? RoofScale : WalkScale });
            Put(Band.Rails, "rail-r" + Rail(Chance(column, storey, 6)), new(left, floor + _pieces.RailAhead(storey)), new() { IsBelow = isBelow, Wider = WalkScale });
            if (_outline.HasRoom(column, storey)) Lamp(column, storey);
        }
        for (int wall = _outline.First; wall <= _outline.Last + 1; wall++)
        {
            bool isLeft = _outline.HasWalls(wall - 1, storey), isRight = _outline.HasWalls(wall, storey);
            if (isLeft && isRight) InnerWall(wall, storey, floor);
            else if (isLeft || isRight) OuterWall(wall, storey, floor, isOnLeft: isRight);
            if (_outline.HasFloor(wall - 1, storey) != _outline.HasFloor(wall, storey)) EndOfWalk(wall, storey, floor, isOnLeft: _outline.HasFloor(wall, storey));
        }
    }

    private void InnerWall(int wall, int storey, float floor)
    {
        int[] row = storey < 0 ? CellarWalls[(-storey - 1) % CellarWalls.Length] : Walls[storey % Walls.Length];
        int design = _cloths.Contains(new(wall, storey)) ? WallWithRod : _stairs.Any(stair => stair.Storey == storey && Math.Abs(stair.Along - wall) < HalfStair) ? row[Turn(wall, row.Length)] % BareWalls : row[Turn(wall, row.Length)];
        Put(Band.Front, (storey < 0 ? "wall-d" : "wall-u") + design, new(wall * Column, floor), WallShape(wall, storey, floor, Chance(wall + 3, storey, 8) < .5f, 20), DepthOf(wall, storey));
        foreach (int side in new[] { -1, 1 })
            Put(Band.Rails, $"wrap-{1 + Turn(wall, 2)}", new(wall * Column + side * (Wall / 2 - 19), floor + 34), new() { IsBelow = storey < 0, Scale = .62f });
        if (design == WallWithRod) Hang(wall, storey);
    }

    /// <summary>The fort's end at the side: one single thicker wall; below the ground a prop with the rock round it.</summary>
    private void OuterWall(int wall, int storey, float floor, bool isOnLeft)
    {
        int side = isOnLeft ? 0 : 1;
        string name = storey < 0 ? $"edge-d{CellarEdges[(-storey - 1) % CellarEdges.Length][side]}" : $"edge-{(storey == 0 ? 'f' : 'u')}{Edges[storey % Edges.Length][side]}";
        Put(Band.Front, name, new(wall * Column, floor), WallShape(wall, storey, floor, !isOnLeft, storey == 0 ? -30 : 20), DepthOf(wall, storey));
    }

    /// <summary>The walkway and its railing run on over the outer wall; beside a lower roof they stop at the wall's face.</summary>
    private void EndOfWalk(int wall, int storey, float floor, bool isOnLeft)
    {
        float at = wall * Column, outwards = isOnLeft ? -1 : 1;
        int beside = _outline.Top(isOnLeft ? wall - 1 : wall);
        bool stops = storey < 0 || (beside >= 0 && storey <= beside + 1), isBelow = storey < 0;
        Rect2 Until(float far) => isOnLeft ? Between(at - far, Endless) : Between(-Endless, at + far);
        Rect2? cut = stops ? Until(isBelow ? CellarEnd : FloorEnd) : null;
        Shape shape = new() { IsBelow = isBelow, IsFlipped = !isOnLeft, Wider = WalkScale, Cut = cut };
        Put(Band.Walks, storey == 0 ? "edge-curb" : "edge-deck", new(stops ? at : at - outwards * (storey == 0 ? 58 : 46), floor), storey == 0 ? shape with { Wider = RoofScale } : shape);
        float rail = floor + _pieces.RailAhead(storey);
        Put(Band.Rails, $"edge-rail-r{Turn(storey, 2)}", new(at, rail), isBelow ? shape : shape with { Cut = Until(RailEnd) });
        Put(Band.Rails, "newel", new(at + outwards * (isBelow ? 88 : RailEnd), rail - 2), new() { IsBelow = isBelow, Scale = .36f });
    }

    private void Lamp(int column, int storey)
    {
        float ceiling = FloorOf(storey) - RoomHigh;
        Vector2 at = new((column + LampAt(new(column, storey))) * Column, ceiling + (storey == _outline.Top(column) ? 40 : -8));
        Put(Band.Lamps, $"lamp-{(int)(Chance(column, storey, 11) * 5)}", at, new() { IsBelow = storey < 0, Scale = .52f });
        _lamps.Add(new(at + new Vector2(0, 100), 190));
    }

    private static float LampAt(Spot place) => Turn(place.Column + place.Floor, 2) == 1 ? .2f : .8f;

    private Shape WallShape(int wall, int storey, float floor, bool isFlipped, float below) => new()
    {
        IsBelow = storey < 0,
        IsFlipped = isFlipped,
        Scale = WallScale,
        Taller = WallTall,
        // On the highest storey the wall ends under the roof; else it reaches up to the next floor.
        Cut = Between(-Endless, Endless, IsHighest(wall, storey) ? floor - RoomHigh - 6 : floor - Storey, floor + below),
    };

    // Under open floor there is no roof: the wall reaches up to it.
    private bool IsHighest(int wall, int storey) => Math.Max(_outline.Top(wall - 1), _outline.Top(wall)) == storey && !_outline.HasFloor(wall - 1, storey + 1) && !_outline.HasFloor(wall, storey + 1);

    // A roof lies in front of the walls it sits on and behind the walls of a taller part beside it.
    private float DepthOf(int wall, int storey) => IsHighest(wall, storey) ? storey : storey + .6f;

    private static char Walk(float chance) => chance switch { < .5f => 'a', < .68f => 'c', < .84f => 'd', _ => 'e' };
    private static char Rail(float chance) => chance switch { < .45f => '0', < .65f => '1', < .8f => '4', < .9f => '2', _ => '3' };
}
