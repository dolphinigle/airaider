using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Fort;
using Misfits.Game.Kit.Pieces;
using Misfits.Quests;
using Side = Misfits.Fight.Side;

namespace Misfits.Game.Playback;

/// <summary>
/// One scene of a watched quest on its stage. All that happens in it is laid down as it is made, one thing after the other, on a clock that only the player
/// moves: it can run faster, stand still or jump to its end, and nothing is left out.
/// </summary>
internal abstract partial class Scene : Control
{
    protected const double Fades = .35, WalksIn = 1.1, WalksOut = 1.2;
    private const double Footfall = .27, BetweenTwo = .09, AfterALine = .2, EachGain = 1.1;
    private const float FarOff = 820, OverTheBars = 70, Edge = 24, StepVolume = .5f;
    private static readonly Rect2 Page = new(Edge, 96, BattleStage.Wide - 2 * Edge, BattleStage.High - 96 - Edge);

    private readonly ColorRect _dark = new() { Color = Colors.Black, Size = new(BattleStage.Wide, BattleStage.High), MouseFilter = MouseFilterEnum.Ignore };
    private readonly string? _step;

    /// <param name="step">How steps sound here.</param>
    /// <param name="behind">What is seen before the sky where the place's picture is open.</param>
    protected Scene(PlayTools tools, StagePlace place, IReadOnlyList<string> foes, string? step, Node2D? behind = null)
    {
        (Tools, _step) = (tools, step);
        (Size, MouseFilter) = (new(BattleStage.Wide, BattleStage.High), MouseFilterEnum.Ignore);
        AddChild(Stage = new(tools.Kit, place, tools.Squad, foes, tools.Sharpness, Outside(tools, behind)) { MouseFilter = MouseFilterEnum.Ignore });
        AddChild(Front);
        AddChild(_dark);
        Time.Over(0, Fades, share => _dark.Modulate = new(1, 1, 1, 1 - share));
    }

    public Timeline Time { get; } = new();
    public bool IsOver => Time.Now >= At;

    protected PlayTools Tools { get; }
    protected BattleStage Stage { get; }
    /// <summary>What lies before everybody: words, cards.</summary>
    protected Control Front { get; } = new() { MouseFilter = MouseFilterEnum.Ignore };
    /// <summary>When the next thing happens, as the scene is made.</summary>
    protected double At { get; set; }

    /// <summary>What goes by itself beside the timeline.</summary>
    public virtual void Pass(double seconds) => Time.Pass(seconds);

    /// <summary>To the end of a fight that is being watched.</summary>
    public virtual bool SkipFight() => false;
    public virtual bool IsFighting => false;

    protected Actor Ours(int place) => Stage[new(Side.Squad, place)];
    protected IEnumerable<int> Places => Enumerable.Range(0, Tools.Squad.Count);

    /// <summary>They come from the left to where they stand.</summary>
    protected void WalkIn() => Walk(-FarOff, 0, WalksIn);
    /// <summary>They go on to the right until nobody is left on the screen.</summary>
    protected void WalkOut() => Walk(0, BattleStage.Wide, WalksOut * 1.6);

    protected void WalkOne(Actor who, float from, float to, double seconds, double begins) => Time.Over(begins, seconds, share =>
    {
        who.Position = new(who.Home.X + Mathf.Lerp(from, to, share), who.Home.Y);
        string pose = share >= 1 ? "idle" : (int)(share * seconds / Footfall) % 2 == 0 ? "walk" : "walk-b";
        if (who.Pose != pose) who.Take(pose);
    });

    protected void GoDark()
    {
        Time.Over(At, Fades, share => _dark.Modulate = new(1, 1, 1, share));
        At += Fades;
    }

    protected void Steps(double begins, double seconds)
    {
        if (_step is null) return;
        for (double gone = 0; gone < seconds; gone += Footfall) Time.At(begins + gone, () => Tools.Heard?.Play(_step, StepVolume));
    }

    /// <summary>One of the squad says it: a bubble at their mouth, their voice, and the face that goes with it.</summary>
    /// <param name="pose">None: the one that goes with what they say.</param>
    protected void Say(Spoken line, string? pose = null, bool staysSo = false)
    {
        if (Tools.Words[line] is not { } words) return;
        int place = Tools.PlaceOf(line.Remark.By);
        Say(Ours(place), words, Tools.Show.Squad[place].Voice?.Name, CanMove(place) ? pose ?? Faces.Of(words.Expression?.Name) : null, staysSo);
    }

    protected void Say(Actor who, SpokenLine words, string? voice, string? pose, bool staysSo = false, (string Name, Color Cloth)? ribbon = null)
    {
        SpeechBubble? bubble = null;
        double until = At + SpeechBubble.Stays(words.Says);
        Time.At(At, () =>
        {
            if (pose is not null) who.Take(pose);
            bubble = new(words.Says);
            Front.AddChild(bubble);
            bubble.Stand(who.Above - new Vector2(0, OverTheBars), Page);
            if (ribbon is var (name, cloth)) bubble.AddChild(new NameRibbon(name, cloth, bubble.Size.X));
            if (words.Expression is { } how) Tools.Heard?.Say(voice, how.Name, cutsIn: true);
        });
        Time.Step(At, until);
        Time.At(until, () =>
        {
            bubble!.QueueFree();
            if (pose is not null && !staysSo) who.Take("idle");
        });
        At = until + AfterALine;
    }

    /// <summary>It stands over one of them for a moment.</summary>
    /// <param name="sound">A row of content/sound/moments.json.</param>
    protected void Gain(int place, GainSlip slip, string sound)
    {
        Time.At(At, () =>
        {
            Tools.Heard?.At(sound);
            Front.AddChild(slip);
            slip.Position = (Ours(place).Above - new Vector2(slip.Size.X / 2, slip.Size.Y + 46)).Round();
        });
        Time.Over(At, EachGain, share =>
        {
            slip.Rises = share;
            if (share >= 1) slip.QueueFree();
        });
        At += EachGain * .6;
    }

    /// <summary>Everything is won: the words on a red ribbon, and all of them celebrate.</summary>
    protected void Cheer(IEnumerable<int> whom)
    {
        const double Long = 2.6;
        WonRibbon ribbon = new(Tools.Kit.Book.Say(Line.Of("playback/won")));
        Time.At(At, () =>
        {
            Front.AddChild(ribbon);
            foreach (int place in whom) Ours(place).Take("celebrate");
        });
        Time.Over(At, .3, share => ribbon.In = share);
        Time.Step(At, At + Long);
        At += Long;
    }

    /// <summary>Whoever is down lies where they are.</summary>
    protected virtual bool CanMove(int place) => true;

    /// <summary>The paintings have no sky of their own: the game's is behind them, as it is behind the fort.</summary>
    private static Node2D Outside(PlayTools tools, Node2D? land)
    {
        SkyPicture sky = new(tools.Kit.Pictures, tools.Kit.Tables, tools.Fort.Season);
        sky.Look(new(BattleStage.Wide, BattleStage.High), tools.Sharpness);
        Node2D all = new();
        all.AddChild(sky);
        if (land is not null) all.AddChild(land);
        return all;
    }

    private void Walk(float from, float to, double seconds)
    {
        foreach (int place in Places) WalkOne(Ours(place), from, to, seconds, At + place * BetweenTwo);
        double last = seconds + (Tools.Squad.Count - 1) * BetweenTwo;
        Steps(At, last);
        At += last;
    }
}
