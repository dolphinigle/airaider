using Godot;
using Misfits.Core;
using Misfits.Game.Fortune.Reveal;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.NewGame;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>Who the player's person is, and so how they speak. Whenever another is chosen, somebody like that is heard.</summary>
internal static partial class Voices
{
    public static FreeChoice Now(Reading reading) => reading.FlavorView().Archetypes.First(one => one.IsPicked);

    public static void Step(StartTools tools, int by) => Take(tools, Around.Next(tools.Founder.Reading.FlavorView().Archetypes, by));

    /// <summary>All of them in one box.</summary>
    public static void Choose(StartTools tools)
    {
        const int Columns = 5;
        Seq<FreeChoice> all = tools.Founder.Reading.FlavorView().Archetypes;
        GiltBox box = new(GiltBox.Large, Line.Of("start/voice"), tools.Kit);
        ScrollList list = box.Sheet.Put(new ScrollList(tools.Kit, 52, () => new VoiceChip(tools.Kit, which => Pick(all[which])), (chip, at) => ((VoiceChip)chip).Show(all[at], at), Line.Of("start/none")) { Columns = Columns, Gap = 9 }, PaintedPage.At(24, 70, 960, 628));
        box.Sheet.Put(PaintedButton.Small(tools.Kit, Line.Of("start/back"), tools.Open.CloseTop, TextSize.Heading), PaintedPage.At(369, 708, 270, 62));
        tools.Open.Open(box, Layer.Popup);
        list.Show(all.Count);
        list.Reveal(all.ToList().FindIndex(one => one.IsPicked));

        void Pick(FreeChoice voice)
        {
            tools.Open.CloseTop();
            Take(tools, voice);
        }
    }

    private static async void Take(StartTools tools, FreeChoice voice)
    {
        tools.Does(voice.Does);
        Reading reading = tools.Founder.Reading;
        // Their lines lie on the disk.
        Greeting? greeting = await Task.Run(Greeting.Of(reading, tools.Words, reading.PersonView(reading.You())));
        // Meanwhile it may be another one again.
        if (tools.Founder.Reading.IsChoosing() && Now(tools.Founder.Reading).Key == voice.Key && greeting is { Voice: { } speaks, Clip: { } clip }) tools.Hears(speaks, clip);
    }

    private sealed partial class VoiceChip(KitTools kit, Action<int> picks) : Chip(kit, () => { })
    {
        private int _which;

        public void Show(FreeChoice voice, int which)
        {
            (_which, IsOn) = (which, voice.IsPicked);
            Says(voice.Name);
        }

        protected override void Act() => picks(_which);
    }
}

/// <summary>One of several things that can be said of somebody: its name, and above it its woodcut if it has one.</summary>
internal partial class Chip : Pressable
{
    private readonly Words _name;
    private readonly Control? _sign;

    public Chip(KitTools kit, Action does, Control? sign = null) : base(kit, does)
    {
        AddChild(_name = new("", sign is null ? TextSize.Strong : TextSize.Small, Weight.Bold) { IsSign = true, GivesWay = true, Align = HorizontalAlignment.Center });
        if (sign is not null) AddChild(_sign = sign);
        this.LaysOut(Lay);
    }

    public bool IsOn { get; set { field = value; _name.Ink = value ? Colours.OnDark : Colours.Ink; QueueRedraw(); } }

    protected override string PressSound => "toggle";

    public void Says(Line name) => _name.Text = Kit.Book.Say(name);

    public override void _Draw()
    {
        Framed.Card(this, new(Vector2.Zero, Size), IsOn ? Colours.Good : State is PressState.Under or PressState.Pressed ? Colours.PickedCard : Colours.Card, IsOn ? Colours.Picked : Colours.Low);
        DrawFocus(new(Vector2.Zero, Size));
    }

    private void Lay()
    {
        const float NameHigh = 24, Edge = 6;
        if (_sign is null)
        {
            (_name.Position, _name.Size) = (new(Edge, 0), Size - new Vector2(2 * Edge, 0));
            return;
        }
        float side = Size.Y - NameHigh - Edge;
        (_sign.Position, _sign.Size) = (new((Size.X - side) / 2, Edge / 2), new(side, side));
        (_name.Position, _name.Size) = (new(Edge, side + Edge / 2), new(Size.X - 2 * Edge, NameHigh));
    }
}

/// <summary>A sheet in a gilt frame over the page, with its title.</summary>
internal sealed partial class GiltBox : Control
{
    /// <summary>As they are measured in the painting.</summary>
    public static readonly Vector2 Large = new(1080, 846);
    private const float Rim = 10;

    /// <param name="size">As it is measured in the painting.</param>
    public GiltBox(Vector2 size, Line title, KitTools kit)
    {
        (CustomMinimumSize, TextureFilter) = ((size * PaintedPage.Unit).Round(), TextureFilterEnum.LinearWithMipmaps);
        Sheet = PaintedSheet.Plain();
        Rect2 inside = PaintedPage.At(Rim, Rim, size.X - 2 * Rim, size.Y - 2 * Rim);
        (Sheet.Position, Sheet.Size) = (inside.Position, inside.Size);
        AddChild(Sheet);
        Sheet.Put(new Words(kit, title, TextSize.Key, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center, GivesWay = true }, PaintedPage.At(0, 0, Sheet.Room.X, 58));
    }

    public PaintedSheet Sheet { get; }

    public override void _Draw() => PaintedFrames.Gilt.Draw(this, new(Vector2.Zero, CustomMinimumSize));
}
