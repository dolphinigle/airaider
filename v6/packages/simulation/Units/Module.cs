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
        ContentRules.Add(to);
    }
}
