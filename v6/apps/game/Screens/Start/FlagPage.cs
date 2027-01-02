using Godot;
using Misfits.Core;
using Misfits.Game.Fort;
using Misfits.Game.Fortune;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.NewGame;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>What choosing a name and a flag needs, for a company that is still to begin and for one that is played.</summary>
/// <param name="Done">It flies so.</param>
internal sealed record FlagTools(KitTools Kit, Func<Reading> Reading, Action<Command> Does, Action Done);

/// <summary>What the company is called, and the flag it flies (picture screens/start-6-flag): large on its pole, and beside it all it is put together from.</summary>
internal sealed partial class FlagPage : StartPage
{
    private static readonly FlagPlace Flies = new(new(166, 168), 720, IsHanging: false, Depth: 0);
    private readonly FlagTools _tools;
    private readonly CompanyName _name;
    private readonly FlagPicker _patterns, _emblems;
    private readonly FlagPots _pots;
    private readonly LevelSlider _size;
    private FlagCloth? _cloth;
    private FlagView? _shown;
    private bool _isDealt;

    public FlagPage(FlagTools tools) : base(tools.Kit, "flag")
    {
        _tools = tools;
        Reading reading = tools.Reading();
        FlagNumbers numbers = reading.The<FlagNumbers>();
        _name = Put(new CompanyName(tools), new(540, 52, 440, 62));
        _patterns = Put(new FlagPicker(Kit, reading.PatternSheets(), isOfEmblems: false, new(800, 256), headWide: 704, key => Set(flag => flag with { Pattern = new(key) })), new(1020, 206, 800, 256));
        _emblems = Put(new FlagPicker(Kit, reading.EmblemSheets(), isOfEmblems: true, new(782, 246), headWide: 330, key => Set(flag => flag with { Emblem = new(key) })), new(1038, 498, 782, 246));
        _size = Put(new LevelSlider(reading.CompanyFlag().Size, size => Set(flag => flag with { Size = size }), numbers.Smallest, numbers.Largest, numbers.SizeStep) { CustomMinimumSize = Vector2.Zero }, new(1496, 494, 276, 42));
        Put(new Words(Kit, Line.Of("start/emblem-size"), TextSize.Plain, Weight.Bold) { GivesWay = true, Align = HorizontalAlignment.Right }, new(1420, 498, 66, 36));
        _pots = Put(new FlagPots(Kit, reading.FlagDyes(), new(552, 124), (pot, colour) => Set(flag => pot switch
        {
            FlagPot.Cloth => flag with { Cloth = colour },
            FlagPot.Pattern => flag with { Second = colour },
            _ => flag with { EmblemColour = colour },
        })), new(1042, 780, 552, 124));
        Put(new PaintedDie(Kit, Line.Of("start/another-flag"), Deal), new(1640, 772, 190, 140));
        const float Button = 330;
        Put(new OpenButton(Kit, Line.Of("start/fly-it"), tools.Done), new(1420, 956, Button, OpenButton.HighAt(Button)));
    }

    protected override void Lay(NewCompanyView view) => Show(view.Company, view.Flag);

    public void Show(string company, FlagView flies)
    {
        _name.Show(company);
        if (flies == _shown) return;
        _shown = flies;
        Flag flag = _tools.Reading().CompanyFlag();
        _patterns.Show(flies, _isDealt);
        _emblems.Show(flies, _isDealt);
        _pots.Show(flag);
        _size.Show(flag.Size);
        _cloth?.QueueFree();
        _cloth = Put(new FlagCloth(Kit.Pictures, flies, Flies));
    }

    private void Set(Func<Flag, Flag> set) => _tools.Does(new SetFlag(set(_tools.Reading().CompanyFlag())));

    private void Deal()
    {
        _isDealt = true;
        _tools.Does(new DealFlag());
        _isDealt = false;
    }

    /// <summary>The name on the painted ribbon, and a die for another.</summary>
    private sealed partial class CompanyName : HBoxContainer
    {
        private readonly Field _field;
        private bool _isWriting;

        public CompanyName(FlagTools tools)
        {
            AddThemeConstantOverride("separation", 10);
            _field = new("", Naming.LongestName, says =>
            {
                // Without a name it keeps the one it had.
                if (says.Trim().Length == 0) return;
                _isWriting = true;
                tools.Does(new NameCompany(says));
                _isWriting = false;
            });
            AddChild(_field);
            AddChild(SignButton.WithIcon(tools.Kit, "buttons/random", Line.Of("start/another-name"), () => tools.Does(new DealCompanyName()), 62));
        }

        public void Show(string name)
        {
            if (!_isWriting && _field.Line.Text != name) _field.Line.Text = name;
        }
    }
}
