using Godot;
using Misfits.Core;
using Misfits.Game.Fortune.Reveal;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.NewGame;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>What the player's person is called: their title, their name, and a die for another name.</summary>
internal sealed partial class CalledRow : HBoxContainer
{
    private static readonly Key<OwnText> Title = new("title");
    private readonly StartTools _tools;
    private readonly Field _title, _name;

    public CalledRow(StartTools tools, float titleWide)
    {
        _tools = tools;
        Reading reading = tools.Founder.Reading;
        AddThemeConstantOverride("separation", 10);
        // The scenario's title stands there pale until they write one.
        _title = new("", reading.Def(Title).Longest, says => tools.Says(was => was with { Texts = says.Trim().Length > 0 ? was.Texts.SetItem(Title, says.Trim()) : was.Texts.Remove(Title) })) { CustomMinimumSize = new(titleWide, 58), SizeFlagsHorizontal = SizeFlags.Fill };
        _title.Line.PlaceholderText = tools.Kit.Book.Say(reading.WordOf(reading.Scenario().Key, Scenario.Title));
        // Without a name there is the one they had.
        _name = new("", reading.The<UnitNumbers>().LongestName + 1, says => { if (Named(says) is { } name) tools.Says(was => was with { Name = name }); });
        AddChild(_title);
        AddChild(_name);
        AddChild(SignButton.WithIcon(tools.Kit, "buttons/random", Line.Of("start/another-name"), () => tools.Does(new DealYourName()), 58));
        Fill();
    }

    public void Fill()
    {
        Reading reading = _tools.Founder.Reading;
        FullName name = reading.Unit(reading.You()).Name;
        // While they type it is theirs: "Ada " is on the way to "Ada Ferrow".
        if (Named(_name.Line.Text) != name) _name.Line.Text = $"{name.Given} {name.Family}".Trim();
        string title = reading.SaidOfYou().Texts.GetValueOrDefault(Title, "");
        if (_title.Line.Text.Trim() != title) _title.Line.Text = title;
    }

    private static FullName? Named(string says) => says.Split((char[]?)null, 2, StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries) switch
    {
        [var given, var family] => new(given, family),
        [var given] => new(given, ""),
        _ => null,
    };
}

/// <summary>Who they are and so how they speak: arrows through all who fit them, and what somebody like that says to us first.</summary>
internal sealed partial class VoiceRow : HBoxContainer
{
    private readonly StartTools _tools;
    private readonly Words _name = new("", TextSize.Plain, Weight.Heavy) { GivesWay = true, Align = HorizontalAlignment.Center, CustomMinimumSize = new(170, 0) };
    private readonly Words _says = new("", TextSize.Small) { Wraps = true, IsSlanted = true, SizeFlagsHorizontal = SizeFlags.ExpandFill, SizeFlagsVertical = SizeFlags.ShrinkCenter };
    private Seq<FreeChoice> _all = [];
    private string? _asked;
    private bool _isHeard;

    public VoiceRow(StartTools tools)
    {
        _tools = tools;
        AddThemeConstantOverride("separation", 10);
        AddChild(new SignButton(tools.Kit, "arrow", Line.Of("start/voice-before"), () => Step(-1), 42));
        AddChild(_name);
        AddChild(new SignButton(tools.Kit, "arrow", Line.Of("start/voice-next"), () => Step(1), 42) { IsMirrored = true });
        AddChild(_says);
        Fill();
    }

    public async void Fill()
    {
        Reading reading = _tools.Founder.Reading;
        _all = reading.FlavorView().Archetypes;
        PersonView who = reading.PersonView(reading.You());
        FreeChoice now = _all.First(one => one.IsPicked);
        _name.Text = _tools.Kit.Book.Say(now.Name);
        string asks = $"{now.Key} {who.Unit} {who.Gender}";
        if (asks == _asked) return;
        (_asked, _says.Text) = (asks, "");
        bool isHeard = _isHeard;
        _isHeard = false;
        // Their lines lie on the disk.
        Greeting? greeting = await Task.Run(Greeting.Of(reading, _tools.Words, who));
        if (!IsInstanceValid(this) || asks != _asked || greeting is null) return;
        _says.Text = $"\"{greeting.Says}\"";
        if (isHeard && greeting is { Voice: { } voice, Clip: { } clip }) _tools.Hears(voice, clip);
    }

    private void Step(int by)
    {
        int at = _all.ToList().FindIndex(one => one.IsPicked);
        _isHeard = true;
        _tools.Does(_all[(at + by + _all.Count) % _all.Count].Does);
    }
}
