using Misfits.Core;

namespace Misfits.Units;

/// <summary>Who there is, what they are like and what they can do.</summary>
public sealed class UnitsModule : Module
{
    /// <summary>Raised by people and traits; wounds and relics count after it.</summary>
    public static readonly Stat<AttributeOf, Amount> BornAttribute = new("BornAttribute", (_, of) => [new OneUnit(of.Unit)]) { Of = Aspect<AttributeOf>.By(of => of.Attribute) };

    /// <summary>Until then they work, eat and are paid like everybody.</summary>
    public static readonly Step LeaversGo = new("leavers go", ComingAndGoing.AllLeave);

    public override void Add(Registry to)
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
        to.Numbers<UnitNumbers>("units/numbers");
        to.Content<Strength>("units/strengths");
        to.Content<Commonness>("units/commonness");
        to.Part(UnitState.Units.Table);
        to.Part(UnitState.Skills.Table);
        to.Part(UnitState.Attacks.Table);
        to.Part(UnitState.Leaving.Table);
        to.Part(UnitState.Residents.Part);
        to.Part(UnitState.Names.Part);
        to.Part(UnitState.Settings.Part);
        to.Language<Lean>();
        to.Says<SkillLean>();
        to.Says<PeopleLean>();
        to.Says<GenderLean>();
        to.Says<TraitLean>();
        to.Says<BackgroundLean>();
        to.Whom<OneUnit>();
        to.Stat(BornAttribute);
        to.GivesTo<OneUnit>(Nature.Brings);
        to.Called<Unit>(reading => reading.Here(), (_, unit) => new Somebody(unit));
        to.Said<Somebody>((reading, somebody) => reading.Unit(somebody.Unit).Name.Given);
        to.Fact<UnitJoined>();
        to.Fact<UnitLeft>();
        to.Fact<StandingChanged>();
        to.Fact<LeavingSet>();
        to.Fact<LeavingTakenBack>();
        to.Fact<UnitForgotten>();
        Orders.Add(to);
        ContentRules.Add(to);
        LookRules.Add(to);
        VoiceRules.Add(to);
    }
}
