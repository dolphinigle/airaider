using Godot;

namespace Misfits.Game.Fort;

/// <summary>Roofs with their windows and flags, stairs, and what stands in the yard.</summary>
public sealed partial class FortLayout
{
    private const float RoofDepth = .3f, Overlap = 36;
    private const float YardEnd = 7080;

    // What stands beside the fort: which, how far from its wall, and whether it is mirrored.
    private static readonly (string Name, float Away, bool IsFlipped)[] OnTheLeft =
        [("pal-wide", 860, false), ("pal-wide", 2210, true), ("fence", 3900, false), ("yard-2", 560, false), ("cart", 1400, false), ("yard-0", 2110, false), ("yard-4", 2600, false), ("yard-6", 3300, false)];
    private static readonly (string Name, float Away, bool IsFlipped)[] OnTheRight =
        [("pal-gate", 830, false), ("pal-wide", 2150, false), ("fence", 3900, true), ("yard-1", 1500, false), ("yard-3", 2060, false), ("woodpile", 2580, false), ("yard-5", 3400, false)];

    private void RoofOn(Roof roof)
    {
        float left = roof.First * Column, right = left + roof.Count * Column, foot = FloorOf(roof.Storey) - RoomHigh;
        (float shift, float wider) = Reach(roof);
        Vector2 corner = new(roof.IsFlipped ? right - shift : left + shift, foot);
        Put(Band.Front, roof.Name, corner,
            new() { Scale = RoofScale, Wider = wider, IsFlipped = roof.IsFlipped, Cut = Between(roof.LeansLeft ? left + Overlap : -Endless, roof.LeansRight ? right - Overlap : Endless) }, roof.Storey + RoofDepth);
        Vector2 At(Vector2 on) => corner + new Vector2(on.X * RoofScale * wider * (roof.IsFlipped ? -1 : 1), on.Y * RoofScale);
        foreach ((Vector2 at, float wide) in _pieces.Windows(roof.Name)) _windows.Add(new(At(at), wide * RoofScale));
        foreach ((Vector2 at, float high) in _pieces.Poles(roof.Name))
        {
            FortItem drawn = _items[^1];
            Vector2 tip = new(drawn.IsFlipped ? drawn.Box.End.X - at.X * RoofScale * wider : drawn.Box.Position.X + at.X * RoofScale * wider, drawn.Box.Position.Y + (at.Y + 42) * RoofScale);
            _flags.Add(new(tip + new Vector2(7, 0), Math.Min(520, high * RoofScale * .68f), IsHanging: false, roof.Storey + RoofDepth));
        }
    }

    /// <summary>
    /// A roof's end brackets hang in front of the outer wall's corner. One that would reach past the wall's middle into the room has its roof widened a
    /// little, three hundredths at most.
    /// </summary>
    private (float Shift, float Wider) Reach(Roof roof)
    {
        const float Inwards = -20;
        if (_pieces.Lips(roof.Name) is not (_, { } far)) return (0, 1);
        float whole = roof.Count * Column, most = whole * .015f, right = far * RoofScale;
        float wanted = Math.Min(Math.Max(right, whole + Inwards), right + most * (roof.IsCrown ? 1 : 2));
        if (!roof.IsCrown || _pieces.Lips(roof.Name).Left is not { } near) return (0, wanted / right);
        float left = near * RoofScale, start = Math.Max(Math.Min(left, -Inwards), left - most), wider = (wanted - start) / (right - left);
        return (start - left * wider, wider);
    }

    private void Stair(int storey, int wall)
    {
        int design = new[] { 0, 1, 2, 0 }[(int)(Chance(wall * 4, storey, 7) * 4)];
        Put(Band.Stairs, $"stair-{design}", new(wall * Column, FloorOf(storey) - 14), new() { IsBelow = storey < 0, IsFlipped = Turn(storey + _stairs.TakeWhile(stair => stair != (storey, wall)).Count(stair => stair.Storey == storey), 2) == 1 });
    }

    /// <summary>The company's banner hangs on two inner walls of the highest hall, or beside a narrow tower where no lower roof is in its way.</summary>
    private HashSet<Place> Cloths()
    {
        if (_roofs.MaxBy(roof => roof.Storey) is not { Storey: > 0, IsCrown: true } hall) return [];
        IEnumerable<int> walls = hall.Count switch
        {
            1 => new[] { hall.First, hall.First + 1 }.Where(wall => _outline.Top(wall == hall.First ? wall - 1 : wall) < hall.Storey - 1),
            2 => [hall.First + 1],
            _ => [hall.First + 1, hall.First + hall.Count - 1],
        };
        return [.. walls.Select(wall => new Place(wall, hall.Storey))];
    }

    private void Hang(int wall, int storey)
    {
        if (_pieces.Rod($"wall-u{WallWithRod}") is not { } rod) return;
        Rect2 drawn = _items.FindLast(item => item.Band == Band.Front)!.Box;
        float scale = drawn.Size.X / rod.Whole.X;
        float wide = (rod.To - rod.From) * scale * .86f;
        _flags.Add(new(new(wall * Column - wide / 2, drawn.Position.Y + (rod.Down + 6) * drawn.Size.Y / rod.Whole.Y), wide, IsHanging: true, DepthOf(wall, storey)));
    }

    private void Yard()
    {
        List<int> onGround = [.. Enumerable.Range(_outline.First, _outline.Last - _outline.First + 1).Where(column => _outline.Has(column, 0))];
        if (onGround.Count == 0) return;
        float left = onGround[0] * Column, right = (onGround[^1] + 1) * Column;
        Pole(left - 960);
        foreach ((string name, float away, bool isFlipped) in OnTheLeft) Stand(name, left - away, isFlipped);
        foreach ((string name, float away, bool isFlipped) in OnTheRight) Stand(name, right + away, isFlipped);

        // However the roofs are, the company's flag flies beside the Gate's palisade (flag-art.md: tied a little under the knob).
        void Pole(float at)
        {
            Vector2 size = new(60, 1500), foot = new(30, 1488);
            _items.Add(new(Band.Yard, 0, "flag/pole", new(new Vector2(at, 22) - foot, size)));
            _flags.Add(new(new(at + 7, 22 - foot.Y + 42), 520, IsHanging: false, 0));
        }

        void Stand(string name, float at, bool isFlipped)
        {
            if (_pieces.Find(name) is not { } piece || _pieces.Tall(name) is not { } tall) return;
            float scale = tall / _pieces.Bare(name).Size.Y;
            // Nothing hangs over the end of the ground.
            if (Math.Abs(at - Middle) + piece.Size.X * scale / 2 <= YardEnd) Put(Band.Yard, name, new(at, 22), new() { Scale = scale, IsFlipped = isFlipped });
        }
    }
}
