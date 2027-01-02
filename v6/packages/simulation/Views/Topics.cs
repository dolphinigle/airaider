using Misfits.Core;
using Misfits.Epithets;
using Misfits.Factions;
using Misfits.Fight;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Needs;
using Misfits.Quests;
using Misfits.Relations;
using Misfits.Relics;
using Misfits.Stock;
using Misfits.Units;
using Misfits.Week;

namespace Misfits.Views;

/// <summary>Something that can be asked about wherever its name or sign stands (popups.md). What has a page or a popup made for it alone, as a good or a person, isn't here.</summary>
public abstract record Topic
{
    /// <summary>A trait, a background, a way to fight.</summary>
    /// <param name="Of">Whose it is: some have another name for a woman.</param>
    public sealed record OfMark(MarkKind Kind, string Key, Gender Of) : Topic;
    public sealed record OfPeople(Key<People> People) : Topic;
    public sealed record OfAttribute(Key<AttributeKind> Attribute) : Topic;
    public sealed record OfSkill(Key<Skill> Skill) : Topic;
    /// <param name="Name">Which of the names its kind has at this star.</param>
    public sealed record OfInjury(Key<InjuryKind> Kind, Star Star, int Name) : Topic;
    /// <param name="Who">Whom it weighs on. None: nobody in particular.</param>
    public sealed record OfMood(Key<MoodKind> Mood, Id<Unit>? Who) : Topic;
    public sealed record OfBuilding(Key<BuildingKind> Building) : Topic;
    public sealed record OfNeed(Key<Need> Need) : Topic;
    public sealed record OfUpgrade(Key<UpgradeKind> Upgrade) : Topic;
    public sealed record OfRelic(Id<Relic> Relic, Key<RelicThing> Thing) : Topic;
    public sealed record OfItem(Item Item) : Topic;
    public sealed record OfDamage(Key<DamageKind> Kind) : Topic;
    public sealed record OfEnemyType(Key<EnemyKind> Type) : Topic;
    /// <summary>What an attack does: "Cleave".</summary>
    public sealed record OfMove(Key<Move> Move) : Topic;
    /// <summary>A change of an attack: "Keen".</summary>
    public sealed record OfChange(Key<Mod> Mod) : Topic;
    public sealed record OfFoeMod(Key<FoeMod> Mod) : Topic;
    public sealed record OfBattleItem(Key<BattleItem> Item) : Topic;
    public sealed record OfFaction(Key<Faction> Faction) : Topic;
    /// <summary>What lies on the quests for some weeks: "Blood Moon".</summary>
    public sealed record OfCondition(Key<QuestCondition> Condition) : Topic;
    public sealed record OfEpithet(Key<Epithet> Epithet) : Topic;
    /// <summary>What makes each building that earns Prestige better, asked of one of them.</summary>
    public sealed record OfOwnBonus(Key<BuildingKind> Building) : Topic;
}

/// <summary>What a fact is about, where it isn't a thing of its own.</summary>
public enum FactSign { Work, Effectiveness, Tiles, Morale, Terror, Wage, Gold, Damage, Cooldown, Crit, Hp, Love, BreakUp, Child, Liked, Weeks, People, Prestige, Favour, Quest }

public enum Feel { Good, Bad, Plain }

/// <summary>One line of a popup: a picture, a name, a small word and a number.</summary>
/// <param name="Sign">None: the picture is that of <paramref name="Is"/> or <paramref name="Good"/>.</param>
/// <param name="Is">Pressed, it opens in its turn.</param>
/// <param name="Number">None: it says all it has to say by its name.</param>
/// <param name="IsLocked">Not built or not bought yet.</param>
public sealed record FactView(FactSign? Sign, Topic? Is, Key<Good>? Good, Line Name, Line? Small, FactNumber? Number, Feel Feel, bool IsLocked = false)
{
    /// <summary>It is the one that was asked from.</summary>
    public bool IsPicked { get; init; }
    /// <summary>A number of its own that a relic changes, whose sign stands there.</summary>
    public NumberView? Changes { get; init; }
}

/// <summary>A number as it is written.</summary>
public abstract record FactNumber
{
    public sealed record Change(Amount By) : FactNumber;
    public sealed record ByShare(Share By) : FactNumber;
    /// <summary>A change so small that its tenths count.</summary>
    public sealed record Fine(Amount By) : FactNumber;
    public sealed record Much(Amount HowMuch) : FactNumber;
    public sealed record Part(Share Of) : FactNumber;
    public sealed record OutOf(int HowMany, int Of) : FactNumber;
    /// <summary>×2, ×0.5.</summary>
    public sealed record Times(Share Of) : FactNumber;
}

/// <param name="Number">What they have of it. None: their level says enough.</param>
public sealed record HolderView(PersonView Who, FactNumber? Number)
{
    /// <summary>The skill they fight with. None: it isn\'t about fighting.</summary>
    public Key<Skill>? FightsWith { get; init; }
    /// <summary>They have no skill for fighting, and make do.</summary>
    public bool MakesDo { get; init; }
}

/// <summary>A popup of a thing.</summary>
/// <param name="Kind">What kind of thing it is.</param>
/// <param name="Flavor">None: its facts say it.</param>
/// <param name="Tier">Only of a building that stands.</param>
/// <param name="Facts">The left column.</param>
/// <param name="More">The right column. Empty: the people stand there alone.</param>
/// <param name="Who">Who has it, the best first.</param>
public sealed record TopicView(Topic Topic, Line Name, Line Kind, Line? Flavor, int? Tier, Seq<FactView> Facts, Seq<FactView> More, Seq<HolderView> Who)
{
    /// <summary>How many of it there are. None: those who have it are counted.</summary>
    public int? Have { get; init; }
    /// <summary>Only of a relic.</summary>
    public Star? Star { get; init; }
}

public static class TopicsShown
{
    private static readonly Key<BuildingKind> Infirmary = new("infirmary");

    /// <param name="page">The fort with its jobs and toggles as it stands now.</param>
    public static TopicView TopicView(this Reading reading, Topic thing, FortPageView page, Forecast? coming) => thing switch
    {
        Topic.OfMark mark => OfMark(reading, mark),
        Topic.OfPeople people => new(people, reading.NameOf(people.People), Line.Of("things/people"), reading.WordOf(people.People, "flavor"), null,
            reading.Def(people.People).Bonuses.Select(row => Bonus(reading, row, null)).ToSeq(), [], Having(reading, who => who.People == people.People)),
        Topic.OfAttribute attribute => OfAttribute(reading, attribute),
        Topic.OfSkill skill => OfSkill(reading, skill),
        Topic.OfInjury injury => OfInjury(reading, injury),
        Topic.OfMood mood => OfMood(reading, mood),
        Topic.OfBuilding building => OfBuilding(reading, building, page, coming),
        Topic.OfNeed need => OfNeed(reading, need),
        Topic.OfUpgrade upgrade => OfUpgrade(reading, upgrade),
        Topic.OfRelic relic => OfRelic(reading, relic),
        Topic.OfItem item => new(item, reading.NameOf(item.Item), Line.Of("things/item"), reading.WhatItDoes(item.Item), null,
            [new(FactSign.Gold, null, null, Line.Of("things/sells-for"), null, new FactNumber.Much(reading.SellPrice(item.Item)), Feel.Plain)], [], [])
        {
            Have = reading.Inventoried().Where(pile => pile.Item == item.Item).Sum(pile => pile.HowMany),
        },
        Topic.OfDamage damage => FightTopics.OfDamage(reading, damage),
        Topic.OfEnemyType type => FightTopics.OfEnemyType(reading, type),
        Topic.OfMove move => FightTopics.OfMove(reading, move),
        Topic.OfChange change => FightTopics.OfChange(reading, change),
        Topic.OfFoeMod mod => FightTopics.OfFoeMod(reading, mod),
        Topic.OfBattleItem item => FightTopics.OfItem(reading, item),
        Topic.OfFaction faction => WorldTopics.OfFaction(reading, faction),
        Topic.OfCondition condition => WorldTopics.OfCondition(reading, condition),
        Topic.OfEpithet epithet => WorldTopics.OfEpithet(reading, epithet),
        Topic.OfOwnBonus own => WorldTopics.OfOwnBonus(reading, own),
        _ => throw new ArgumentOutOfRangeException(nameof(thing), thing, "It has no popup."),
    };

    private static TopicView OfMark(Reading reading, Topic.OfMark mark)
    {
        Seq<HolderView> who = Having(reading, one => one.Marks.Any(own => own.Kind == mark.Kind && own.Key == mark.Key));
        switch (mark.Kind)
        {
            case MarkKind.Background:
                Background was = reading.Def(new Key<Background>(mark.Key));
                return new(mark, reading.NameFor(was.Key, mark.Of), Line.Of("things/background"), reading.WordOf(was.Key, "about"), null,
                    [.. was.Bonuses.Select(row => Bonus(reading, row, null)), .. was.Suits.Select(skill => Skill(reading, skill, Line.Of("things/suits")))], [], who);
            case MarkKind.Style:
                Style style = reading.Def(new Key<Style>(mark.Key));
                return new(mark, reading.NameOf(style.Key), Line.Of("things/style"), reading.WordOf(style.Key, "flavor"), null, [Skill(reading, style.Class, null)], [], who);
            default:
                Trait trait = reading.Def(new Key<Trait>(mark.Key));
                List<FactView> facts = [.. trait.Bonuses.Select(row => Bonus(reading, row, row.Stat == "UnitWork" && row.Of is not null ? reading.WordOf(trait.Key, "at-work") : null))];
                facts.AddRange(BesidesBonuses(reading, trait, mark.Of));
                return new(mark, reading.NameFor(trait.Key, mark.Of), GroupOf(trait.Group), reading.WordOf(trait.Key, "flavor"), null, facts.ToSeq(), [], who);
        }
    }

    /// <summary>What a trait does besides changing numbers of theirs: how others take to them, and what it can't be had with.</summary>
    internal static IEnumerable<FactView> BesidesBonuses(Reading reading, Trait trait, Gender of)
    {
        if (reading.Find(new Key<TraitInLove>(trait.Key.Name)) is { } inLove) foreach (FactView fact in WithOthers(inLove)) yield return fact;
        if (trait.Opposite is { } other) yield return new(null, new Topic.OfMark(reading.TraitMark(other).Kind, other.Name, of), null, reading.NameFor(other, of), Line.Of("things/clashes"), null, Feel.Plain);
    }

    private static Line GroupOf(TraitGroup group) => group switch
    {
        TraitGroup.Body => Line.Of("things/trait/body"),
        TraitGroup.Looks => Line.Of("things/trait/looks"),
        TraitGroup.Height => Line.Of("things/trait/height"),
        TraitGroup.Mark => Line.Of("things/trait/mark"),
        TraitGroup.Personality => Line.Of("things/trait/personality"),
        TraitGroup.Mood => Line.Of("things/trait/mood"),
        TraitGroup.Orientation => Line.Of("things/trait/orientation"),
        _ => throw new ArgumentOutOfRangeException(nameof(group)),
    };

    private static IEnumerable<FactView> WithOthers(TraitInLove of)
    {
        if (of.Manner != 0) yield return Own(FactSign.Liked, "things/liked-by-all", new FactNumber.Change(Amount.Of(of.Manner)), of.Manner > 0);
        if (of.Looks != 0) yield return Own(FactSign.Liked, "things/liked-by-lovers", new FactNumber.Change(Amount.Of(of.Looks)), of.Looks > 0);
        // Who looks at neither simply falls in love more rarely.
        bool rarely = of.SameGender < Share.All && of.OtherGender < Share.All;
        Share falls = rarely ? of.SameGender : of.FallsInLove;
        if (falls != Share.All) yield return Own(FactSign.Love, "things/falls-in-love", new FactNumber.ByShare(falls - Share.All), null);
        else if (of.SameGender < Share.All) yield return Own(FactSign.Love, "things/loves-others", null, null);
        else if (of.OtherGender < Share.All) yield return Own(FactSign.Love, "things/loves-same", null, null);
        if (of.BreaksUp != Share.All) yield return Own(FactSign.BreakUp, "things/breaks-up", new FactNumber.ByShare(of.BreaksUp - Share.All), of.BreaksUp < Share.All);
        if (of.HasChildren != Share.All) yield return Own(FactSign.Child, "things/has-children", new FactNumber.ByShare(of.HasChildren - Share.All), null);
    }

    private static TopicView OfAttribute(Reading reading, Topic.OfAttribute of)
    {
        AttributeKind attribute = reading.Def(of.Attribute);
        Line eachPoint = Line.Of("things/each-point");
        List<FactView> facts = [.. attribute.Each.Select(row => Bonus(reading, row, eachPoint))];
        if (attribute.OtherSkillsEach != Share.None) facts.Add(new(FactSign.Work, null, null, Line.Of("things/other-skills"), eachPoint, new FactNumber.ByShare(attribute.OtherSkillsEach), Feel.Good));
        facts.AddRange(reading.Defs<Skill>().Where(skill => skill.Attribute == of.Attribute).OrderBy(skill => skill.Group).ThenBy(skill => skill.Key).Select(skill => Skill(reading, skill.Key, null)));
        return new(of, reading.NameOf(of.Attribute), Line.Of("things/attribute"), reading.WordOf(of.Attribute, "flavor"), null, facts.ToSeq(), [],
            reading.Roster().Select(who => new HolderView(who, new FactNumber.Much(who.Attributes.First(own => own.Attribute == of.Attribute).Now))).OrderByDescending(Size).ToSeq());
    }

    private static TopicView OfSkill(Reading reading, Topic.OfSkill of)
    {
        Skill skill = reading.Def(of.Skill);
        FactView attribute = new(null, new Topic.OfAttribute(skill.Attribute), null, reading.NameOf(skill.Attribute), Line.Of("things/its-attribute"), null, Feel.Plain);
        return new(of, reading.NameOf(of.Skill), Line.Of("things/skill"), reading.WordOf(of.Skill, "flavor"), null,
            [
                attribute,
                .. reading.Defs<BuildingKind>().Where(kind => kind.Jobs.Any(job => job.Skill == of.Skill)).OrderBy(kind => kind.Order)
                    .Select(kind => Building(reading, kind.Key, kind.Jobs.First(job => job.Skill == of.Skill).OnlyMercs ? Line.Of("things/only-mercs") : null, null)),
            ], [],
            reading.Roster().Select(who => (who, Own: who.Skills.FirstOrDefault(own => own.Skill == of.Skill))).Where(one => one.Own is not null)
                .Select(one => new HolderView(one.who, new FactNumber.Much(one.Own!.Now))).OrderByDescending(Size).ToSeq());
    }

    private static TopicView OfInjury(Reading reading, Topic.OfInjury of)
    {
        WoundNumbers numbers = reading.The<WoundNumbers>();
        Key<AttributeKind> hurt = reading.Def(of.Kind).Attribute;
        return new(of, Line.Of($"units/injuries/{of.Kind}/{InjuryKind.NameOf(of.Star, of.Name)}"), Line.Of("things/injury"), reading.WordOf(of.Kind, "flavor"), null,
            [
                new(null, new Topic.OfAttribute(hurt), null, reading.NameOf(hurt), null, new FactNumber.Change(-(numbers.EachHalfStar * of.Star.Halves)), Feel.Bad),
                new(FactSign.Gold, null, null, Line.Of("things/fee"), null, new FactNumber.Much(reading.FeeOf(of.Star)), Feel.Plain),
                Building(reading, Infirmary, Line.Of("things/heals-it"), null),
            ], [],
            Having(reading, who => reading.WoundsOf(who.Unit).Any(wound => wound.Kind == of.Kind)));
    }

    private static TopicView OfMood(Reading reading, Topic.OfMood of)
    {
        MoodKind mood = reading.Def(of.Mood);
        MoodNow? now = of.Who is { } who ? Now(who) : null;
        List<FactView> facts = [];
        if (now is not null)
        {
            bool isTerror = reading.Unit(of.Who!.Value).Standing == Standing.Thrall;
            facts.Add(new(isTerror ? FactSign.Terror : FactSign.Morale, null, null, isTerror ? Line.Of("people/terror") : Line.Of("people/morale"), now.WeeksLeft is null ? null : Line.Of("things/fades"), new FactNumber.Change(now.Points), FeelOf(now.Points > Amount.Zero)));
        }
        else
        {
            // Nobody in particular has it: then a part of what their level needs, or what it is for everybody.
            bool lifts = (mood.Always?.Hundredths ?? mood.Points) > 0;
            FactNumber number = mood.Always is { } always ? new FactNumber.Change(always) : new FactNumber.ByShare(reading.The<NeedNumbers>().MoodShare * mood.Points);
            if (mood.Always is not null || mood.Points != 0) facts.Add(new(FactSign.Morale, null, null, Line.Of("people/morale"), mood.Weeks > 0 ? Line.Of("things/fades") : null, number, FeelOf(lifts)));
        }
        if ((now?.WeeksLeft ?? (mood.Weeks > 0 ? mood.Weeks : null)) is { } weeks) facts.Add(new(FactSign.Weeks, null, null, now is null ? Line.Of("things/lasts") : Line.Of("things/weeks-left"), null, new FactNumber.Much(Amount.Of(weeks)), Feel.Plain));
        else facts.Add(new(FactSign.Weeks, null, null, Line.Of("things/stays"), null, null, Feel.Plain));
        return new(of, reading.NameOf(of.Mood), Line.Of("things/mood"), reading.WordOf(of.Mood, "flavor"), null, facts.ToSeq(), [],
            reading.Roster().Select(one => (one, Mood: Now(one.Unit))).Where(one => one.Mood is not null).Select(one => new HolderView(one.one, new FactNumber.Change(one.Mood!.Points))).OrderByDescending(Size).ToSeq());

        MoodNow? Now(Id<Unit> unit) => reading.MoodsNow(unit).FirstOrDefault(one => one.Kind == of.Mood);
    }

    private static TopicView OfNeed(Reading reading, Topic.OfNeed of)
    {
        Standing whose = reading.Def(of.Need).Whose;
        Key<BuildingKind> building = reading.BuildingFor(of.Need);
        NeedPageView? page = reading.Standing(building) is null ? null : reading.NeedPage(building, reading.UpgradesView(building));
        return new(of, reading.NameOf(of.Need), whose == Standing.Merc ? Line.Of("things/need-of-mercs") : Line.Of("things/need-of-thralls"), reading.WordOf(of.Need, "flavor"), null,
            [
                Building(reading, building, null, null),
                .. (page?.Plates ?? []).Where(plate => plate.State is PlateState.On or PlateState.Off or PlateState.Out).Select(plate => new FactView(plate.IsOwn ? FactSign.People : null, null, plate.Good?.Key, plate.Name,
                    plate.State == PlateState.On ? Line.Of("things/get-it", ("many", Amount.Of(plate.Getting)), ("all", Amount.Of(page!.People))) : Line.Of(plate.State == PlateState.Off ? "spirits/off" : "things/none-left"),
                    new FactNumber.Change(plate.Gives), plate.State == PlateState.On ? Feel.Good : Feel.Plain)),
            ], [], []);
    }

    private static TopicView OfBuilding(Reading reading, Topic.OfBuilding of, FortPageView page, Forecast? coming)
    {
        BuildingKind kind = reading.Def(of.Building);
        Seq<FactView> skills = kind.Jobs.Select(job => job.Skill).OfType<Key<Skill>>().Distinct().Select(skill => Skill(reading, skill, Line.Of("things/used-here"))).ToSeq();
        if (reading.Standing(of.Building) is not { } stands)
            return NotBuilt(reading, of, skills);
        InsideView inside = reading.InsideView(of.Building, page, coming);
        List<FactView> makes = [], more = [.. skills];
        foreach (BrushView brush in inside.Tiles?.Brushes ?? [])
        {
            TileView[] on = [.. inside.Tiles!.Tiles.Where(tile => tile.Brush is { } at && inside.Tiles.Brushes[at] == brush)];
            if (on.Length == 0) continue;
            makes.Add(new(null, null, brush.Good.Good, brush.Good.Name, Line.Of("things/tiles", ("many", Amount.Of(on.Length))), new FactNumber.Change(on.Aggregate(Amount.Zero, (sum, tile) => sum + tile.Makes)), Feel.Good));
        }
        foreach (GoodView good in (inside.Tiles?.Uses ?? []).Concat(inside.ToggleGoods).DistinctBy(good => good.Good).Where(good => good.Needed > Amount.Zero))
            makes.Add(new(null, null, good.Good, good.Name, good.Weeks is { } weeks ? Line.Of("things/stock-for", ("stock", good.Stock), ("weeks", Amount.Of(weeks))) : Line.Of("things/stock", ("stock", good.Stock)), new FactNumber.Change(-good.Needed), good.IsOut ? Feel.Bad : Feel.Plain));
        if (inside.Sum is { } sum)
        {
            more.Add(new(FactSign.Work, null, null, Line.Of("things/work"), Line.Of("things/of-all"), new FactNumber.Much(sum.Work), Feel.Plain));
            more.Add(new(FactSign.Effectiveness, null, null, Line.Of("things/effectiveness"), null, new FactNumber.Part(sum.Effectiveness), FeelOf(sum.Effectiveness >= Share.All)));
        }
        if (inside.WarRoom is { } room) more.Add(new(FactSign.Effectiveness, null, null, Line.Of("things/effectiveness"), Line.Of("things/of-quests"), new FactNumber.Part(Share.All + room.Effectiveness), FeelOf(room.Effectiveness >= Share.None)));
        if (inside.Beds is { } beds) more.Add(new(FactSign.People, null, null, beds.Whose == Standing.Merc ? Line.Of("things/rooms-taken") : Line.Of("things/cells-taken"), null, new FactNumber.OutOf(beds.Who.Count, beds.Beds), Feel.Plain));
        if (inside.Tiles is { } tiles) more.Add(new(FactSign.Tiles, null, null, Line.Of("things/tiles-at-work"), null, new FactNumber.OutOf(tiles.Tiles.Count(tile => tile.State is TileState.Worked or TileState.Comes), tiles.Tiles.Count), Feel.Plain));
        foreach (Need need in reading.Defs<Need>().Where(need => reading.BuildingFor(need.Key) == of.Building)) more.Add(new(null, new Topic.OfNeed(need.Key), null, reading.NameOf(need.Key), Line.Of("things/its-need"), null, Feel.Plain));
        return new(of, inside.Name, Line.Of("things/building"), inside.About, stands.Tier, makes.ToSeq(), more.ToSeq(), inside.Seats.Select(seat => seat.Who).OfType<PersonView>().Select(who => new HolderView(who, null)).ToSeq());
    }

    private static TopicView OfUpgrade(Reading reading, Topic.OfUpgrade of)
    {
        UpgradeKind kind = reading.Def(of.Upgrade);
        bool isBought = reading.HasUpgrade(of.Upgrade);
        List<FactView> facts = [];
        if (kind.Good is { } good)
            facts.Add(new(null, null, good, reading.NameOf(good), kind.IsToggle ? Line.Of("things/uses-it") : Line.Of("things/lets-make"), null, Feel.Plain));
        // How much it gives is chosen where toggles are used, and stands there (point 4401).
        if (kind.Group == UpgradeGroup.WorkToggle) facts.Add(new(FactSign.Effectiveness, null, null, Line.Of("fort-page/upgrade/works-better"), null, null, Feel.Good));
        foreach (NeedItem item in reading.Defs<NeedItem>().Where(item => item.Upgrade == of.Upgrade))
            facts.Add(new(null, new Topic.OfNeed(item.Need), null, reading.NameOf(item.Need), Line.Of("things/improves-it"), null, Feel.Plain));
        facts.Add(Building(reading, kind.Building, null, null));
        UpgradeView? forSale = isBought || reading.Standing(kind.Building) is null ? null
            : reading.UpgradesView(kind.Building).Tiers.SelectMany(tier => tier.Upgrades).FirstOrDefault(one => one.Kind == of.Upgrade && one.State != UpgradeState.Bought);
        Line its = isBought ? Line.Of(reading.Upgrade(of.Upgrade)?.Toggle is { IsOn: false } ? "things/upgrade-off" : "things/upgrade") : Line.Of("things/not-bought", ("tier", Amount.Of(kind.Tier)));
        return new(of, reading.UpgradeName(of.Upgrade), its, null, null, facts.ToSeq(), (forSale?.Price ?? []).Select(price => Price(reading, price)).ToSeq(), []);
    }

    private static FactView Price(Reading reading, PriceView price)
    {
        Key<Good>? good = reading.GoodOf(price.What)?.Key;
        FactSign? sign = good is not null ? null : price.What == Holdings.Prestige ? FactSign.Prestige : FactSign.Gold;
        return new(sign, null, good, price.Name, Line.Of("things/its-price", ("have", price.Has)), new FactNumber.Much(price.HowMuch), price.IsShort ? Feel.Bad : Feel.Plain);
    }

    private static TopicView OfRelic(Reading reading, Topic.OfRelic of)
    {
        RelicCardView card = reading.RelicCard(reading.Relic(of.Relic), null);
        return new(of, card.Name, Line.Of($"relics/relics/{card.Thing}/kind"), Line.Of($"relics/relics/{card.Thing}/story"), null, card.Effects.Select(Effect).ToSeq(), [], card.Holder is { } holder ? [new(holder, null)] : [])
        {
            Star = card.Star,
        };

        FactView Effect(EffectView effect)
        {
            FactNumber number = effect.Plus == Amount.Zero ? new FactNumber.ByShare(effect.Share) : new FactNumber.Fine(effect.Plus);
            Topic? opens = effect.What.Of switch
            {
                NumberOf.Skill => new Topic.OfSkill(new(effect.What.Key)),
                NumberOf.Attribute => new Topic.OfAttribute(new(effect.What.Key)),
                NumberOf.Building => new Topic.OfBuilding(new(effect.What.Key)),
                _ => null,
            };
            return new(null, opens, null, effect.Name, null, number, Feel.Good) { Changes = opens is null ? effect.What : null };
        }
    }

    /// <summary>What it would bring, and what it waits for: Prestige, or what has to stand before it, and its price.</summary>
    private static TopicView NotBuilt(Reading reading, Topic.OfBuilding of, Seq<FactView> skills)
    {
        BuildingToBuildView build = reading.ToBuild(of.Building);
        return new(of, reading.BuildingName(of.Building), Line.Of("things/not-built"), build.About, null,
            [
                .. skills,
                .. reading.Defs<Need>().Where(need => reading.BuildingFor(need.Key) == of.Building).Select(need => new FactView(null, new Topic.OfNeed(need.Key), null, reading.NameOf(need.Key), Line.Of("things/its-need"), null, Feel.Plain)),
                .. build.Goods.SelectMany(tier => tier.Goods.Select(good => new FactView(null, null, good.Key, good.Name, Line.Of("things/from-tier", ("tier", Amount.Of(tier.Tier))), null, Feel.Plain))),
            ],
            [
                .. (build.Sign.Opens is { } opens ? new[] { new FactView(FactSign.Prestige, null, null, opens, null, null, Feel.Plain) } : []),
                .. build.Sign.First.Select(first => Building(reading, first, Line.Of("things/first"), null)),
                .. build.Sign.Price.Select(price => Price(reading, price)),
                .. (build.Sign is { State: SignState.CanBuild, Price.Count: 0 } ? new[] { new FactView(FactSign.Gold, null, null, Line.Of("things/costs-nothing"), null, null, Feel.Good) } : []),
            ], []);
    }

    // ---- one line each

    internal static FactView Bonus(Reading reading, BonusRow row, Line? small)
    {
        bool isMore = row.Plus > 0 || row.Share > Share.None;
        FactNumber number = row.Share != Share.None ? new FactNumber.ByShare(row.Share) : new FactNumber.Change(new(row.Plus));
        return row.Stat switch
        {
            "BornAttribute" => new(null, new Topic.OfAttribute(new(row.Of!)), null, reading.NameOf(new Key<AttributeKind>(row.Of!)), small, number, FeelOf(isMore)),
            "UnitWork" when row.Of is { } where => Building(reading, new(where), small, number),
            "UnitWork" => new(FactSign.Work, null, null, Line.Of("things/every-job"), small, number, FeelOf(isMore)),
            // Each of its points is a part of what the next level needs.
            "TraitMood" => new(FactSign.Morale, null, null, Line.Of("people/morale"), small, new FactNumber.ByShare(new Amount(row.Plus).AsShare() * reading.The<NeedNumbers>().TraitShare), FeelOf(isMore)),
            "GoodsMade" when row.Whom is InBuilding at => Building(reading, at.Building, Line.Of("things/makes"), number) with { Feel = FeelOf(isMore), IsLocked = false },
            "Wage" => new(FactSign.Wage, null, null, Line.Of("things/wage"), small, number, FeelOf(!isMore)),
            "QuestGold" => new(FactSign.Gold, null, null, Line.Of("things/quest-gold"), small ?? Line.Of("things/whole-squad"), number, FeelOf(isMore)),
            "Damage" => new(FactSign.Damage, null, null, Line.Of("things/damage"), small, number, FeelOf(isMore)),
            "Cooldown" => new(FactSign.Cooldown, null, null, Line.Of("things/cooldown"), small, number, FeelOf(!isMore)),
            "Crit" => new(FactSign.Crit, null, null, Line.Of("things/crit"), small, new FactNumber.ByShare(new(row.Plus)), FeelOf(isMore)),
            "Hp" => new(FactSign.Hp, null, null, Line.Of("things/hp"), small, number, FeelOf(isMore)),
            _ => throw new ArgumentOutOfRangeException(nameof(row), row.Stat, "No popup says what this does."),
        };
    }

    private static FactView Building(Reading reading, Key<BuildingKind> building, Line? small, FactNumber? number)
    {
        bool stands = reading.Standing(building) is not null;
        return new(null, new Topic.OfBuilding(building), null, reading.BuildingName(building), small ?? (stands ? null : Line.Of("things/not-built")), number, number is null ? Feel.Plain : Feel.Good, !stands);
    }

    private static FactView Skill(Reading reading, Key<Skill> skill, Line? small) => new(null, new Topic.OfSkill(skill), null, reading.NameOf(skill), small, null, Feel.Plain);

    private static FactView Own(FactSign sign, string says, FactNumber? number, bool? isGood) => new(sign, null, null, Line.Of(says), null, number, isGood is { } good ? FeelOf(good) : Feel.Plain);

    private static Feel FeelOf(bool isGood) => isGood ? Feel.Good : Feel.Bad;

    private static Amount Size(HolderView of) => of.Number switch { FactNumber.Much much => much.HowMuch, FactNumber.Change change => change.By, _ => Amount.Of(of.Who.Level) };

    private static Seq<HolderView> Having(Reading reading, Func<PersonView, bool> has) => reading.Roster().Where(has).OrderByDescending(who => who.Level).Select(who => new HolderView(who, null)).ToSeq();
}
