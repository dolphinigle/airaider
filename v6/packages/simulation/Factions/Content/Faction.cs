using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Quests;
using Misfits.Units;

namespace Misfits.Factions;

/// <summary>One of the nine who send envoys, like us or not, and have a country on the map. Its key is its country's, and that of the enemies who come from it.</summary>
/// <param name="Skills">What it asks for more often, and gives.</param>
/// <param name="Goods">It likes what these make.</param>
/// <param name="Crown">The building whose highest tier only this faction teaches us.</param>
/// <param name="Cloth">The colour of its banner, "#9ec7dc".</param>
/// <param name="Edge">The banner's second colour.</param>
[Words("leader", "envoy", "home", "story")]
public sealed record Faction(Key<Faction> Key, Key<People> People, Seq<Key<Skill>> Skills, Seq<Key<Trait>> Traits, Seq<Key<Background>> Backgrounds, Seq<Key<BuildingKind>> Goods, Key<BuildingKind> Crown, string Cloth, string Edge) : IRow<Faction>
{
    /// <summary>More of these is among what it gives.</summary>
    public Seq<Key<LootRow>> Loot { get; init; } = [];
    /// <summary>It gives rather gold than anything else.</summary>
    public bool LikesGold { get; init; }
    public Key<Country> Country => new(Key.Name);
    public Key<EnemyKind> AsEnemies => new(Key.Name);
}

/// <summary>Who stands before us for a faction: one of eight, all of one mind. No text may say whether it is a man or a woman.</summary>
/// <param name="Height">Of the box it is shown in.</param>
/// <param name="Top">From the box's top to its head, of the box's height.</param>
/// <param name="Right">From the box's right side, of its width. Less than nought: it stands over the side.</param>
public sealed record Envoy(Key<Envoy> Key, Key<Faction> Faction, Gender Gender, LookSounds Sounds, Share Height, Share Top, Share Right) : IRow<Envoy>;

/// <summary>How the four men or the four women of a faction sound. Who has no voice yet is silent.</summary>
/// <param name="Voice">What it is called among the voices: "envoy-bazaar-him".</param>
/// <param name="Clips">How many there are of each kind.</param>
/// <param name="Cool">Greetings while the faction doesn't like us yet.</param>
/// <param name="Warm">Greetings of a friend.</param>
public sealed record EnvoyVoice(Key<EnvoyVoice> Key, Key<Faction> Faction, Gender Gender, string Voice, ImmutableSortedDictionary<Key<Noise>, int> Clips, int Cool, int Warm) : IRow<EnvoyVoice>;
