using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Records;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Goals;

/// <summary>
/// The player's goals over the painted fort (points 3069 to 3082, 4569): a row of seals, and under it what is to be done now for one of them, in white letters
/// without a box. A press on a seal opens its goal's card, and its step is the one that stays; under the pointer a seal shows all its steps.
/// </summary>
internal sealed partial class GoalCorner : Control
{
    private const float Side = 62, Step = 70, SignsIn = 15, WordsWide = 440, StaysDone = 5;
    private readonly KitTools _kit;
    private readonly Action<Key<Goal>> _opens;
    private readonly Control _words = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly List<Seal> _seals = [];
    private Seq<GoalView> _goals = [];
    private Key<Goal>? _chosen, _under;
    private (Key<Goal> Goal, string Step)? _justDone;

    /// <param name="opens">A goal's card.</param>
    public GoalCorner(KitTools kit, Action<Key<Goal>> opens)
    {
        (_kit, _opens, MouseFilter) = (kit, opens, MouseFilterEnum.Ignore);
        AddChild(_words);
    }

    /// <summary>So wide it is at most; its right edge stands still.</summary>
    public static float Wide => Math.Max(WordsWide, 5 * Step);

    /// <summary>For the trial.</summary>
    internal IReadOnlyList<Pressable> Seals => _seals;
    internal IReadOnlyList<Pressable> Lines => [.. _words.GetChildren().OfType<StepLine>().Where(line => !line.IsQueuedForDeletion())];

    public void Show(Seq<GoalView> goals)
    {
        if (goals == _goals) return;
        Seq<GoalView> before = _goals;
        _goals = goals;
        NoteDone(before);
        // A goal that has just come is the one to look at; else it stays at what the player chose.
        if (goals.FirstOrDefault(goal => before.All(old => old.Key != goal.Key)) is { } isNew) _chosen = before.Count == 0 ? goals[0].Key : isNew.Key;
        else if (_chosen is { } chosen && goals.All(goal => goal.Key != chosen)) _chosen = goals.Count > 0 ? goals[0].Key : null;
        _under = null;
        LaySeals();
        LayWords();
    }

    /// <summary>A step that has just been done is seen ticked for a while, and then the next one.</summary>
    private async void NoteDone(Seq<GoalView> before)
    {
        foreach (GoalView goal in _goals.AsEnumerable())
        {
            if (before.FirstOrDefault(old => old.Key == goal.Key) is not { } old || goal.Steps.FirstOrDefault(step => step.IsDone && !old.Steps.First(one => one.Name == step.Name).IsDone) is not { } done) continue;
            (Key<Goal>, string) own = (goal.Key, done.Name);
            (_justDone, _chosen) = (own, goal.Key);
            _kit.Sound("pass");
            if (!IsInsideTree()) return;
            await ToSignal(GetTree().CreateTimer(StaysDone), SceneTreeTimer.SignalName.Timeout);
            if (!IsInstanceValid(this) || _justDone != own) return;
            _justDone = null;
            LayWords();
            return;
        }
    }

    private void LaySeals()
    {
        foreach (Seal old in _seals) old.QueueFree();
        _seals.Clear();
        foreach ((int at, GoalView goal) in _goals.AsEnumerable().Index())
        {
            Seal seal = new(_kit, goal, () => Choose(goal.Key)) { Position = new(Size.X - (_goals.Count - at) * Step + Step - Side, 0), Size = new(Side, Side), IsChosen = goal.Key == _chosen };
            seal.MouseEntered += () => Look(goal.Key);
            seal.MouseExited += () => { if (_under == goal.Key) Look(null); };
            _seals.Add(seal);
            AddChild(seal);
        }
    }

    private void Choose(Key<Goal> goal)
    {
        _chosen = goal;
        foreach (Seal seal in _seals) seal.IsChosen = seal.Goal == goal;
        LayWords();
        _opens(goal);
    }

    private void Look(Key<Goal>? goal)
    {
        _under = goal;
        LayWords();
    }

    private void LayWords()
    {
        foreach (Node old in _words.GetChildren()) old.QueueFree();
        _words.Position = new(0, Side + 10);
        float y = 0;
        if (_under is { } under && _goals.FirstOrDefault(goal => goal.Key == under) is { } whole)
        {
            Put(whole, whole.Name, Colours.ShortOnDark, isTicked: false);
            foreach (GoalStepView step in whole.Steps) Put(whole, step.Says, step.IsDone ? Colours.GoodOnDark : step == whole.Now ? Colours.ShortOnDark : Colours.OnDark, step.IsDone);
        }
        else if (_chosen is { } chosen && _goals.FirstOrDefault(goal => goal.Key == chosen) is { } one)
        {
            if (_justDone is { } just && just.Goal == chosen && one.Steps.FirstOrDefault(step => step.Name == just.Step) is { } done) Put(one, done.Says, Colours.GoodOnDark, isTicked: true);
            if (one.Now is { } now) Put(one, now.Hint?.Says ?? now.Says, Colours.OnDark, isTicked: false);
        }

        void Put(GoalView goal, Line says, Color ink, bool isTicked)
        {
            StepLine line = new(_kit, says, ink, isTicked, WordsWide, () => _opens(goal.Key));
            line.Position = new(Size.X - line.Size.X, y);
            _words.AddChild(line);
            y += line.Size.Y + 4;
        }
    }

    /// <summary>A disc of paper with the sign of what the goal teaches about; round it runs how much of it is done.</summary>
    private sealed partial class Seal : Pressable
    {
        private const int Smooth = 48;
        private readonly GoalView _goal;

        public Seal(KitTools kit, GoalView goal, Action does) : base(kit, does)
        {
            _goal = goal;
            AddChild(new Icon(kit, GoalLook.SignOf(goal.Family.Key), null) { CustomMinimumSize = Vector2.Zero, Position = new(SignsIn, SignsIn), Size = new(Side - 2 * SignsIn, Side - 2 * SignsIn) });
        }

        public Key<Goal> Goal => _goal.Key;
        public bool IsChosen { get; set { field = value; QueueRedraw(); } }

        public override void _Draw()
        {
            Vector2 middle = Size / 2;
            float half = Size.X / 2;
            if (IsChosen) DrawCircle(middle, half + 5, Colours.Lit with { A = .75f }, antialiased: true);
            Framed.Disc(this, middle, State == PressState.Under ? half + 2 : half, Colours.Card, Colours.Ink);
            DrawArc(middle, half - 7, 0, MathF.Tau, Smooth, Colours.Sunk, 5, antialiased: true);
            if (_goal.Done > Share.None) DrawArc(middle, half - 7, -MathF.PI / 2, -MathF.PI / 2 + MathF.Tau * (float)_goal.Done.Parts / Share.Whole, Smooth, Colours.Stamp, 5, antialiased: true);
            DrawFocus(new(Vector2.Zero, Size));
        }
    }

    /// <summary>White letters with a soft dark glow of their own, over whatever is painted there. A press opens the goal's card.</summary>
    private sealed partial class StepLine : Pressable
    {
        private const int Letters = 24, Glow = 18, Middle = 11, Edge = 6;
        private const float TickWide = 30;
        private static readonly Font Font = Type.Of(Weight.Bold);
        private readonly string _says;
        private readonly Color _ink;
        private readonly bool _isTicked;

        public StepLine(KitTools kit, Line says, Color ink, bool isTicked, float most, Action does) : base(kit, does)
        {
            (_says, _ink, _isTicked) = (kit.Book.Say(says), ink, isTicked);
            float room = most - (isTicked ? TickWide : 0);
            Vector2 own = Font.GetMultilineStringSize(_says, HorizontalAlignment.Right, room, Letters);
            Size = new(Math.Min(room, own.X + 2) + (isTicked ? TickWide : 0), own.Y);
        }

        public override void _Draw()
        {
            Color ink = State is PressState.Under or PressState.Pressed ? Colours.ShortOnDark : _ink;
            Vector2 at = new(_isTicked ? TickWide : 0, Font.GetAscent(Letters));
            float room = Size.X - at.X;
            // Trees, snow and lit windows lie behind it: the glow has to do for all of them.
            foreach ((int wide, float strong) in new[] { (Glow, .3f), (Middle, .5f), (Edge, .95f) }) DrawMultilineStringOutline(Font, at, _says, HorizontalAlignment.Right, room, Letters, size: wide, modulate: Colours.Dark with { A = strong });
            DrawMultilineString(Font, at, _says, HorizontalAlignment.Right, room, Letters, modulate: ink);
            if (_isTicked) Drawn.Of("tick").Stamp(this, new(0, 5, 22, 22), ink);
            DrawFocus(new(Vector2.Zero, Size));
        }
    }
}
