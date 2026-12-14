#!/bin/bash
# which reasoning_effort values each model accepts (one tiny call each)
K=$(grep "^XAI_API_KEY=" ~/airaider/1/.env | cut -d= -f2-)
for m in grok-4.3 grok-4.7; do for e in omit none minimal low medium high; do
  if [ $e = omit ]; then EF=""; else EF="\"reasoning_effort\":\"$e\","; fi
  curl -s https://api.x.ai/v1/chat/completions -H "Authorization: Bearer $K" -H "Content-Type: application/json" -d "{\"model\":\"$m\",$EF\"messages\":[{\"role\":\"user\",\"content\":\"Name one colour. One word.\"}]}" | python3 -c "
import json,sys;d=json.load(sys.stdin);u=d.get('usage') or {}
print('$m','$e', repr((d.get('choices') or [{}])[0].get('message',{}).get('content','')), 'reason', (u.get('completion_tokens_details') or {}).get('reasoning_tokens'), 'usd', (u.get('cost_in_usd_ticks') or 0)/1e10, 'ERR', str(d.get('error') or d.get('code') or '')[:120])"
done; done
