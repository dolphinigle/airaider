using Misfits.Core;

namespace Misfits.Units;

/// <summary>Who there is, what they are like and what they can do.</summary>
public sealed class UnitsModule : Module
{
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
        ContentRules.Add(to);
        LookRules.Add(to);
        VoiceRules.Add(to);
    }
}
