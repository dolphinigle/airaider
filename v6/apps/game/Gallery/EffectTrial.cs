using Godot;
using Misfits.Game.Battle;
using Misfits.Game.Effects;
using Misfits.Game.Kit;
using Misfits.Game.Pictures;

namespace Misfits.Game.Gallery;

/// <summary>Rooms with what moves in them, for the eye: <c>--kit=effects-room</c>, or another room and who works there: <c>effects-room:smithy-t3:northerner-man/smithing-5:0</c>.</summary>
internal sealed partial class EffectTrial(KitTools kit, string room, string worker, int stand) : Control
{
    private const float High = 1080, Tall = 190;
    // As in the fort: the arm goes up slowly and comes down at once.
    private const float Lifts = 1.1f, Lands = .5f;
    private sealed record Row(float[][] People);
    private readonly EffectPlayer _behind = new(), _before = new();
    private readonly Timeline _time = new();
    private Picture _picture = null!;
    private Rect2 _lies;

    public static Control Of(KitTools kit, string view) => view.Split(':') is [_, var room, var worker, var stand]
        ? new EffectTrial(kit, room, worker, int.Parse(stand, System.Globalization.CultureInfo.InvariantCulture))
        : new EffectTrial(kit, "smithy-t1", "northerner-man/smithing-5", 3);

    public override void _Ready()
    {
        _lies = new(1920 / 2 - High, 0, High * 2, High);
        _picture = kit.Pictures.Show($"fort/rooms/{room}", High * 2 / 1774);
        _picture.Changed += QueueRedraw;
        AddChild(_behind);
        float[] at = kit.Tables.Read<Dictionary<string, Row>>("places/fort/rooms")[room].People[stand];
        float centimetre = at[1] / 100 * High / Tall;
        foreach (Effect effect in Marks.On(_picture, _lies, centimetre, Marks.Of(kit.Tables, "places/fort/effects", room), isWorking: true)) _behind.Play(effect);
        Actor smith = new(kit, $"people/{worker}", 1, centimetre, looksLeft: at[3] == 1, sharpness: 1) { Position = _lies.Position + new Vector2(at[0], at[2]) / 100 * _lies.Size };
        AddChild(smith);
        AddChild(_before);
        Work(smith, 0);
    }

    public override void _Process(double delta) => _time.Pass(delta);
    public override void _ExitTree() => _picture.Dispose();

    public override void _Draw()
    {
        if (_picture.Texture is { } open) DrawTextureRect(open, _lies, false);
    }

    private void Work(Actor who, double when)
    {
        _time.At(when, () => who.Take("work"));
        _time.At(when + Lifts, () =>
        {
            who.Take("work-b", like: "work");
            if (who.Marks.Poses["work-b"].Contact is not { } lands) return;
            Vector2 at = who.OnStage(who.Marks.In("work-b", lands.At)), size = new(12 * who.Centimetre, 6 * who.Centimetre);
            _before.Play(new(lands.Flies, new(at - size / 2, size), who.Centimetre));
        });
        _time.At(when + Lifts + Lands, () => Work(who, when + Lifts + Lands));
    }
}
