using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Battle;

/// <summary>A boss's name and life in a woodcut of their kind (D-1103 points 4481 to 4483, E-0801). When they fall for good it breaks (pictures midquest-4 and 5).</summary>
internal sealed partial class BossBar : Node2D
{
    private const int Splinters = 30, Parts = 11, MostLetters = 72, LeastLetters = 26;
    private const float LineHigh = .84f;
    private static readonly Color Blood = new("#cf2a24"), Shield = new("#3f9bea"), Lost = new("#ffd23e");
    private readonly string _name;
    private readonly BossFrame _frame;
    private readonly Inlay _picture;
    private readonly float _stands;
    private readonly Rect2 _whole, _slot, _plate;
    private float _lit = 1, _broken;

    /// <param name="heads">What it may not cover.</param>
    public BossBar(KitTools kit, BossName boss, IEnumerable<Rect2> heads)
    {
        _name = boss.Name;
        _frame = kit.Tables.Read<Dictionary<string, BossFrame>>("quest-ui/boss/bars")[boss.Kind];
        Rect2 lies = _frame.PlaceIn(heads);
        // It hangs from the middle of its slot.
        Position = lies.Position + _frame.SlotMiddle * lies.Size;
        (_stands, _whole) = (Position.X, new(-_frame.SlotMiddle * lies.Size, lies.Size));
        (_slot, _plate) = (In(_frame.Slot), In(_frame.Name));
        _picture = new(kit, $"boss/{boss.Kind}", new(_frame.Size[0], _frame.Size[1]), QueueRedraw, lies.Size.X / _frame.Size[0]);
        TextureFilter = TextureFilterEnum.LinearWithMipmaps;

        Rect2 In(float[] share) => new(_whole.Position + new Vector2(share[0], share[1]) * _whole.Size, new Vector2(share[2] - share[0], share[3] - share[1]) * _whole.Size);
    }

    public override void _ExitTree() => _picture.Dispose();

    /// <summary>0: it is in its place, 1: at the right (picture midquest-5).</summary>
    public float Aside { set => Position = Position with { X = Mathf.Lerp(_stands, BattleStage.Wide - _whole.End.X - BossFrame.Edge, value * (2 - value)) }; }

    public Vital Stands { private get; set; }
    /// <summary>Where it ends below.</summary>
    public float Bottom => Position.Y + _whole.End.Y;

    /// <param name="seconds">As fast as the fight is shown.</param>
    public void Pass(double seconds)
    {
        _lit = Math.Max(Stands.Share, _lit - (float)seconds * .55f);
        QueueRedraw();
    }

    /// <summary>0: it is whole, 1: its pieces are gone.</summary>
    public float Broken
    {
        get => _broken;
        set
        {
            (_broken, Modulate) = (value, new(1, 1, 1, 1 - Math.Clamp((value - .7f) / .3f, 0, 1)));
            QueueRedraw();
        }
    }

    public override void _Draw()
    {
        if (_broken > 0)
        {
            Break();
            return;
        }
        _picture.Draw(this, _whole);
        float hp = Stands.Share, blue = Math.Min(hp, 1 - Stands.Shielded);
        Fill(hp, _lit, Lost);
        Fill(0, hp, Blood);
        Fill(blue, blue + Stands.Shielded, Shield);
        DrawRect(new(_slot.Position + new Vector2(0, _slot.Size.Y * .09f), _slot.Size * new Vector2(hp, .2f)), new(1, 1, 1, .25f));
        Font font = Type.Sign();
        int letters = MostLetters;
        while (letters > LeastLetters && (font.GetStringSize(_name, fontSize: letters).X > _plate.Size.X || letters * LineHigh > _plate.Size.Y)) letters--;
        float line = _plate.GetCenter().Y + letters * Type.SignCapital / 2;
        DrawString(font, new(_plate.Position.X, line), _name, HorizontalAlignment.Center, _plate.Size.X, letters, new(_frame.Ink));

        void Fill(float from, float to, Color colour)
        {
            if (to > from) DrawRect(new(_slot.Position + new Vector2(_slot.Size.X * from, 0), _slot.Size * new Vector2(to - from, 1)), colour);
        }
    }

    /// <summary>It bursts: jagged pieces that fitted each other turn and drop away, and splinters fly off along its slot. The name falls with them.</summary>
    private void Break()
    {
        float gone = 1 - MathF.Pow(1 - Math.Min(1, _broken * 1.25f), 2), large = _whole.Size.X / _picture.Whole.X;
        for (int part = 0; part < Parts; part++)
        {
            Vector2[] of = [.. Crack(part), .. Crack(part + 1).Reverse()];
            float middle = (part + .5f) * _whole.Size.X / Parts + _whole.Position.X, away = middle / (_whole.Size.X / 2), thrown = part * 37 % 11 / 11f - .5f;
            DrawSetTransform(new(middle + away * 110 * gone + thrown * 40 * gone, (part % 2 == 0 ? -40 : 24) * gone + 190 * gone * gone * (.6f + Math.Abs(thrown))), (thrown * 2.6f + away * .5f) * gone);
            _picture.Shard(this, [.. of.Select(point => point * large + _whole.Position - new Vector2(middle, 0))], of);
        }
        DrawSetTransform(Vector2.Zero);
        for (int splinter = 0; splinter < Splinters; splinter++)
        {
            float from = (splinter + .5f) / Splinters, side = splinter % 2 == 0 ? -1 : 1, turn = splinter * 1.7f + gone * (3 + splinter % 4), size = 12 + splinter * 5 % 15;
            Vector2 began = new(_slot.Position.X + from * _slot.Size.X, side * _slot.Size.Y / 2), at = new(began.X * (1 + .45f * gone), began.Y + side * gone * (70 + splinter * 37 % 120) + gone * gone * 150);
            // Broken out of the wood right over or under the slot.
            Vector2 wood = (began + new Vector2(0, side * 10) - _whole.Position) / large;
            _picture.Shard(this, [at + Vector2.FromAngle(turn) * size, at + Vector2.FromAngle(turn + 2.3f) * size * .6f, at + Vector2.FromAngle(turn + 4.1f) * size * .8f], [wood + new Vector2(-20, 6), wood + new Vector2(20, 0), wood + new Vector2(0, -6)]);
        }
    }

    /// <summary>Where it cracks before this piece, from top to bottom, in the points of its picture.</summary>
    private Vector2[] Crack(int before)
    {
        float each = _picture.Whole.X / Parts, at = before * each, bends = before is 0 or Parts ? 0 : each * .28f;
        return [.. Enumerable.Range(0, 5).Select(step => new Vector2(at + bends * ((before * 29 + step * 47) % 17 / 8f - 1), _picture.Whole.Y * step / 4))];
    }
}

/// <param name="Kind">Of the quest's enemies: "skeletons". It says which woodcut.</param>
internal sealed record BossName(string Name, string Kind);

/// <summary>The woodcut round a boss's name and life: a row of quest-ui/boss/bars.json.</summary>
/// <param name="Size">Of the picture.</param>
/// <param name="Slot">Where the life lies, from left, top to right, bottom, in shares of the picture.</param>
/// <param name="Name">The same for the name.</param>
/// <param name="Ink">The name is written in this.</param>
internal sealed record BossFrame(float[] Size, float[] Slot, float[] Name, string Ink)
{
    /// <summary>Under the quest's name and way; so large if it can be, and never smaller.</summary>
    public const float Top = 118, Edge = 24, Usual = 1000, Least = 640;
    private const float Step = 40;

    public Vector2 SlotMiddle => new((Slot[0] + Slot[2]) / 2, (Slot[1] + Slot[3]) / 2);

    /// <summary>In the middle and large, if nobody's head is there; otherwise a little smaller, or farther to the left, where ours stand.</summary>
    public Rect2 PlaceIn(IEnumerable<Rect2> heads)
    {
        Rect2[] all = [.. heads];
        for (float wide = Usual; wide >= Least; wide -= Step)
            for (float middle = BattleStage.Wide / 2; middle - wide / 2 >= Edge; middle -= Step)
                if (Of(wide, middle) is var place && !all.Any(head => head.Intersects(place))) return place;
        return Of(Least, BattleStage.Wide / 2);
    }

    private Rect2 Of(float wide, float middle) => new(middle - wide / 2, Top, wide, wide * Size[1] / Size[0]);
}
