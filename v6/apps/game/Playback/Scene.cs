using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Fort;
using Misfits.Game.Kit.Pieces;
using Misfits.Quests;
using Misfits.Game.Playback.Titles;
using Side = Misfits.Fight.Side;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>When somebody has said something.</summary>
internal enum Afterwards
{
    /// <summary>They stand as before, and the bubble goes.</summary>
    Nothing,
    /// <summary>They stay in the pose they said it in, and what they said stays there to read.</summary>
    ItRemains,
}

/// <summary>
/// One scene of a watched quest on its stage. All that happens in it is laid down as it is made, one thing after the other, on a clock that only the player
/// moves: it can run faster, stand still or jump to its end, and nothing is left out.
/// </summary>
internal abstract partial class Scene : Control
{
    protected const double Fades = .15;
    private const double BetweenTwo = .06, AfterALine = .06, EachGain = .9, SpeaksAfter = .3, StillReads = .5;
    private const float MoonWide = 560;
    // They walk so many points of the stage in a second, a step is so many centimetres long, and so wide is somebody with all they carry.
    private const float Speed = 1450, StepLong = 130, Broad = 260;
    // So much of a walk they take to be as fast as they go, and to stop.
    private const float Starts = .18f, Brakes = .35f;
    private const float OverTheBars = 70, LeastRoom = 420, Edge = 24, StepVolume = .5f;
    // Between the route and the strip with the squad; where there is neither, all of the page.
    private static readonly Rect2 OnTheWay = new(Edge, 150, BattleStage.Wide - 2 * Edge, BattleStage.Floor - 150);
    protected static readonly Rect2 Page = new(Edge, 96, BattleStage.Wide - 2 * Edge, BattleStage.High - 96 - Edge);

    private readonly ColorRect _dark = new() { Color = Colors.Black, Size = new(BattleStage.Wide, BattleStage.High), MouseFilter = MouseFilterEnum.Ignore };
    private readonly string? _step;
    // Where each of them stands when they have stopped, and when that is.
    private readonly Dictionary<Actor, (float X, double When)> _stops = [];
    private (SpeechBubble Bubble, Actor Who)? _speaks;
    private double _spoken = -1, _written, _last, _stays;
    private bool _isLeaving;

    /// <param name="step">How steps sound here.</param>
    /// <param name="behind">What is seen before the sky where the place's picture is open.</param>
    protected Scene(PlayTools tools, StagePlace place, IReadOnlyList<string> foes, string? step, Node2D? behind = null, Standing? stands = null)
    {
        (Tools, _step) = (tools, step);
        (Size, MouseFilter) = (new(BattleStage.Wide, BattleStage.High), MouseFilterEnum.Ignore);
        AddChild(Stage = new(tools.Kit, place, tools.Squad, foes, tools.Sharpness, Outside(tools, behind), stands) { MouseFilter = MouseFilterEnum.Ignore });
        AddChild(Front);
        AddChild(_dark);
        Time.Over(0, Fades, share => _dark.Modulate = new(1, 1, 1, 1 - share));
    }

    public Timeline Time { get; } = new();
    public bool IsOver => Time.Now >= At;
    public bool IsPaused
    {
        set
        {
            if (field == value) return;
            field = value;
            (ProcessMode, Stage.HasIds) = (value ? ProcessModeEnum.Disabled : ProcessModeEnum.Inherit, value);
        }
    }

    protected PlayTools Tools { get; }
    protected BattleStage Stage { get; }
    /// <summary>What lies before everybody: words, cards.</summary>
    protected FrontLayer Front { get; } = new();
    /// <summary>One has come to that stop of the way, in the same room.</summary>
    public event Action<int>? Comes;
    protected void ComesTo(int stop) => Comes?.Invoke(stop);

    /// <summary>When the next thing happens, as the scene is made.</summary>
    protected double At { get; set; }

    /// <summary>How fast its time goes now, beside what the player has chosen.</summary>
    public virtual double Rate => 1;

    /// <summary>What goes by itself beside the timeline.</summary>
    public virtual void Pass(double seconds)
    {
        Time.Pass(seconds);
        Stage.Pass(seconds);
    }

    /// <summary>To the end of a fight that is being watched.</summary>
    public virtual bool SkipFight() => false;
    public virtual bool IsFighting => false;
    /// <summary>The foe that stands there. None: nobody, or nobody to fight with.</summary>
    public virtual EnemyPageView? EnemyAt(Vector2 place) => null;
    /// <summary>Whoever of the squad stands there.</summary>
    public Id<Units.Unit>? GoerAt(Vector2 place) => Stage.OneAt(Side.Squad, place) is { } goer ? Tools.Show.Squad[goer].Unit : null;

    protected Actor Ours(int place) => Stage[new(Side.Squad, place)];
    protected IEnumerable<int> Places => Enumerable.Range(0, Tools.Squad.Count);

    /// <summary>They come from the left to where they stand. What comes next begins while they still walk (D-1103 point 4350).</summary>
    /// <param name="ahead">Who goes on beyond their place, and how far.</param>
    protected void WalkIn((int Place, float By)? ahead = null)
    {
        float from = -(Places.Max(place => Ours(place).Home.X) + Broad);
        double last = At;
        foreach (int place in Places)
        {
            // From the first picture on: while it gets light nobody stands where they haven't come to yet (D-1103 point 4345).
            Ours(place).Position = Ours(place).Home + new Vector2(from, 0);
            last = Math.Max(last, Walk(Ours(place), from, ahead is var (one, by) && one == place ? by : 0, At + place * BetweenTwo, starts: 0, Brakes));
        }
        Steps(At, last - At, from);
        At += SpeaksAfter;
    }

    /// <summary>They go on to the right. As soon as the first is at the edge one looks at the next place; what was said last is read to its end meanwhile.</summary>
    protected void WalkOut()
    {
        float first = Places.Max(place => StopOf(Ours(place))), last = Places.Min(place => StopOf(Ours(place))), far = BattleStage.Wide + Broad - last;
        // As far as the first has to go, at full speed but for how they start.
        double takes = (BattleStage.Wide - first) / Speed + far / Speed * Starts / 2, begins = At == _spoken ? Math.Max(Math.Min(_written, At), At - takes) : At;
        begins = Math.Max(Math.Max(begins, _stays), Places.Max(place => _stops.TryGetValue(Ours(place), out (float X, double When) stop) ? stop.When : 0));
        Time.At(begins, () => _isLeaving = true);
        foreach (int place in Places)
        {
            float from = StopOf(Ours(place)) - Ours(place).Home.X;
            Walk(Ours(place), from, from + far, begins, Starts, brakes: 0);
        }
        Steps(begins, takes, far);
        At = Math.Max(At, begins + takes);
    }

    /// <summary>One of them goes to another place from where they are, as soon as they stand there.</summary>
    protected void GoesTo(int place, float beside)
    {
        Actor who = Ours(place);
        float from = StopOf(who) - who.Home.X;
        double begins = Math.Max(At, StopsAt(who));
        Steps(begins, Walk(who, from, beside, begins, Starts, Brakes) - begins, beside - from);
    }

    /// <summary>Nobody leaves before then.</summary>
    protected void StayUntil(double when) => _stays = Math.Max(_stays, when);

    private float StopOf(Actor who) => _stops.TryGetValue(who, out (float X, double When) stop) ? stop.X : who.Home.X;
    /// <summary>When they have stopped walking.</summary>
    protected double StopsAt(Actor who) => _stops.TryGetValue(who, out (float X, double When) stop) ? stop.When : 0;

    /// <returns>When they are there.</returns>
    private double Walk(Actor who, float from, float to, double begins, float starts, float brakes)
    {
        double seconds = Math.Max(.01, Math.Abs(to - from) / (Speed * Curves.OfFullSpeed(starts, brakes)));
        _stops[who] = (who.Home.X + to, begins + seconds);
        Time.Over(begins, seconds, share =>
        {
            float gone = Curves.Walks(share, starts, brakes);
            who.Position = new(who.Home.X + Mathf.Lerp(from, to, gone), who.Home.Y);
            if (share >= 1) who.Take("idle");
            else
            {
                who.LooksLeft = to < from;
                who.Walk(gone * Math.Abs(to - from) / who.Centimetre / StepLong);
            }
        });
        return begins + seconds;
    }

    /// <summary>The scene isn't over before then, though the next thing may already happen.</summary>
    protected void LastsUntil(double when) => _last = Math.Max(_last, when);

    protected void GoDark()
    {
        At = Math.Max(At, _last);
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
        // Where they will stand as they say it. Asked while it is played, it would be where they stop last of all: beyond the edge.
        float stands = StopOf(who);
        double stays = SpeechBubble.Stays(words.Says), until = At + stays;
        // Whoever still walks takes the face that goes with it as they stop.
        double stops = StopsAt(who);
        if (pose is not null) Time.At(Math.Min(Math.Max(At, stops), until), () => who.Take(pose));
        Time.At(At, () =>
        {
            bubble = new(words.Says, Bubbles, SpeechBubble.WidestIn(FreeRoomFor(who), Bubbles));
            Front.AddChild(bubble);
            Stand(stands - who.Position.X);
            _speaks = (bubble, who);
            who.IsSpeaking = true;
            if (ribbon is var (name, cloth)) bubble.AddChild(new NameRibbon(name, cloth, bubble.Size.X));
            if (words.Expression is { } how) Tools.Heard?.Say(voice, how.Name, cutsIn: true);
        });
        double last = then == Afterwards.ItRemains ? stays - SpeechBubble.Goes : stays;
        Time.Over(At, stays, share =>
        {
            bubble!.Live(Math.Min(share * stays, last));
            if (_isLeaving && share < 1) Stand(0);
        });
        Time.At(At + SpeechBubble.Grows + SpeechBubble.WritesFor(words.Says), () => who.IsSpeaking = false);
        Time.Step(At, until);
        Time.At(until, () =>
        {
            if (_speaks?.Bubble == bubble) _speaks = null;
            if (then != Afterwards.ItRemains) bubble!.QueueFree();
            if (pose is not null && then == Afterwards.Nothing && !_isLeaving) who.Take("idle");
        });
        _written = At + SpeechBubble.Grows + SpeechBubble.WritesFor(words.Says) + StillReads;
        _spoken = At = until + AfterALine;

        // Over where they will stand, or where they are as they leave.
        void Stand(float ahead) => bubble!.Stand(Stage.OnPage(who.Above + new Vector2(ahead, 0)) - new Vector2(0, HasBars ? OverTheBars : 0), FreeRoomFor(who));
    }

    /// <summary>What one of the squad says never lies over an enemy: it would look as if that one said it.</summary>
    private Rect2 FreeRoomFor(Actor who)
    {
        Rect2 room = RoomFor(who);
        if (Stage.FoesFrom is not { } foes || who.Home.X > foes) return room;
        float end = Math.Min(room.End.X, Stage.OnPage(new(foes, 0)).X);
        return new(room.Position, new(Math.Max(LeastRoom, end - room.Position.X), room.Size.Y));
    }

    /// <summary>For the trial: how far the tail of what is said now ends beside whoever says it, and whether it lies over an enemy. None while nobody speaks who stands.</summary>
    internal (float Beside, bool IsOverAFoe)? Saying => _speaks is not var (bubble, who) || !IsInstanceValid(bubble) || who.Pose == "walk"
        ? null
        : (Math.Abs(bubble.Tip.X - Stage.OnPage(who.Above).X), who.Home.X < Stage.FoesFrom && bubble.Position.X + bubble.Size.X > Stage.OnPage(new(Stage.FoesFrom ?? 0, 0)).X + 1);

    /// <summary>How large what they say is written here.</summary>
    protected virtual BubbleSize Bubbles => BubbleSize.Large;
    /// <summary>What they say must not leave this.</summary>
    protected virtual Rect2 RoomFor(Actor who) => HasBars ? OnTheWay : Page;
    /// <summary>Over their heads are the health bars.</summary>
    protected virtual bool HasBars => true;

    /// <summary>It stands over one of them for a moment, and nothing waits for it.</summary>
    /// <param name="at">When.</param>
    /// <param name="sound">A row of content/sound/moments.json.</param>
    protected void Gain(int place, GainSlip slip, string sound, double at)
    {
        Front.Later(slip);
        Time.At(at, () =>
        {
            Tools.Heard?.At(sound);
            Front.AddChild(slip);
            slip.Position = (Stage.OnPage(Ours(place).Above) - new Vector2(slip.Size.X / 2, slip.Size.Y + 46)).Round();
        });
        Time.Over(at, EachGain, share =>
        {
            slip.Rises = share;
            if (share >= 1) slip.QueueFree();
        });
        LastsUntil(at + EachGain * .7);
    }

    /// <summary>Everything is won: the words on a red ribbon, and all of them celebrate.</summary>
    protected void Cheer(IEnumerable<int> whom)
    {
        const double Long = 3.6;
        // Those who did it party, each as their own people, gender and skill or style, with others by lot up to as many as there are places (D-1103 points
        // 4451, 4487, 4513, 4720), and the place's own treasures lie there.
        Dictionary<string, Filled> own = new()
        {
            ["party"] = new([.. Tools.Show.Squad.Select(goer => goer.Parties)], Tools.Show.AllParties),
            ["hoard"] = new([.. new[] { 1, 2 }.Select(number => $"treasures/{Tools.Show.Quest.Place}-{number}")]),
        };
        Title.Play(Tools, Time, Front, At, "quest-complete", Tools.Kit.Book.Say(Line.Of("playback/won")), stays: Long, own: own);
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
}
