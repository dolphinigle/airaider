using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Fort;
using Misfits.Game.Kit.Pieces;
using Misfits.Quests;
using Misfits.Game.Playback.Titles;
using Side = Misfits.Fight.Side;

namespace Misfits.Game.Playback;

/// <summary>When somebody has said something.</summary>
internal enum Afterwards
{
    /// <summary>They stand as before, and the bubble goes.</summary>
    Nothing,
    /// <summary>They stay in the pose they said it in.</summary>
    ThePoseRemains,
    /// <summary>And what they said stays there to read.</summary>
    ItRemains,
}

/// <summary>
/// One scene of a watched quest on its stage. All that happens in it is laid down as it is made, one thing after the other, on a clock that only the player
/// moves: it can run faster, stand still or jump to its end, and nothing is left out.
/// </summary>
internal abstract partial class Scene : Control
{
    protected const double Fades = .35;
    private const double BetweenTwo = .09, AfterALine = .12, EachGain = 1.1;
    private const float MoonWide = 560;
    // They walk so many points of the stage in a second, a step is so many centimetres long, and so wide is somebody with all they carry.
    private const float Speed = 750, StepLong = 84, Broad = 260;
    private const float OverTheBars = 70, Edge = 24, StepVolume = .5f;
    // Between the route and the strip with the squad; where there is neither, all of the page.
    private static readonly Rect2 OnTheWay = new(Edge, 150, BattleStage.Wide - 2 * Edge, BattleStage.Floor - 150);
    protected static readonly Rect2 Page = new(Edge, 96, BattleStage.Wide - 2 * Edge, BattleStage.High - 96 - Edge);

    private readonly ColorRect _dark = new() { Color = Colors.Black, Size = new(BattleStage.Wide, BattleStage.High), MouseFilter = MouseFilterEnum.Ignore };
    private readonly string? _step;

    /// <param name="step">How steps sound here.</param>
    /// <param name="behind">What is seen before the sky where the place's picture is open.</param>
    /// <param name="goesOn">It is the room one has been looking at: it doesn't get light anew.</param>
    protected Scene(PlayTools tools, StagePlace place, IReadOnlyList<StageFoe> foes, string? step, Node2D? behind = null, Standing? stands = null, bool goesOn = false)
    {
        (Tools, _step) = (tools, step);
        (Size, MouseFilter) = (new(BattleStage.Wide, BattleStage.High), MouseFilterEnum.Ignore);
        AddChild(Stage = new(tools.Kit, place, tools.Squad, foes, tools.Sharpness, Outside(tools, behind), stands) { MouseFilter = MouseFilterEnum.Ignore });
        AddChild(Front);
        AddChild(_dark);
        if (goesOn) _dark.Modulate = Colors.Transparent;
        else Time.Over(0, Fades, share => _dark.Modulate = new(1, 1, 1, 1 - share));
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
    public virtual void Pass(double seconds)
    {
        Time.Pass(seconds);
        Stage.Pass(seconds);
    }

    /// <summary>To the end of a fight that is being watched.</summary>
    public virtual bool SkipFight() => false;
    public virtual bool IsFighting => false;

    protected Actor Ours(int place) => Stage[new(Side.Squad, place)];
    protected IEnumerable<int> Places => Enumerable.Range(0, Tools.Squad.Count);

    /// <summary>They come from the left to where they stand.</summary>
    protected void WalkIn()
    {
        float from = -(Places.Max(place => Ours(place).Home.X) + Broad);
        // From the first picture on: while it gets light nobody stands where they haven't come to yet (D-1103 point 4345).
        foreach (int place in Places) Ours(place).Position = Ours(place).Home + new Vector2(from, 0);
        Walk(from, 0);
    }

    /// <summary>They go on to the right until nobody is left on the screen.</summary>
    protected void WalkOut() => Walk(0, BattleStage.Wide - Places.Min(place => Ours(place).Home.X) + Broad);

    protected void WalkOne(Actor who, float from, float to, double seconds, double begins) => Time.Over(begins, seconds, share =>
    {
        who.Position = new(who.Home.X + Mathf.Lerp(from, to, share), who.Home.Y);
        if (share >= 1) who.Take("idle");
        else
        {
            who.LooksLeft = to < from;
            who.Walk(share * Math.Abs(to - from) / who.Centimetre / StepLong);
        }
    });

    protected void GoDark()
    {
        Time.Over(At, Fades, share => _dark.Modulate = new(1, 1, 1, share));
        At += Fades;
    }

    /// <summary>What is heard of somebody who goes so far.</summary>
    protected void Steps(double begins, double seconds, float far)
    {
        if (_step is null) return;
        double footfall = seconds * StepLong * BattleStage.Centimetre / Math.Max(1, Math.Abs(far));
        for (double gone = 0; gone < seconds; gone += footfall) Time.At(begins + gone, () => Tools.Heard?.Play(_step, StepVolume));
    }

    /// <summary>One of the squad says it: a bubble at their mouth, their voice, and the face that goes with it.</summary>
    /// <param name="pose">None: the one that goes with what they say.</param>
    protected void Say(Spoken line, string? pose = null, Afterwards then = Afterwards.Nothing)
    {
        if (Tools.Words[line] is not { } words) return;
        int place = Tools.PlaceOf(line.Remark.By);
        Say(Ours(place), words, Tools.Show.Squad[place].Voice?.Name, CanMove(place) ? pose ?? Faces.Of(words.Expression?.Name) : null, then);
    }

    protected void Say(Actor who, SpokenLine words, string? voice, string? pose, Afterwards then = Afterwards.Nothing, (string Name, Color Cloth)? ribbon = null)
    {
        SpeechBubble? bubble = null;
        double stays = SpeechBubble.Stays(words.Says), until = At + stays;
        Time.At(At, () =>
        {
            if (pose is not null) who.Take(pose);
            bubble = new(words.Says, Bubbles);
            Front.AddChild(bubble);
            bubble.Stand(Stage.OnPage(who.Above) - new Vector2(0, HasBars ? OverTheBars : 0), RoomFor(who));
            who.IsSpeaking = true;
            if (ribbon is var (name, cloth)) bubble.AddChild(new NameRibbon(name, cloth, bubble.Size.X));
            if (words.Expression is { } how) Tools.Heard?.Say(voice, how.Name, cutsIn: true);
        });
        double last = then == Afterwards.ItRemains ? stays - SpeechBubble.Goes : stays;
        Time.Over(At, stays, share => bubble!.Live(Math.Min(share * stays, last)));
        Time.At(At + SpeechBubble.Grows + SpeechBubble.WritesFor(words.Says), () => who.IsSpeaking = false);
        Time.Step(At, until);
        Time.At(until, () =>
        {
            if (then != Afterwards.ItRemains) bubble!.QueueFree();
            if (pose is not null && then == Afterwards.Nothing) who.Take("idle");
        });
        At = until + AfterALine;
    }

    /// <summary>How large what they say is written here.</summary>
    protected virtual BubbleSize Bubbles => BubbleSize.Large;
    /// <summary>What they say must not leave this.</summary>
    protected virtual Rect2 RoomFor(Actor who) => HasBars ? OnTheWay : Page;
    /// <summary>Over their heads are the health bars.</summary>
    protected virtual bool HasBars => true;

    /// <summary>It stands over one of them for a moment.</summary>
    /// <param name="sound">A row of content/sound/moments.json.</param>
    protected void Gain(int place, GainSlip slip, string sound)
    {
        Time.At(At, () =>
        {
            Tools.Heard?.At(sound);
            Front.AddChild(slip);
            slip.Position = (Stage.OnPage(Ours(place).Above) - new Vector2(slip.Size.X / 2, slip.Size.Y + 46)).Round();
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
        const double Long = 4.5;
        Title.Play(Tools, Time, Front, At, "quest-complete", Tools.Kit.Book.Say(Line.Of("playback/won")), stays: Long);
        Time.At(At, () =>
        {
            Front.AddChild(new Snips());
            foreach (int place in whom) Ours(place).Take("celebrate");
            Tools.Tally.Complete();
        });
        At += Long;
    }

    /// <summary>They turn back, or nobody is left to.</summary>
    protected void Fail() => At = Title.Play(Tools, Time, Front, At, "quest-failed", Tools.Kit.Book.Say(Line.Of("playback/lost")));

    /// <summary>Whoever is down lies where they are.</summary>
    protected virtual bool CanMove(int place) => true;

    /// <summary>The paintings have no sky of their own: the game's is behind them, as it is behind the fort.</summary>
    private static Node2D Outside(PlayTools tools, Node2D? land)
    {
        SkyPicture sky = new(tools.Kit.Pictures, tools.Kit.Tables, tools.Fort.Season);
        sky.Look(new(BattleStage.Wide, BattleStage.High), tools.Sharpness);
        Node2D all = new();
        all.AddChild(sky);
        if (tools.Show.Conditions.Any(on => on.What.Name == "blood-moon")) all.AddChild(new Ornament(tools.Kit, "red-moon") { Position = new(1240, 60), Size = new(MoonWide, MoonWide * 500 / 496) });
        if (land is not null) all.AddChild(land);
        return all;
    }

    private void Walk(float from, float to)
    {
        double seconds = Math.Abs(to - from) / Speed;
        foreach (int place in Places) WalkOne(Ours(place), from, to, seconds, At + place * BetweenTwo);
        double last = seconds + (Tools.Squad.Count - 1) * BetweenTwo;
        Steps(At, last, to - from);
        At += last;
    }
}
