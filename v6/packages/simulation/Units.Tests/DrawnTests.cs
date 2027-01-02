using Misfits.Asks;
using Misfits.Core;
using Misfits.Testing;
using Xunit;
using static Misfits.Units.Tests.UnitGame;

namespace Misfits.Units.Tests;

/// <summary>What the player has written and drawn for somebody at a price, and what is kept of it.</summary>
public sealed class DrawnTests
{
    private static readonly Key<OwnText> Clothes = new("look/clothes"), Tail = new("look/tail"), Attacking = new("pose/attacking"), Sad = new("pose/sad");
    private static readonly Key<FigureSound> Cut = new("blow/cut"), Smash = new("blow/smash"), Swing = new("start/light-swing");
    private readonly TestGame _game = New();
    private readonly Id<Unit> _merc;

    public DrawnTests() => _merc = _game.Joined(Standing.Merc);

    private static Reply[] Of(Wanted wanted) => [.. wanted.Texts.Select(text => new Reply(text.Text.Name, $"The AI's {text.Text}."))];

    private static Reply[] Sounds(string blow) => [new("attack start", "light swing"), new("attack blow", blow), new("attack touches", ""), new("work", ""), new("work beside", ""), new("leisure", ""), .. Arrows];

    private static readonly Reply[] Arrows = [new("attack way", "Shoot"), new("attack flies", "arrow"), new("attack flies-count", "3"), new("attack flies-together", "no"), new("attack flies-path", "arc"), new("attack flies-colour", "none"), new("attack sheds", "a little rune")];

    private void WriteLook()
    {
        _game.Must(new AskLook(_merc, ThenDraw: false));
        _game.Answer<LookWordsDealt>(_merc, [.. Of(_game.Asked<LookWordsDealt>(_merc)!.Wanted), new("colours", "Deep teal #1f6f6b", "Cream #F0E8D0", "Gold #c9a227")]);
    }

    private void WritePoses(string blow, bool thenDraw = false)
    {
        _game.Must(new AskPoses(_merc, thenDraw));
        PoseWordsDealt dealt = _game.Asked<PoseWordsDealt>(_merc)!;
        _game.Answer<PoseWordsDealt>(_merc, [.. Of(dealt.Wanted), .. dealt.Poses.Select(pose => new Reply($"in {pose}", $"{{\"holds\": [\"{pose}\"]}}")), .. Sounds(blow)]);
    }

    private void HavePortrait(int file = 5)
    {
        WriteLook();
        _game.Must(new AskSplash(_merc));
        _game.Answer<SplashDealt>(_merc, new Reply("file", $"{file}"));
        _game.Must(new KeepLook(_merc, DrawnPart.Portrait));
    }

    private void Draw(int file, params Reply[] more)
    {
        _game.Must(new AskSheet(_merc));
        _game.Answer<SheetDealt>(_merc, [new("file", $"{file}"), .. more]);
    }

    [Fact]
    public void TheLookIsWrittenRoundWhatThePlayerWrote()
    {
        _game.Must(new SetText(_merc, Clothes, "A red coat."));
        _game.Must(new AskLook(_merc, ThenDraw: false));
        LookWordsDealt dealt = _game.Asked<LookWordsDealt>(_merc)!;
        Assert.Equal([new Written(Clothes, "A red coat.")], dealt.Given);
        Assert.DoesNotContain(dealt.Wanted.Texts, text => text.Text == Clothes);
        _game.Answer<LookWordsDealt>(_merc, [.. Of(dealt.Wanted), new("look/clothes", "A blue one."), new("colours", "Deep teal #1f6f6b", "Cream #F0E8D0", "Gold #c9a227")]);
        Assert.Equal(new WrittenText("A red coat.", Writer.Player), _game.Now.OwnWordsOf(_merc).Texts[Clothes]);
        Assert.Equal([new NamedColour("Deep teal", "#1f6f6b"), new("Cream", "#f0e8d0"), new("Gold", "#c9a227")], _game.Now.ColoursOf(_merc));
    }

    [Fact]
    public void TheirColoursAreTheirLooksUntilSomebodySaysOtherwise()
    {
        Seq<NamedColour> look = _game.Now.ColoursOf(_merc), own = [new("Red", "#ff0000"), new("Grey", "#777777"), new("White", "#ffffff")];
        Assert.Equal(_game.Now.Def(_game.Now.Unit(_merc).Look).Colours, look.Select(colour => colour.Code));
        _game.Must(new SetColours(_merc, own));
        WriteLook();
        Assert.Equal(own, _game.Now.ColoursOf(_merc));
        Assert.Equal("units/no-colour", _game.Refused(new SetColours(_merc, [new(" ", "#ff0000"), own[1], own[2]])));
        _game.Must(new SetColours(_merc, null));
        Assert.Equal(look, _game.Now.ColoursOf(_merc));
    }

    [Fact]
    public void ColoursThatAreNoneChangeNothing()
    {
        Seq<NamedColour> look = _game.Now.ColoursOf(_merc);
        _game.Must(new AskLook(_merc, ThenDraw: false));
        _game.Answer<LookWordsDealt>(_merc, new("look/clothes", "A coat."), new("colours", "Deep teal #1f6f6b", "Cream", "Gold #c9a227"));
        Assert.Equal((look, "A coat."), (_game.Now.ColoursOf(_merc), _game.Now.OwnWordsOf(_merc).Texts[Clothes].Says));
    }

    [Fact]
    public void APortraitNeedsItsWordsAndWaitsBesideTheOldOne()
    {
        Assert.Equal("units/not-written-yet", _game.Refused(new AskSplash(_merc)));
        WriteLook();
        _game.Must(new SetText(_merc, Tail, ""));
        Assert.Null(_game.Refused(new AskSplash(_merc)));
        _game.Must(new AskSplash(_merc));
        Assert.Equal("units/asked-already", _game.Refused(new AskVoice(_merc, "")));
        _game.Answer<SplashDealt>(_merc, new Reply("file", "5"));
        Assert.Null(_game.Now.DrawnOf(_merc, DrawnPart.Portrait));
        Assert.Equal("units/keep-one-first", _game.Refused(new AskSplash(_merc)));

        _game.Must(new KeepLook(_merc, DrawnPart.Portrait));
        Assert.Equal(5, _game.Now.DrawnOf(_merc, DrawnPart.Portrait));
        Assert.Equal("units/nothing-waits", _game.Refused(new DropLook(_merc, DrawnPart.Portrait)));
        _game.Must(new AskSplash(_merc));
        _game.Answer<SplashDealt>(_merc, new Reply("file", "6"));
        _game.Must(new DropLook(_merc, DrawnPart.Portrait));
        Assert.Equal(new DrawnPiece(5, null), _game.Now.PieceOf(_merc, DrawnPart.Portrait));
    }

    [Fact]
    public void WhatCannotBeDrawnLeavesEverythingAsItWas()
    {
        HavePortrait();
        _game.Must(new AskSplash(_merc));
        _game.Must(new DropRequest(_game.Now.RequestOf<SplashDealt>(new OneUnit(_merc))!.Id));
        Assert.Equal((new DrawnPiece(5, null), 0), (_game.Now.PieceOf(_merc, DrawnPart.Portrait), _game.Now.RequestsOf(new OneUnit(_merc)).Count));
    }

    [Fact]
    public void WrittenAndDrawnInOneGo()
    {
        _game.Must(new AskLook(_merc, ThenDraw: true));
        _game.Answer<LookWordsDealt>(_merc, Of(_game.Asked<LookWordsDealt>(_merc)!.Wanted));
        Assert.Contains(_game.Asked<SplashDealt>(_merc)!.Look, line => line.Text == Clothes);
    }

    [Fact]
    public void WhereTheAiLeftALineOutNothingIsDrawn()
    {
        _game.Must(new AskLook(_merc, ThenDraw: true));
        _game.Answer<LookWordsDealt>(_merc, new Reply("look/clothes", "A coat."));
        Assert.Empty(_game.Now.OpenRequests());
    }

    [Fact]
    public void FiguresAreDrawnFromAKeptPortraitAndBringTheirSounds()
    {
        WritePoses("smash");
        Assert.Equal("units/no-own-portrait", _game.Refused(new AskSheet(_merc)));
        HavePortrait();
        LookSounds before = _game.Now.SoundsOf(_merc);
        _game.Must(new AskSheet(_merc));
        SheetDealt dealt = _game.Asked<SheetDealt>(_merc)!;
        Assert.Equal((5, 0, 15), (dealt.Portrait, dealt.ToHear.Count, dealt.Poses.Count));
        Assert.All(dealt.Poses, pose => Assert.NotNull(pose.InThePicture));
        _game.Answer<SheetDealt>(_merc, new Reply("file", "8"));
        Assert.Equal(before, _game.Now.SoundsOf(_merc));
        _game.Must(new KeepLook(_merc, DrawnPart.Figures));
        Assert.Equal((new AttackSounds(Swing, Smash), null, null), (_game.Now.SoundsOf(_merc).Attack, _game.Now.SoundsOf(_merc).Work, _game.Now.SoundsOf(_merc).Leisure));

        _game.Must(new WearLook(_merc, DrawnPart.Figures, TheirOwn: false));
        Assert.Equal((null, before), (_game.Now.DrawnOf(_merc, DrawnPart.Figures), _game.Now.SoundsOf(_merc)));
        _game.Must(new WearLook(_merc, DrawnPart.Figures, TheirOwn: true));
        Assert.Equal((8, Smash), (_game.Now.DrawnOf(_merc, DrawnPart.Figures), _game.Now.SoundsOf(_merc).Attack.Blow));
    }

    [Fact]
    public void WhatFliesIsKeptWithTheFiguresThatShowIt()
    {
        HavePortrait();
        WritePoses("smash");
        Draw(8);
        Assert.Null(_game.Now.AttackSeenIn(_merc));
        _game.Must(new KeepLook(_merc, DrawnPart.Figures));
        // What is on no list is as if it weren't said.
        AttackSeen arrows = new("shoot") { Flies = new("arrow", 3, "arc", Together: false) };
        Assert.Equal(arrows, _game.Now.AttackSeenIn(_merc));
        _game.SaveAndLoad();
        Assert.Equal(arrows, _game.Now.AttackSeenIn(_merc));

        _game.Must(new SetText(_merc, Attacking, "Cuts with a burning sabre."));
        Draw(9, new("attack way", "swing"), new("attack sheds", "embers"));
        Assert.Equal(arrows, _game.Now.AttackSeenIn(_merc));
        _game.Must(new DropLook(_merc, DrawnPart.Figures));
        Assert.Equal(arrows, _game.Now.AttackSeenIn(_merc));
        Draw(10);
        _game.Must(new KeepLook(_merc, DrawnPart.Figures));
        Assert.Equal(new AttackSeen("swing") { Sheds = "embers" }, _game.Now.AttackSeenIn(_merc));
        _game.Must(new WearLook(_merc, DrawnPart.Figures, TheirOwn: false));
        Assert.Null(_game.Now.AttackSeenIn(_merc));
    }

    [Fact]
    public void APickStaysWithTheSamePosesAndGoesWithNewOnes()
    {
        HavePortrait();
        WritePoses("smash");
        Draw(8);
        _game.Must(new KeepLook(_merc, DrawnPart.Figures));
        _game.Must(new SetAttackSounds(_merc, new(Swing, Cut)));
        Draw(9);
        _game.Must(new KeepLook(_merc, DrawnPart.Figures));
        Assert.Equal(Cut, _game.Now.SoundsOf(_merc).Attack.Blow);

        WritePoses("smash");
        Draw(10);
        Assert.Equal(Cut, _game.Now.SoundsOf(_merc).Attack.Blow);
        _game.Must(new DropLook(_merc, DrawnPart.Figures));
        Assert.Equal((Cut, 9), (_game.Now.SoundsOf(_merc).Attack.Blow, _game.Now.DrawnOf(_merc, DrawnPart.Figures)));
        // The same new poses once more: their sounds weren't lost with the picture.
        Draw(11);
        _game.Must(new KeepLook(_merc, DrawnPart.Figures));
        Assert.Equal(Smash, _game.Now.SoundsOf(_merc).Attack.Blow);
    }

    [Fact]
    public void APoseThePlayerWroteIsReadWhenItIsDrawn()
    {
        HavePortrait();
        WritePoses("smash");
        Draw(8);
        _game.Must(new KeepLook(_merc, DrawnPart.Figures));
        _game.Must(new SetLeisureSound(_merc, new(new("beside/hearth-or-campfire"))));

        _game.Must(new SetText(_merc, Attacking, "Cuts with a sabre."));
        _game.Must(new SetText(_merc, Sad, "Weeps over a sabre."));
        _game.Must(new AskSheet(_merc));
        SheetDealt dealt = _game.Asked<SheetDealt>(_merc)!;
        Assert.Equal([Sad, Attacking], dealt.Poses.Where(pose => pose.InThePicture is null).Select(pose => pose.Pose));
        Assert.Equal([Figure.Attack], dealt.ToHear);
        // Meanwhile the player thinks again about one of them.
        _game.Must(new SetText(_merc, Sad, "Weeps."));
        _game.Answer<SheetDealt>(_merc, new("file", "9"), new("in pose/attacking", "sabre"), new("in pose/sad", "sabre"), new("attack start", "light swing"), new("attack blow", "cut"), new("leisure", "breeze"));
        _game.Must(new KeepLook(_merc, DrawnPart.Figures));
        Assert.Equal((Cut, new Key<FigureSound>("beside/hearth-or-campfire")), (_game.Now.SoundsOf(_merc).Attack.Blow, _game.Now.SoundsOf(_merc).Leisure));
        Assert.Equal(("sabre", null), (_game.Now.OwnWordsOf(_merc).InThePicture[Attacking], _game.Now.OwnWordsOf(_merc).InThePicture.GetValueOrDefault(Sad)));
    }

    [Fact]
    public void AVoiceOfTheirOwnIsUsedUntilAnotherIsPicked()
    {
        _game.Must(new AskVoice(_merc, "Like gravel."));
        Assert.Equal("Like gravel.", _game.Asked<VoiceDealt>(_merc)!.Wish);
        _game.Answer<VoiceDealt>(_merc, new Reply("file", "3"));
        _game.Must(new KeepLook(_merc, DrawnPart.Voice));
        Assert.Equal(3, _game.Now.DrawnOf(_merc, DrawnPart.Voice));
        _game.Must(new SetVoice(_merc, _game.Now.Defs<Voice>()[0].Key));
        Assert.Null(_game.Now.DrawnOf(_merc, DrawnPart.Voice));
        _game.Must(new WearLook(_merc, DrawnPart.Voice, TheirOwn: true));
        Assert.Equal(3, _game.Now.DrawnOf(_merc, DrawnPart.Voice));
    }

    [Fact]
    public void ACaptiveIsNeverDrawn()
    {
        Id<Unit> captive = _game.Joined(Standing.Captive);
        Assert.Equal("units/still-captive", _game.Refused(new AskLook(captive, ThenDraw: false)));
        Assert.Equal("units/still-captive", _game.Refused(new WearLook(captive, DrawnPart.Portrait, TheirOwn: true)));
        Assert.Equal("units/nothing-drawn", _game.Refused(new WearLook(_merc, DrawnPart.Portrait, TheirOwn: true)));
    }

    [Fact]
    public void WhoIsRetiredKeepsAllOfItAndWhoIsGoneOnlyTheirFace()
    {
        HavePortrait();
        WritePoses("smash");
        Draw(8);
        _game.Must(new KeepLook(_merc, DrawnPart.Figures));
        (DrawnPieces?, Seq<WrittenText>, Seq<string>, LookSounds) before = AllOfIt();
        _game.Do(change => change.SetLeaving(_merc, Departure.Retired));
        _game.Do(UnitsModule.LeaversGo);
        _game.SaveAndLoad();
        Assert.Equal(before, AllOfIt());

        _game.Do(change => change.Leave(_merc, Departure.ContactCut));
        Assert.Equal(new DrawnPieces { Portrait = new(5, null) }, _game.Now.Row(UnitState.Drawn.Table, _merc));
        Assert.Empty(_game.Now.OwnWordsOf(_merc).Texts);
        _game.Do(change => change.Forget([_merc]));
        Assert.Null(_game.Now.Row(UnitState.Drawn.Table, _merc));

        (DrawnPieces?, Seq<WrittenText>, Seq<string>, LookSounds) AllOfIt() =>
            (_game.Now.Row(UnitState.Drawn.Table, _merc), _game.Now.OwnWordsOf(_merc).Texts.Values.ToSeq(), _game.Now.OwnWordsOf(_merc).InThePicture.Values.ToSeq(), _game.Now.SoundsOf(_merc));
    }
}
