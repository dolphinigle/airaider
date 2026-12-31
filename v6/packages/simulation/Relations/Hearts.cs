using Misfits.Core;
using Misfits.Units;

namespace Misfits.Relations;

/// <summary>All of somebody that counts when others meet them.</summary>
/// <param name="Character">Their traits of character.</param>
/// <param name="Against">The opposites of those.</param>
/// <param name="ForMen">How easily they fall for a man.</param>
/// <param name="LikesMen">Whether men are whom they look at.</param>
internal sealed record Heart(
    Id<Unit> Unit, Gender Gender, Key<People> People, Key<Background> Background, Seq<Key<Trait>> Character, Seq<Key<Trait>> Against, int Looks, int Manner,
    Share ForMen, Share ForWomen, bool LikesMen, bool LikesWomen, Share BreaksUp, Share HasChildren, bool IsAvatar, bool IsThrall)
{
    public Share For(Gender gender) => gender == Gender.Man ? ForMen : ForWomen;

    public bool Likes(Gender gender) => gender == Gender.Man ? LikesMen : LikesWomen;
}

internal static class Hearts
{
    private static readonly Derived<Id<Unit>, Heart> Kept = new("heart", Of);

    public static Heart HeartOf(this Reading reading, Id<Unit> unit) => reading.Get(Kept, unit);

    private static Heart Of(Reading reading, Id<Unit> unit)
    {
        Unit who = reading.Unit(unit);
        Trait[] character = [.. who.Traits.Select(reading.Def).Where(trait => trait.Group == TraitGroup.Personality)];
        TraitInLove[] traits = [.. who.Traits.Select(trait => reading.Find(new Key<TraitInLove>(trait.Name))).OfType<TraitInLove>()];
        Share falls = Product(trait => trait.FallsInLove), own = Product(trait => trait.SameGender), other = Product(trait => trait.OtherGender);
        (Share men, Share women) = who.Gender == Gender.Man ? (own, other) : (other, own);
        return new(unit, who.Gender, who.People, who.Background, character.Select(trait => trait.Key).ToSeq(), character.Select(trait => trait.Opposite).OfType<Key<Trait>>().ToSeq(),
            traits.Sum(trait => trait.Looks), traits.Sum(trait => trait.Manner), men * falls, women * falls, men == Share.All, women == Share.All, Product(trait => trait.BreaksUp), Product(trait => trait.HasChildren), who.IsAvatar, who.Standing == Standing.Thrall);

        Share Product(Func<TraitInLove, Share> of) => traits.Aggregate(Share.All, (all, trait) => all * of(trait));
    }
}
