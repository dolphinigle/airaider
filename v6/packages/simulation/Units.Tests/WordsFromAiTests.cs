using Misfits.Asks;
using Misfits.Core;
using Misfits.Testing;
using Xunit;
using static Misfits.Units.Tests.UnitGame;

namespace Misfits.Units.Tests;

/// <summary>What the AI writes about somebody by itself: their card, what their attack is called, how they speak as a thrall.</summary>
public sealed class WordsFromAiTests
{
    private static readonly Order Merc = AMerc with { AsksNothing = false }, Captive = ACaptive with { AsksNothing = false };
    private static readonly Order Orc = Merc with { Leans = [new PeopleLean(Surely, new("orc")), new GenderLean(Surely, Gender.Woman), new SkillLean(Surely, new("melee"), new(10))] };
    private static readonly Order Slav = Merc with { Leans = [new PeopleLean(Surely, new("northerner")), new SkillLean(Surely, new("cooking"), new(10))] };
    private static readonly Key<OwnText> Biography = new("biography"), Speech = new("speech"), Weapon = new("weapon");
    private static readonly Key<Moment> Greeting = new("skill/greeting"), ToWork = new("skill/put-to-work");
    private readonly TestGame _game = New();

    private Id<Unit> Make(Order order) => _game.Make(1, order)[0];

    [Fact]
    public void SomebodyNewIsWholeAlsoWhenNobodyAnswers()
    {
        Id<Unit>[] made = _game.Make(20, Merc);
        Unit[] before = [.. _game.All(made)];
        foreach (Request open in _game.Now.OpenRequests()) _game.Must(new DropRequest(open.Id));
        Assert.Equal(before, _game.All(made));
        Assert.All(made, unit => Assert.Equal((OwnWords.None, 0), (_game.Now.OwnWordsOf(unit), _game.Now.RequestsOf(new OneUnit(unit)).Count)));
    }

    [Fact]
    public void WhetherAnAiIsAskedMovesNobodysLuck()
    {
        TestGame silent = _game.Copy();
        foreach (Id<Unit> unit in _game.Make(10, Merc))
        {
            _game.Answer<CardDealt>(unit, new("background", _game.Asked<CardDealt>(unit)!.Backgrounds[^1].Name), new("biography", "Born in a cave."));
            _game.Answer<AttackWordsDealt>(unit, new("pick", "2"), new("attack", "Rank Breaker"));
        }
        silent.Make(10, Merc);
        Assert.Equal(silent.All(silent.Make(10, Merc)).Select(WhoTheyAre), _game.All(_game.Make(10, Merc)).Select(WhoTheyAre));

        static (FullName, Key<Look>, Key<Background>, Key<Archetype>, int) WhoTheyAre(Unit who) => (who.Name, who.Look, who.Background, who.FirstArchetype, who.Story);
    }

    [Fact]
    public void ItPicksOfWhatWasOfferedAndAnotherArchetypeBringsItsLook()
    {
        foreach (Id<Unit> unit in _game.Make(30, Slav))
        {
            CardDealt card = _game.Asked<CardDealt>(unit)!;
            Unit before = _game.Now.Unit(unit);
            Look was = _game.Now.Def(before.Look);
            Assert.Equal((before.Background, before.FirstArchetype), (card.Backgrounds[0], card.Archetypes[0]));
            Assert.Equal((3, 6), (card.Backgrounds.Count, card.Archetypes.Count));
            Assert.All(card.Archetypes, archetype => Assert.True(_game.Now.Def(archetype).Fits(before.People, before.Gender)));

            _game.Answer<CardDealt>(unit, new("background", card.Backgrounds[2].Name), new("archetypes", card.Archetypes[4].Name, card.Archetypes[1].Name), new("biography", "Born in a cave."), new("skill/greeting", "Hello."));
            Unit now = _game.Now.Unit(unit);
            Look look = _game.Now.Def(now.Look);
            Assert.Equal((card.Backgrounds[2], card.Archetypes[4]), (now.Background, now.FirstArchetype));
            Assert.Equal([card.Archetypes[4], card.Archetypes[1]], now.Archetypes);
            Assert.Equal((was.Group, was.Heritage, look.Body, look.Height), (look.Group, look.Heritage, now.Body, now.Height));
            Assert.Equal((before.Name, before.Attributes, before.MainSkill), (now.Name, now.Attributes, now.MainSkill));
            Assert.Equal(new WrittenText("Born in a cave.", Writer.Ai), _game.Now.OwnWordsOf(unit).Texts[Biography]);
            Assert.Equal(new WrittenLines(["Hello."], Writer.Ai), _game.Now.OwnWordsOf(unit).Lines[Greeting]);
        }
    }

    [Fact]
    public void ABadFieldKeepsWhatWasDealtAndTheRestIsTaken()
    {
        Id<Unit> unit = Make(Merc);
        Unit before = _game.Now.Unit(unit);
        _game.Answer<CardDealt>(unit, new("background", "astronaut"), new("biography", new string('x', 481)), new("speech", "Slowly."));
        Assert.Equal(before, _game.Now.Unit(unit));
        Assert.Equal([Speech], _game.Now.OwnWordsOf(unit).Texts.Keys);
    }

    [Fact]
    public void AFighterIsOnlyOfferedABackgroundThatGoesWithTheirStyle()
    {
        foreach (Id<Unit> unit in _game.Make(30, Orc))
            Assert.All(_game.Asked<CardDealt>(unit)!.Backgrounds.Skip(1), background =>
            {
                Key<Style> style = _game.Now.AttackOf(unit).Style!.Value;
                Seq<Key<Style>> taught = Attacks.Taught(_game.Now, new("melee"), new("orc"), background);
                Assert.True(taught.Count == 0 || taught.Contains(style));
            });
    }

    [Fact]
    public void ABackgroundThatWasAskedForStaysAndWithItTheLook()
    {
        Id<Unit> unit = Make(Merc with { Leans = [new BackgroundLean(Surely, new("sailor"))] });
        CardDealt card = _game.Asked<CardDealt>(unit)!;
        Assert.Empty(card.Backgrounds);
        Key<Look> look = _game.Now.Unit(unit).Look;
        _game.Answer<CardDealt>(unit, new Reply("archetypes", card.Archetypes[3].Name));
        Assert.Equal((look, card.Archetypes[3], new("sailor")), (_game.Now.Unit(unit).Look, _game.Now.Unit(unit).FirstArchetype, _game.Now.Unit(unit).Background));
    }

    [Fact]
    public void WhoeverIsMetIsAskedForNoMore()
    {
        Id<Unit> unit = Make(Merc);
        Id<Request> card = _game.Now.RequestOf<CardDealt>(new OneUnit(unit))!.Id;
        _game.Do(change => change.Join(unit, Standing.Merc, Arrival.Hired));
        Assert.Equal("asks/not-open", _game.Refused(new AnswerRequest(card, [new("biography", "Too late.")])));
        Assert.Empty(_game.Now.OpenRequests());
    }

    [Fact]
    public void ACaptiveSaysNothingYet()
    {
        CardDealt card = _game.Asked<CardDealt>(Make(Captive))!;
        Assert.Empty(card.Wanted.Lines);
        Assert.DoesNotContain(card.Wanted.Texts, text => text.Text == Speech);
        Assert.NotNull(card.Who.Disposition);
    }

    [Fact]
    public void OfSomebodyThePlayerHasSeenOnlyWordsAreAsked()
    {
        Id<Unit> unit = _game.Joined(Standing.Merc);
        _game.Must(new SetText(unit, Biography, "Mine."));
        _game.Do(change => change.AskWords(unit));
        CardDealt card = _game.Asked<CardDealt>(unit)!;
        Assert.Equal((0, 0, 1), (card.Backgrounds.Count, card.Archetypes.Count, _game.Asked<AttackWordsDealt>(unit)!.Offered.Count));
        Assert.DoesNotContain(card.Wanted.Texts, text => text.Text == Biography);
        Assert.Contains(new Written(Biography, "Mine."), card.Who.Words);
    }

    [Fact]
    public void WhatThePlayerWroteMeanwhileStays()
    {
        Id<Unit> unit = _game.Joined(Standing.Merc);
        _game.Do(change => change.AskWords(unit));
        _game.Must(new SetText(unit, Biography, "Mine."));
        _game.Must(new SetLines(unit, Greeting, ["My line."]));
        _game.Answer<CardDealt>(unit, new("biography", "Its."), new("skill/greeting", "Its line."), new("speech", "Loudly."));
        OwnWords own = _game.Now.OwnWordsOf(unit);
        Assert.Equal(("Mine.", "Loudly.", "My line."), (own.Texts[Biography].Says, own.Texts[Speech].Says, own.Lines[Greeting].Says[0]));
    }

    [Fact]
    public void TheAiPicksOneWholeAttackAndNamesIt()
    {
        Id<Unit> unit = Make(Orc);
        AttackWordsDealt dealt = _game.Asked<AttackWordsDealt>(unit)!;
        Assert.Equal((3, _game.Now.AttackOf(unit)), (dealt.Offered.Count, dealt.Offered[0]));
        Assert.All(dealt.Offered, attack => Assert.Equal((dealt.Offered[0].Class, dealt.Offered[0].Style, dealt.Offered[0].Star), (attack.Class, attack.Style, attack.Star)));
        _game.Answer<AttackWordsDealt>(unit, new("pick", "3"), new("weapon", "Old Faithful"), new("attack", "Rank Breaker"));
        Assert.Equal(dealt.Offered[2], _game.Now.AttackOf(unit));
        Assert.Equal(("Old Faithful", "Rank Breaker"), (_game.Now.OwnWordsOf(unit).Texts[Weapon].Says, _game.Now.OwnWordsOf(unit).Texts[OwnText.Attack].Says));
    }

    [Fact]
    public void NamesForAnUnknownAttackAreOfNoUse()
    {
        Id<Unit> unit = Make(Orc);
        Attack before = _game.Now.AttackOf(unit);
        _game.Answer<AttackWordsDealt>(unit, new("pick", "7"), new("attack", "Rank Breaker"));
        Assert.Equal((before, OwnWords.None), (_game.Now.AttackOf(unit), _game.Now.OwnWordsOf(unit)));
    }

    [Fact]
    public void AnotherAttackLosesTheNameTheAiGaveAndIsNamedAnew()
    {
        Id<Unit> unit = Make(Orc);
        _game.Answer<AttackWordsDealt>(unit, new("pick", "1"), new("weapon", "Old Faithful"), new("attack", "Rank Breaker"));
        _game.Do(change => change.DealAttack(change.Dice("test"), unit));
        Assert.Equal([Weapon], _game.Now.OwnWordsOf(unit).Texts.Keys);
        Assert.Equal([_game.Now.AttackOf(unit)], _game.Asked<AttackWordsDealt>(unit)!.Offered);

        _game.Do(change => change.Join(unit, Standing.Merc, Arrival.Hired));
        _game.Must(new SetText(unit, OwnText.Attack, "Mine"));
        _game.Must(new SetText(unit, Weapon, "Mine too"));
        _game.Do(change => change.DealAttack(change.Dice("test"), unit));
        Assert.Equal("Mine", _game.Now.OwnWordsOf(unit).Texts[OwnText.Attack].Says);
        Assert.Null(_game.Asked<AttackWordsDealt>(unit));
    }

    [Fact]
    public void AThrallSpeaksByHowTheyBearIt()
    {
        Id<Unit> unit = _game.Joined(Standing.Captive);
        _game.Do(change => change.AskThrallWords(unit));
        Assert.Equal(6, _game.Asked<ThrallWordsDealt>(unit)!.Wanted.Lines.Count);
        _game.Answer<ThrallWordsDealt>(unit, new("speech", "Meekly."), new("skill/put-to-work", "Yes.", "At once.", "One too many."));
        _game.Do(change => change.ChangeStanding(unit, Standing.Thrall));
        Assert.Equal(["Yes.", "At once."], _game.Now.OwnWordsOf(unit).Lines[ToWork].Says);

        _game.Must(new SetText(unit, Biography, "Mine."));
        _game.Must(new SetDisposition(unit, _game.Now.Defs<Disposition>().First(one => one.OnlyWhenPicked).Key));
        Assert.Equal((0, 1), (_game.Now.OwnWordsOf(unit).Lines.Count, _game.Now.OwnWordsOf(unit).Texts.Count));
        Assert.NotNull(_game.Asked<ThrallWordsDealt>(unit));
    }

    [Fact]
    public void AMercWithAnotherArchetypeLosesOnlyWhatTheAiLetThemSay()
    {
        Id<Unit> unit = _game.Joined(Standing.Merc);
        _game.Do(change => change.AskWords(unit));
        _game.Answer<CardDealt>(unit, new("speech", "Loudly."), new("biography", "A life."), new("skill/greeting", "Hello."), new("skill/put-to-work", "Fine."));
        _game.Must(new SetLines(unit, ToWork, ["Mine."]));
        Unit who = _game.Now.Unit(unit);
        _game.Must(new SetArchetypes(unit, [_game.Now.Defs<Archetype>().First(one => one.Fits(who.People, who.Gender) && one.Key != who.Archetypes[0]).Key]));
        Assert.Equal([Biography], _game.Now.OwnWordsOf(unit).Texts.Keys);
        Assert.Equal([ToWork], _game.Now.OwnWordsOf(unit).Lines.Keys);
    }

    [Fact]
    public void ASavedGameStillWaitsForItsAnswers()
    {
        Id<Unit> unit = Make(Orc);
        CardDealt before = _game.Asked<CardDealt>(unit)!;
        _game.SaveAndLoad();
        Assert.Equal(before, _game.Asked<CardDealt>(unit));
        _game.Answer<CardDealt>(unit, new Reply("about", "A quiet cook."));
        Assert.Equal("A quiet cook.", _game.Now.OwnWordsOf(unit).Texts[new("about")].Says);
    }
}
