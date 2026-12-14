| kind | model | effort | n | parses | passes | median s | p90 s | tokens in / out (reasoning) | $ per call | $ per 1,000 |
|---|---|---|---|---|---|---|---|---|---|---|
| chat | grok-4.3 | default | 8 | 8/8 | 8/8 | 7.4 | 12.3 | 482 / 29 (629) | 0.0021 | 2.11 |
| chat | grok-4.3 | none | 8 | 8/8 | 8/8 | 1.1 | 1.2 | 474 / 31 (0) | 0.0005 | 0.54 |
| chat | grok-4.7 | default | 8 | 8/8 | 8/8 | 16.4 | 24.5 | 1519 / 51 (1338) | 0.0096 | 9.65 |
| chat | grok-4.7 | minimal | 8 | 8/8 | 8/8 | 7.6 | 11.1 | 1519 / 47 (584) | 0.0051 | 5.09 |
| report | grok-4.3 | default | 8 | 8/8 | 8/8 | 13.0 | 17.5 | 966 / 178 (967) | 0.0039 | 3.94 |
| report | grok-4.3 | none | 8 | 8/8 | 8/8 | 2.6 | 2.9 | 958 / 172 (0) | 0.0013 | 1.31 |
| report | grok-4.7 | default | 8 | 8/8 | 8/8 | 51.0 | 59.0 | 2057 / 180 (4732) | 0.0319 | 31.86 |
| run | grok-4.3 | default | 8 | 8/8 | 7/8 | 12.3 | 16.5 | 1636 / 283 (962) | 0.0050 | 5.02 |
| run | grok-4.3 | none | 8 | 8/8 | 8/8 | 3.0 | 3.6 | 1628 / 260 (0) | 0.0024 | 2.35 |
| run | grok-4.7 | default | 8 | 8/8 | 8/8 | 59.8 | 80.6 | 2796 / 196 (5526) | 0.0382 | 38.20 |
| look | grok-4.3 | default | 8 | 8/8 | 8/8 | 17.1 | 19.2 | 4726 / 827 (785) | 0.0098 | 9.81 |
| look | grok-4.3 | none | 8 | 8/8 | 8/8 | 9.0 | 9.5 | 4718 / 817 (0) | 0.0078 | 7.81 |
| look | grok-4.7 | default | 1 | 1/1 | 1/1 | 121.2 | 121.2 | 5905 / 958 (13231) | 0.0952 | 95.22 |
| look | grok-4.7 | minimal | 3 | 3/3 | 3/3 | 45.6 | 48.9 | 5863 / 919 (3980) | 0.0394 | 39.40 |

total calls 100, total $1.155

rejected fields (kind, model, effort, field): count
  ('run', 'grok-4.3', 'default', 'names.foes.1') 1
  ('look', 'grok-4.3', 'default', 'attack') 1
  ('look', 'grok-4.3', 'default', 'hurt') 1
  ('look', 'grok-4.3', 'none', 'leisure') 1
  ('look', 'grok-4.7', 'minimal', 'hurt') 1
  ('look', 'grok-4.7', 'minimal', 'leisure') 1

errors
