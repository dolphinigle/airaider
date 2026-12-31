using Misfits.Core;
using Misfits.Testing;
using Xunit;
using static Misfits.Units.Tests.UnitGame;

namespace Misfits.Units.Tests;

/// <summary>What the player changes of somebody.</summary>
public sealed class DescribingTests
{
    private static readonly Key<OwnText> Biography = new("biography"), Title = new("title");
    private static readonly Key<Moment> Healed = new("week/healed");
    private readonly TestGame _game = New();
    private readonly Id<Unit> _merc, _thrall;

    public DescribingTests()
    {
        _merc = _game.Make(1, AMerc with { Leans = [new PeopleLean(Surely, new("orc")), new GenderLean(Surely, Gender.Man)] })[0];
        _thrall = _game.Joined(Standing.Captive);
        _game.Do(change =>
        {
            change.Join(_merc, Standing.Merc, Arrival.Hired);
            change.ChangeStanding(_thrall, Standing.Thrall);
        });
    }

    [Fact]
    public void ANameThePlayerGaveIsNobodyElses()
    {
        _game.Must(new Rename(_merc, new(" Gork ", "")));
        Assert.Equal(new FullName("Gork", ""), _game.Now.Unit(_merc).Name);
        Assert.Contains("Gork", _game.Now.Of(UnitState.Names.Part).Given);
        Assert.DoesNotContain("", _game.Now.Of(UnitState.Names.Part).Family);
        Assert.Equal("units/no-name", _game.Refused(new Rename(_merc, new(" ", "Vale"))));
        Assert.Equal("units/too-long", _game.Refused(new Rename(_merc, new("Bartholomew-Maximilian", "Ash"))));
    }

    [Fact]
    public void AnotherArchetypeBringsItsVoiceButNoOtherLookAndNoOtherStory()
    {
        Unit before = _game.Now.Unit(_merc);
        Archetype[] others = [.. _game.Now.Defs<Archetype>().Where(one => one.Fits(before.People, before.Gender) && one.Key != before.Archetypes[0] && _game.Now.Defs<Voice>().Any(voice => voice.Archetype == one.Key && voice.Gender == Gender.Man)).Take(2)];
        _game.Must(new SetArchetypes(_merc, [others[0].Key, others[1].Key]));
        Assert.Equal(before with { Archetypes = [others[0].Key, others[1].Key] }, _game.Now.Unit(_merc));
        Assert.Equal(others[0].Key, _game.Now.Def(_game.Now.VoiceOf(_merc)!.Value).Archetype);

        Key<Voice> picked = _game.Now.Defs<Voice>().First(voice => voice.Disposition is not null).Key;
        _game.Must(new SetVoice(_merc, picked));
        Assert.Equal(picked, _game.Now.VoiceOf(_merc));
        _game.Must(new SetVoice(_merc, null));
        Assert.NotEqual(picked, _game.Now.VoiceOf(_merc));

        Assert.Equal("units/one-or-two", _game.Refused(new SetArchetypes(_merc, [])));
        Assert.Equal("units/one-or-two", _game.Refused(new SetArchetypes(_merc, [others[0].Key, others[0].Key])));
        Key<Archetype> hers = _game.Now.Defs<Archetype>().First(one => !one.Genders.Contains(Gender.Man)).Key;
        Assert.Equal("units/not-for-them", _game.Refused(new SetArchetypes(_merc, [hers])));
    }

    [Fact]
    public void AThrallCanBearItOtherwise()
    {
        Key<Disposition> seasoned = _game.Now.Defs<Disposition>().First(one => one.OnlyWhenPicked).Key;
        _game.Must(new SetDisposition(_thrall, seasoned));
        Assert.Equal(seasoned, _game.Now.DispositionOf(_thrall));
        Assert.Equal("units/no-thrall", _game.Refused(new SetDisposition(_merc, seasoned)));
    }

    [Fact]
    public void HeightGivesAndTakesTallAndShort()
    {
        Heights orcs = _game.Now.HeightsOf(new("orc"), Gender.Man);
        _game.Must(new SetHeight(_merc, orcs.ShortUpTo + 1));
        Assert.DoesNotContain(_game.Now.Unit(_merc).Traits, trait => trait.Name is "tall" or "short");
        Assert.Equal([new TraitChanged(_merc, null, new("tall"))], _game.Must(new SetHeight(_merc, orcs.TallFrom)));
        Assert.Empty(_game.Must(new SetHeight(_merc, orcs.Highest)));
        Assert.Equal([new TraitChanged(_merc, new("tall"), new("short"))], _game.Must(new SetHeight(_merc, orcs.Lowest)));
        Assert.Equal((orcs.Lowest, 1), (_game.Now.Unit(_merc).Height, _game.Now.Unit(_merc).Traits.Count(trait => trait.Name is "tall" or "short")));
        Assert.Equal("units/no-such-height", _game.Refused(new SetHeight(_merc, orcs.Highest + 1)));
    }

    [Fact]
    public void ABodyMustBeOneTheyCanHave()
    {
        _game.Must(new SetBody(_merc, _game.Now.Defs<Body>().First(body => body.OfMan is not null).Key));
        Assert.Equal("units/not-for-them", _game.Refused(new SetBody(_merc, _game.Now.Defs<Body>().First(body => body.OfMan is null).Key)));
    }

    [Fact]
    public void WhatThePlayerWroteTheAiNeverWritesOver()
    {
        _game.Do(change => change.Write(_merc, Biography, "Born in a cave.", Writer.Ai));
        Assert.Equal(new WrittenText("Born in a cave.", Writer.Ai), _game.Now.OwnWordsOf(_merc).Texts[Biography]);
        _game.Must(new SetText(_merc, Biography, " Born in a tent. "));
        _game.Do(change => change.Write(_merc, Biography, "Born in a cave.", Writer.Ai));
        Assert.Equal(new WrittenText("Born in a tent.", Writer.Player), _game.Now.OwnWordsOf(_merc).Texts[Biography]);
        _game.Must(new SetText(_merc, Biography, ""));
        Assert.Null(_game.Now.Row(UnitState.Words.Table, _merc));
    }

    [Fact]
    public void TextsAndLinesHaveTheirLimits()
    {
        Assert.Equal("units/too-long", _game.Refused(new SetText(_merc, Biography, new('x', 1_201))));
        Assert.Null(_game.Refused(new SetText(_merc, Biography, new('x', 1_200))));
        Assert.Equal("units/only-you", _game.Refused(new SetText(_merc, Title, "Captain")));
        _game.Do(change => change.Put(UnitState.Units, _merc, change.Now.Unit(_merc) with { IsAvatar = true }));
        Assert.Null(_game.Refused(new SetText(_merc, Title, "Captain")));

        Assert.Equal("units/too-many-lines", _game.Refused(new SetLines(_merc, Healed, ["a", "b", "c", "d", "e"])));
        Assert.Equal("units/too-long", _game.Refused(new SetLines(_merc, Healed, [new('x', 201)])));
        Key<Moment> onlyMercs = _game.Now.Defs<Moment>().First(moment => !moment.Who.Contains(Standing.Thrall)).Key;
        Assert.Equal("units/never-said", _game.Refused(new SetLines(_thrall, onlyMercs, ["Hello."])));
        _game.Must(new SetLines(_merc, Healed, [" Better! ", " "]));
        Assert.Equal(new(["Better!"], Writer.Player), _game.Now.OwnWordsOf(_merc).Lines[Healed]);
    }

    [Fact]
    public void SoundsArePickedForEachFigureByItself()
    {
        LookSounds look = _game.Now.SoundsOf(_merc);
        Key<FigureSound> smash = new("blow/smash"), cut = new("blow/cut"), start = _game.Now.Defs<FigureSound>().First(sound => sound.Part == FigurePart.Start).Key,
            wood = new("touches/wood"), beside = _game.Now.Defs<FigureSound>().First(sound => sound.Part == FigurePart.Beside).Key;
        _game.Must(new SetAttackSounds(_merc, new(start, smash) { Touches = wood, Loud = Loudness.Loud }));
        Assert.Equal(look with { Attack = new(start, smash) { Touches = wood, Loud = Loudness.Loud, Along = look.Attack.Along } }, _game.Now.SoundsOf(_merc));
        _game.Must(new SetWorkSounds(_merc, new(null, Loudness.Soft, beside)));
        _game.Must(new SetLeisureSound(_merc, new(null)));
        Assert.Equal((null, Loudness.Soft, beside, null), (_game.Now.SoundsOf(_merc).Work, _game.Now.SoundsOf(_merc).WorkLoud, _game.Now.SoundsOf(_merc).WorkBeside, _game.Now.SoundsOf(_merc).Leisure));
        Assert.Equal("units/no-material-heard", _game.Refused(new SetAttackSounds(_merc, new(start, cut) { Touches = wood })));
        Assert.Equal("units/no-sound-for-this", _game.Refused(new SetLeisureSound(_merc, new(smash))));

        _game.Must(new SetAttackSounds(_merc, null));
        _game.Must(new SetWorkSounds(_merc, null));
        _game.Must(new SetLeisureSound(_merc, null));
        Assert.Equal(look, _game.Now.SoundsOf(_merc));
        Assert.Null(_game.Now.Row(UnitState.Sounds.Table, _merc));
    }

    [Fact]
    public void ACaptiveAndWhoeverIsGoneCannotBeChanged()
    {
        Id<Unit> captive = _game.Joined(Standing.Captive);
        Assert.Equal("units/still-captive", _game.Refused(new Rename(captive, new("Bob", ""))));
        _game.Must(new SetText(_merc, Biography, "Born in a tent."));
        _game.Must(new SetLeisureSound(_merc, new(null)));
        _game.Do(change => change.Leave(_merc, Departure.Sold));
        Assert.Equal("units/not-here", _game.Refused(new SetText(_merc, Biography, "")));
        // Their page still tells of them, but no figure of theirs moves.
        Assert.Equal((1, null), (_game.Now.OwnWordsOf(_merc).Texts.Count, _game.Now.Row(UnitState.Sounds.Table, _merc)));
    }

    [Fact]
    public void NothingOfItChangesWhatTheyCanDo()
    {
        Unit before = _game.Now.Unit(_merc);
        (Attack, Amount) can = (_game.Now.AttackOf(_merc), _game.Now.HpOf(_merc).Total);
        _game.Must(new Rename(_merc, new("Gork", "")));
        _game.Must(new SetBody(_merc, _game.Now.Defs<Body>().First(body => body.OfMan is not null).Key));
        _game.Must(new SetText(_merc, new("shown-as"), "city guard"));
        Assert.Equal((before.Attributes, before.Traits, before.Background, can), (_game.Now.Unit(_merc).Attributes, _game.Now.Unit(_merc).Traits, _game.Now.Unit(_merc).Background, (_game.Now.AttackOf(_merc), _game.Now.HpOf(_merc).Total)));
    }
}
