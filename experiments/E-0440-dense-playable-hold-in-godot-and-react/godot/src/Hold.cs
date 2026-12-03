// E-0440 hold model: fixture loading and the posting rules (nothing beyond the mock's rules).
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;

namespace HoldGodot;

public record RoomDef(string Id, string Name, string Good, int Rate, int Capacity, string Art);
public record CrewDef(string Id, string Name, string Role, string Room, string Face, string Sprite);

public class Fixture
{
    public int Week;
    public List<string> Goods = new();                 // fixture stock order
    public Dictionary<string, int> Stock = new();
    public Dictionary<string, int> Demand = new();
    public List<RoomDef> Rooms = new();
    public List<CrewDef> Crew = new();

    public static Fixture Load(string path)
    {
        using var doc = JsonDocument.Parse(File.ReadAllText(path));
        var r = doc.RootElement;
        var f = new Fixture { Week = r.GetProperty("week").GetInt32() };
        foreach (var p in r.GetProperty("stock").EnumerateObject()) { f.Goods.Add(p.Name); f.Stock[p.Name] = p.Value.GetInt32(); }
        foreach (var p in r.GetProperty("demand").EnumerateObject()) f.Demand[p.Name] = p.Value.GetInt32();
        foreach (var e in r.GetProperty("rooms").EnumerateArray())
            f.Rooms.Add(new RoomDef(S(e, "id"), S(e, "name"), S(e, "good"), e.GetProperty("rate").GetInt32(), e.GetProperty("capacity").GetInt32(), S(e, "art")));
        foreach (var e in r.GetProperty("crew").EnumerateArray())
            f.Crew.Add(new CrewDef(S(e, "id"), S(e, "name"), S(e, "role"), S(e, "room"), S(e, "face"), S(e, "sprite")));
        return f;
    }

    static string S(JsonElement e, string k) => e.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString() : "";
}

public class Hold
{
    public readonly Fixture F;
    public readonly Dictionary<string, string> Posting = new();   // crew id -> room id ("" = free)

    public Hold(Fixture f) { F = f; Reset(); }

    public void Reset() { Posting.Clear(); foreach (var c in F.Crew) Posting[c.Id] = c.Room ?? ""; }

    public RoomDef Room(string id) => F.Rooms.FirstOrDefault(r => r.Id == id);
    public CrewDef Person(string id) => F.Crew.FirstOrDefault(c => c.Id == id);
    public IEnumerable<CrewDef> In(string roomId) => F.Crew.Where(c => Posting[c.Id] == roomId);   // fixture order
    public int Count(string roomId) => F.Crew.Count(c => Posting[c.Id] == roomId);
    public int Output(RoomDef r) => Count(r.Id) * r.Rate;
    public int Produced(string good) => F.Rooms.Where(r => r.Good == good).Sum(Output);
    public int Forecast(string good) => Produced(good) - (F.Demand.TryGetValue(good, out var d) ? d : 0);
    public bool IsFree(string crewId) => Posting[crewId] == "";
    public string PostingName(string crewId) => IsFree(crewId) ? "Available" : Room(Posting[crewId])?.Name ?? Posting[crewId];

    /// Why the person cannot go to the room, or null when they can.
    public string AssignBlock(string crewId, string roomId)
    {
        if (crewId == null) return "Select a person in the company list.";
        var r = Room(roomId);
        if (r == null) return "Select a room.";
        var p = Person(crewId);
        if (Posting[crewId] == roomId) return $"{p.Name} already works in {r.Name}.";
        if (Count(roomId) >= r.Capacity) return $"{r.Name} is full ({Count(roomId)}/{r.Capacity}). Release someone there first.";
        return null;
    }

    public string Assign(string crewId, string roomId)
    {
        if (AssignBlock(crewId, roomId) != null) return null;
        var p = Person(crewId); var r = Room(roomId);
        string from = Posting[crewId];
        Posting[crewId] = roomId;
        return from == "" ? $"{p.Name} assigned to {r.Name}." : $"{p.Name} moved from {Room(from)?.Name} to {r.Name}.";
    }

    public string Release(string crewId)
    {
        if (crewId == null || IsFree(crewId)) return null;
        var p = Person(crewId); string from = Room(Posting[crewId])?.Name;
        Posting[crewId] = "";
        return $"{p.Name} released from {from}; now available.";
    }

    public static string Signed(int v) => v > 0 ? $"+{v}" : v < 0 ? $"-{-v}" : "±0";
}
