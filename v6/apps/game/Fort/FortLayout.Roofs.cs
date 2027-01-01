using Godot;
using Misfits.Fort;

namespace Misfits.Game.Fort;

/// <summary>Roofs with their windows and flags, stairs, and what stands in the yard.</summary>
public sealed partial class FortLayout
{
    private const float RoofDepth = .3f, Overlap = 36;
    /// <summary>
    /// So far from the fort's middle one can look, to both sides: as wide as the accepted picture of the land with the fort in it (concept-art.md "The land round
    /// the fort"). The palisade runs on to there, so a fort never stands lost on empty ground (4288).
    /// </summary>
    private const float LandEnd = LandPicture.Reaches * LandPicture.Unit;
    private const float PalisadeOver = 40;

    // What stands before the palisade: which, how far from the fort's wall, and whether it is mirrored.
    private static readonly (string Name, float Away, bool IsFlipped)[] OnTheLeft =
        [("yard-2", 560, false), ("cart", 1400, false), ("yard-0", 2110, false), ("yard-4", 2600, false), ("yard-6", 3300, false)];
    private static readonly (string Name, float Away, bool IsFlipped)[] OnTheRight =
        [("yard-1", 1500, false), ("yard-3", 2060, false), ("woodpile", 2580, false), ("yard-5", 3400, false)];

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

    private void Stair(Flight stair)
    {
        int design = new[] { 0, 1, 2, 0 }[(int)(Chance((int)(stair.Along * 4), stair.Storey, 7) * 4)];
        Put(Band.Stairs, $"stair-{design}", new(stair.Along * Column, FloorOf(stair.Storey) - 14), new() { IsBelow = stair.Storey < 0, IsFlipped = !stair.RisesRight });
    }

    /// <summary>The company's banner hangs on two inner walls of the highest hall, or beside a narrow tower where no lower roof is in its way.</summary>
    private HashSet<Spot> Cloths()
    {
        if (_roofs.MaxBy(roof => roof.Storey) is not { Storey: > 0, IsCrown: true } hall) return [];
        IEnumerable<int> walls = hall.Count switch
        {
            1 => new[] { hall.First, hall.First + 1 }.Where(wall => _outline.Top(wall == hall.First ? wall - 1 : wall) < hall.Storey - 1),
            2 => [hall.First + 1],
            _ => [hall.First + 1, hall.First + hall.Count - 1],
        };
        return [.. walls.Select(wall => new Spot(wall, hall.Storey))];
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
        List<int> onGround = [.. Enumerable.Range(_outline.First, _outline.Last - _outline.First + 1).Where(column => _outline.HasFloor(column, 0))];
        if (onGround.Count == 0) return;
        float left = onGround[0] * Column, right = (onGround[^1] + 1) * Column;
        Pole(left - 960);
        // An open place beside the fort lies before the palisade, so that no gap is left there.
        List<int> walled = onGround.FindAll(column => _outline.HasWalls(column, 0)) is { Count: > 0 } some ? some : onGround;
        float from = walled[0] * Column, to = (walled[^1] + 1) * Column;
        Palisade("pal-wide", from, -1, from - (GateAt - LandEnd));
        // The way into the yard.
        Palisade("pal-gate", to, 1, GateAt + LandEnd - to);
        foreach ((string name, float away, bool isFlipped) in OnTheLeft) Stand(name, left - away, isFlipped);
        foreach ((string name, float away, bool isFlipped) in OnTheRight) Stand(name, right + away, isFlipped);

        // However the roofs are, the company's flag flies beside the Gate's palisade (flag-art.md: tied a little under the knob).
        void Pole(float at)
        {
            Vector2 size = new(60, 1500), foot = new(30, 1488);
            _items.Add(new(Band.Yard, 0, "flag/pole", new(new Vector2(at, 22) - foot, size)));
            _flags.Add(new(new(at + 7, 22 - foot.Y + 42), 520, IsHanging: false, 0));
        }

        // From the fort's wall until nobody can see it any more; every other one turned round. The Gate's is narrower than the rest, and each reaches over the one before, the first over the wall.
        void Palisade(string first, float wall, int outwards, float reaches)
        {
            string name = first;
            float from = -PalisadeOver;
            for (bool isFlipped = false; from < reaches; isFlipped = !isFlipped)
            {
                Stand(name, wall + outwards * (from + Wide(name) / 2), isFlipped);
                from += Wide(name) - PalisadeOver;
                name = "pal-wide";
            }
        }

        float Wide(string name) => _pieces.Bare(name).Size.X * ScaleOf(name)!.Value;

        float? ScaleOf(string name) => _pieces.Tall(name) / _pieces.Bare(name).Size.Y;

        void Stand(string name, float at, bool isFlipped)
        {
            if (_pieces.Find(name) is null || ScaleOf(name) is not { } scale) return;
            Put(Band.Yard, name, new(at, 22), new() { Scale = scale, IsFlipped = isFlipped });
        }
    }
}
