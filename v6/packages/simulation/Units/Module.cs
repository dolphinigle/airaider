using Misfits.Core;

namespace Misfits.Units;

/// <summary>Who there is, what they are like and what they can do.</summary>
public sealed class UnitsModule : Module
{
    /// <summary>The two people a condition can speak of. Where there is only one, it is A.</summary>
    public static readonly Role<Id<Unit>> A = new("A"), B = new("B");

    /// <summary>Raised by people and traits; wounds and relics count after it.</summary>
    public static readonly Stat<AttributeOf, Amount> BornAttribute = new("BornAttribute", (_, of) => [new OneUnit(of.Unit)]) { Of = Aspect<AttributeOf>.By(of => of.Attribute) };

    /// <summary>As born, less what wounds take.</summary>
    public static readonly Stat<AttributeOf, Amount> Attribute = new("Attribute", (_, of) => [new OneUnit(of.Unit)]) { Of = Aspect<AttributeOf>.By(of => of.Attribute) };

    /// <summary>Their own, as far as Morale or Terror carries it. Plusses come first, then the shares of attributes.</summary>
    public static readonly Stat<SkillOf, Amount> SkillLevel = new("SkillLevel", (_, of) => [new OneUnit(of.Unit)]) { Of = Aspect<SkillOf>.By(of => of.Skill) };

    public static readonly Stat<Id<Unit>, Amount> Hp = new("Hp", (_, unit) => [new OneUnit(unit)]);

    /// <summary>Whether they learn at all: all of it, or nothing.</summary>
    public static readonly Stat<Id<Unit>, Share> Growth = new("Growth", (_, unit) => [new OneUnit(unit)]);

    /// <summary>Until then they work, eat and are paid like everybody.</summary>
    public static readonly Step LeaversGo = new("leavers go", ComingAndGoing.AllLeave);

    public override void Add(Registry to)
    {
        AddContent(to);
        AddState(to);
        AddWords(to);
        AddFacts(to);
        Asking.Add(to);
        Orders.Add(to);
        Describing.Add(to);
        Drawing.Add(to);
        FromAi.Add(to);
        ContentRules.Add(to);
        LookRules.Add(to);
        VoiceRules.Add(to);
    }

    private static void AddContent(Registry to)
    {
        to.Content<AttributeKind>("units/attributes");
        to.Content<Skill>("units/skills");
        to.Content<InjuryKind>("units/injuries");
        to.Content<People>("units/peoples");
        to.Content<Trait>("units/traits");
        to.Content<Background>("units/backgrounds");
        to.Content<Body>("units/bodies");
        to.Content<Archetype>("units/archetypes");
        to.Content<Disposition>("units/dispositions");
        to.Language<MovePart>();
        to.Content<Move>("units/attack/moves");
        to.Content<Mod>("units/attack/mods");
        to.Content<Passive>("units/attack/passives");
        to.Content<DamageKind>("units/attack/damage-kinds");
        to.Content<Style>("units/attack/styles");
        to.Content<Heritage>("units/heritages");
        to.Content<NameList>("units/names");
        to.Content<Look>("units/looks");
        to.Content<LookGrades>("units/look-grades");
        to.Content<Heights>("units/heights");
        to.Content<FigureSound>("units/figure-sounds");
        to.Content<FigureSoundGroup>("units/figure-sound-groups");
        to.Content<StandInSounds>("units/stand-in-sounds");
        to.Content<Noise>("units/noises");
        to.Content<Voice>("units/voices");
        to.Content<Moment>("units/moments");
        to.Content<OwnText>("units/own-texts");
        to.Numbers<UnitNumbers>("units/numbers");
        to.Numbers<AttackSeenWords>("units/attack/seen");
        to.Numbers<GrowthNumbers>("units/growth");
        to.Numbers<WoundNumbers>("units/wounds");
        to.Content<Strength>("units/strengths");
        to.Content<Commonness>("units/commonness");
    }

    private static void AddState(Registry to)
    {
        to.Part(UnitState.Units.Table);
        to.Part(UnitState.Skills.Table);
        to.Part(UnitState.Attacks.Table);
        to.Part(UnitState.Words.Table);
        to.Part(UnitState.Sounds.Table);
        to.Part(UnitState.Seen.Table);
        to.Part(UnitState.Drawn.Table);
        to.Part(UnitState.Injuries.Table);
        to.Part(UnitState.Carried.Table);
        to.Part(UnitState.Leaving.Table);
        to.Part(UnitState.Residents.Part);
        to.Part(UnitState.Names.Part);
        to.Part(UnitState.Settings.Part);
    }

    private static void AddWords(Registry to)
    {
        to.Language<Lean>();
        to.Says<SkillLean>();
        to.Says<PeopleLean>();
        to.Says<GenderLean>();
        to.Says<TraitLean>();
        to.Says<BackgroundLean>();
        to.Whom<OneUnit>();
        to.Whom<AllOf>();
        to.Stat(BornAttribute);
        to.Stat(Attribute);
        to.Stat(SkillLevel);
        to.Stat(Hp);
        to.Stat(Growth);
        to.GivesTo<OneUnit>(Nature.Brings);
        to.GivesTo<OneUnit>(Abilities.FromAttributes);
        to.Called<Unit>(reading => reading.Here(), (_, unit) => new Somebody(unit));
        to.Said<Somebody>((reading, somebody) => reading.Unit(somebody.Unit).Name.Given);
    }

    private static void AddFacts(Registry to)
    {
        to.Fact<UnitJoined>();
        to.Fact<UnitLeft>();
        to.Fact<StandingChanged>();
        to.Fact<LeavingSet>();
        to.Fact<LeavingTakenBack>();
        to.Fact<UnitForgotten>();
        to.Fact<XpGained>();
        to.Fact<SkillLevelRose>();
        to.Fact<LevelRose>();
        to.Fact<StarChanged>();
        to.Fact<SkillAdded>();
        to.Fact<SkillForgotten>();
        to.Fact<AttributeMoved>();
        to.Fact<TraitChanged>();
        to.Fact<AttackDealt>();
        to.Fact<Wounded>();
        to.Fact<LaidUp>();
        to.Fact<Healed>();
    }
}
