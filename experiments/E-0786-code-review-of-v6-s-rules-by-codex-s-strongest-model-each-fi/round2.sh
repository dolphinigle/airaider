#!/usr/bin/env bash
# round2.sh: the other modules, three readings side by side
cd "$(dirname "$0")"; S=$(tail -1 snapshot.txt); K=" What known-findings.md in this folder lists is known already: leave it out."
./run.sh $S people "the modules Units, Relations, Retirement, Captives, Training and Vacation (v6/packages/simulation/...): who there is, names, levels, XP, wounds, coming and going, friends, love, marriage, children from pregnancy or ritual to the return, retiring and coming back, captives and converting, lessons, vacation.$K" &
./run.sh $S home "the modules Fort, Work, Needs, Stock, Items, Relics and Asks (v6/packages/simulation/...): building, tiers, moving, upgrades, toggles, gold levels, seats, beds, what is made, Auto, the Infirmary, goods given to people, hunger, Morale, Terror, wages, spoiling, debts, items and relics worn, requests to the AI.$K" &
./run.sh $S world "the modules Factions, Trade, Prestige, Epithets, Calendar and Views (v6/packages/simulation/...): favour, gifts, wars and pacts, the Market, side quests, captives for sale, the Prestige ladder and its rewards, the 107 epithets, and Views, which works out what the screens show: there, above all, numbers shown that differ from what the rules really do.$K" &
wait
