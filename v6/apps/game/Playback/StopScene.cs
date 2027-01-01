using Godot;
using Misfits.Game.Battle;
using Misfits.Game.Kit.Pieces;
using Misfits.Quests;
using Misfits.Views;
using Misfits.Game.People;
using Misfits.Game.Playback.Titles;
using Side = Misfits.Fight.Side;

namespace Misfits.Game.Playback;

/// <summary>A room on the way: they come in, say what they say, do what there is to do, and go on.</summary>
internal abstract partial class StopScene : Scene
{
    private const float EnvoyStands = 1260, BannerStands = 1500, BannerHigh = 690;
    private const double EnvoyGoes = .5;
    private readonly StopView _stop;
    private readonly StopView? _next;

    protected StopScene(PlayTools tools, StopView stop, IReadOnlyList<StageFoe> foes) : base(tools, tools.PlaceOf(stop.Where), foes, StepOf(tools.Show.Quest, stop.Where))
    {
        (_stop, _next) = (stop, tools.Show.Stops.SkipWhile(one => one != stop).Skip(1).FirstOrDefault());
        Time.At(0, () => Tools.Heard?.At("room-changes"));
        if (tools.Show.Conditions.Any(on => on.What.Name == "dread-fog")) Stage.AddBehind(new DreadFog(tools.Kit));
        At = Fades / 2;
        double comes = At;
        WalkIn();
        if (stop.Number == 0) At = Math.Max(At, Opens(comes));
        if (stop.Number == 0 && tools.Show.Envoy is { } envoy && tools.Words.Opening is { } opening) Hear(envoy, opening, foes.Count);
        foreach (Spoken line in stop.Before.AsEnumerable()) Say(line);
    }

    /// <summary>A quest opens with the name of its place, while they walk in; then comes what lies on it, one after the other, and only then the talk (D-1103 point 4348).</summary>
    /// <returns>When all of it has been seen.</returns>
    private double Opens(double at)
    {
        QuestShow show = Tools.Show;
        at = Title.Play(Tools, Time, Front, at, $"place/{show.Kind}", Tools.Kit.Book.Say(show.Place));
        foreach (ConditionOnNotice on in show.Conditions.AsEnumerable())
            at = Title.Play(Tools, Time, Front, at, on.What.Name, Tools.Kit.Book.Say(on.Name), [new(Signs.Of(on.What), Tools.Kit.Book.Say(on.About))]);
        return at;
    }

    /// <summary>After what there was to do: who is hurt, what they say, and on.</summary>
    protected void GoOn()
    {
        // Whoever fell has it already. Its slip lies over their card.
        foreach (WoundView wound in _stop.Wounds.AsEnumerable()) Time.At(At, () => Tools.Tally.Hurts(Tools.PlaceOf(wound.Unit)));
        foreach (Spoken line in _stop.After.AsEnumerable()) Say(line);
        // The treasure lies in the same room, behind the last of them.
        if (_next is TreasureStop) return;
        if (_next is not null) WalkOut();
        else if (Tools.Show.Home.IsWon) Cheer(Places.Where(CanMove));
        else Fail();
        GoDark();
    }

    /// <summary>Before the first room the envoy tells them what it is about, and one of them answers. The foes aren't there yet.</summary>
    private void Hear(EnvoyView envoy, Content.SpokenLine opening, int foes)
    {
        Actor stands = new(Tools.Kit, $"envoys/{envoy.Drawn}", 1, BattleStage.Centimetre, looksLeft: true, Tools.Sharpness) { Position = new(EnvoyStands, BattleStage.Floor), Home = new(EnvoyStands, BattleStage.Floor) };
        PictureBox banner = new(Tools.Kit, $"banners/{envoy.Faction}") { Size = new(BannerHigh * 547 / 820, BannerHigh), Position = new(BannerStands, BattleStage.Floor - BannerHigh + 6) };
        Stage.AddBehind(banner);
        Stage.Add(stands);
        for (int foe = 0; foe < foes; foe++) Stage[new(Side.Foes, foe)].Modulate = Colors.Transparent;
        Say(stands, opening, envoy.Voice, "talk", ribbon: (Tools.Kit.Book.Say(envoy.Of), new(envoy.Cloth)));
        foreach (Spoken line in Tools.Show.Leaving.Where(line => line.When == SaidWhen.ToEnvoy)) Say(line);
        Time.Over(At, EnvoyGoes, share =>
        {
            stands.Modulate = banner.Modulate = new(1, 1, 1, 1 - share);
            for (int foe = 0; foe < foes; foe++) Stage[new(Side.Foes, foe)].Modulate = new(1, 1, 1, share);
            if (share < 1) return;
            stands.QueueFree();
            banner.QueueFree();
        });
        At += EnvoyGoes;
    }

    /// <summary>Snow lies on every ground under the open sky but on water, and rain makes earth mud.</summary>
    private static string? StepOf(Quest quest, SettingView where) => (where.Step, where.Cover, quest.Weather.Name) switch
    {
        (null, _, _) => null,
        (not "step-water", Cover.Outdoors, "snowfall" or "blizzard") => "step-snow",
        ("step-dirt", Cover.Outdoors, "rain" or "downpour" or "storm") => "step-mud",
        var (own, _, _) => own,
    };
}
