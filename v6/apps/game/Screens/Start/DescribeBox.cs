using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.NewGame;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>Everything about the player's person that is only told and changes no number (D-1103 point 3996): free, for whoever was rolled or made.</summary>
internal sealed class DescribeBox
{
    private const float Sign = 52, NamesWide = 170, TextHigh = 62, LifeHigh = 104;

    /// <summary>A row of choices, of which one is picked.</summary>
    private sealed record Choices(Func<FlavorView, Seq<FreeChoice>> Of, IReadOnlyList<Toggle> Signs);

    private readonly StartTools _tools;
    private readonly CarvedBox _box;
    private readonly CalledRow _called;
    private readonly VoiceRow _voice;
    private readonly List<Choices> _choices = [];
    private readonly LongField _life;
    /// <summary>None: they are no fighter.</summary>
    private readonly Field? _attack;

    private DescribeBox(StartTools tools)
    {
        _tools = tools;
        _box = Dialog.Box(tools.Kit, Line.Of("start/describe-title"), DialogSize.List, About.PersonOrName, Mood.Everyday, tools.Open.CloseTop);
        _box.Inside.AddThemeConstantOverride("separation", 12);
        Add(Line.Of("start/name"), _called = new(tools, 220));
        Add(Line.Of("start/voice"), _voice = new(tools) { CustomMinimumSize = new(0, 64) });
        AddChoices(Line.Of("start/background"), view => view.Backgrounds);
        AddChoices(Line.Of("start/loves"), view => view.Orientations);
        AddChoices(Line.Of("start/body"), view => view.Bodies);
        Reading reading = tools.Founder.Reading;
        if (!reading.AttackOf(reading.You()).IsImprovised) Add(Line.Of("start/attack"), _attack = new("", reading.Def(OwnText.Attack).Longest, says => Writes(OwnText.Attack, says)) { CustomMinimumSize = new(0, TextHigh) });
        Add(Line.Of("start/about"), _life = new(reading.Def(OwnText.About).Longest, LifeHigh, says => Writes(OwnText.About, says)));
        _box.Inside.AddChild(new WordButton(tools.Kit, Line.Of("start/done"), tools.Open.CloseTop, Deed.Main) { SizeFlagsHorizontal = Control.SizeFlags.ShrinkCenter });
        Fill();
    }

    public static void Open(StartTools tools)
    {
        DescribeBox describes = new(tools);
        tools.Founder.Changed += describes.Fill;
        describes._box.TreeExited += () => tools.Founder.Changed -= describes.Fill;
        tools.Open.Open(describes._box, Layer.Dialog);
    }

    private void Fill()
    {
        _called.Fill();
        _voice.Fill();
        // Nothing is ever empty: until they write their own, there stands what was dealt (D-1103 points 4541, 4558).
        Reading reading = _tools.Founder.Reading;
        if (!_life.IsBeingWritten) _life.Text = _tools.Words.LifeOf(reading, reading.You());
        if (_attack is { } attack && !attack.Line.HasFocus()) attack.Line.Text = _tools.Words.AttackNameOf(reading, reading.You()) ?? "";
        FlavorView view = reading.FlavorView();
        foreach ((Func<FlavorView, Seq<FreeChoice>> of, IReadOnlyList<Toggle> signs) in _choices)
            foreach ((FreeChoice choice, Toggle sign) in of(view).Zip(signs)) sign.IsOn = choice.IsPicked;
    }

    private void Add(Line name, Control what)
    {
        HBoxContainer row = new();
        row.AddThemeConstantOverride("separation", 14);
        row.AddChild(new Words(_tools.Kit, name, TextSize.Plain, Weight.Bold) { CustomMinimumSize = new(NamesWide, 0), GivesWay = true });
        what.SizeFlagsHorizontal = Control.SizeFlags.ExpandFill;
        row.AddChild(what);
        _box.Inside.AddChild(row);
    }

    private void AddChoices(Line name, Func<FlavorView, Seq<FreeChoice>> of)
    {
        Reading reading = _tools.Founder.Reading;
        Gender gender = reading.Unit(reading.You()).Gender;
        HFlowContainer all = new();
        foreach (string way in new[] { "h_separation", "v_separation" }) all.AddThemeConstantOverride(way, 4);
        // What a press says hangs on all that was said by then.
        Toggle[] signs = [.. of(reading.FlavorView()).Select((choice, at) => new Toggle(_tools.Kit, choice.Mark is { } mark ? Signs.Of(mark, gender) : null, choice.Name, () => _tools.Does(of(reading.FlavorView())[at].Does), Sign) { HasEdge = true, HasName = choice.Mark is null })];
        foreach (Toggle sign in signs) all.AddChild(sign);
        _choices.Add(new(of, signs));
        Add(name, all);
    }

    /// <summary>What they write is theirs, whoever is rolled next; all taken away, what was dealt is there again.</summary>
    private void Writes(Key<OwnText> text, string says) => _tools.Says(was => was with { Texts = says.Trim().Length > 0 ? was.Texts.SetItem(text, says) : was.Texts.Remove(text) });
}
