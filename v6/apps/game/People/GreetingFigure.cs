using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Fort;
using Misfits.Game.Fortune.Reveal;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.People;

/// <summary>Somebody small at the foot of their picture, who says hello in a bubble.</summary>
/// <param name="speaks">A voice and how it sounds. None: nobody is heard.</param>
internal sealed partial class GreetingFigure(KitTools kit, PeopleWords words, Action<string, string>? speaks) : Node2D
{
    private const float Tall = 232, Centimetres = 175, Talks = 224;
    private Actor? _actor;
    private SpeechBubble? _bubble;
    private Id<Unit>? _who;
    private double _spoken;

    /// <summary>The words lie on the disk, so they come a moment later.</summary>
    /// <param name="room">Where the bubble may be.</param>
    /// <param name="isHeard">With their voice too.</param>
    public async void Greet(Reading game, PersonView who, Vector2 feet, Rect2 room, bool isHeard)
    {
        Leave();
        (_who, Visible) = (who.Unit, true);
        Actor actor = new(kit, $"people/{new Figures(kit.Tables).DrawnAs(who.Look.Name)}", who.Unit.Number, Tall / Centimetres, looksLeft: true, sharpness: 1) { Position = feet };
        AddChild(_actor = actor);
        Func<Greeting?> says = Greeting.Of(game, words, who);
        Greeting? greeting = await Task.Run(says);
        if (greeting is null || !IsInstanceValid(this) || _actor != actor) return;
        _bubble = new(greeting.Says, widest: Talks);
        _bubble.Stand(actor.Above - new Vector2(0, 6), room);
        _bubble.Live(0);
        AddChild(_bubble);
        actor.Take("talk");
        actor.IsSpeaking = true;
        if (isHeard && greeting is { Voice: { } voice, Clip: { } clip }) speaks?.Invoke(voice, clip);
    }

    public bool IsOf(Id<Unit> who) => _who == who;

    public void Leave()
    {
        foreach (Node old in GetChildren()) old.QueueFree();
        (_who, _actor, _bubble, _spoken, Visible) = (null, null, null, 0, false);
    }

    public override void _Process(double delta)
    {
        _actor?.Pass((float)delta);
        if (_bubble is null) return;
        _spoken += delta;
        double written = SpeechBubble.Grows + SpeechBubble.WritesFor(_bubble.Says);
        _bubble.Live(Math.Min(_spoken, written));
        if (_actor is not null && _spoken > written) _actor.IsSpeaking = false;
    }
}
