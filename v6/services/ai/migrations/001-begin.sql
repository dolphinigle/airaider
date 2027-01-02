-- All amounts are whole millionths of a dollar of our spend; 4,000 are one credit (docs/design/v6-ai.md, part 4).

create table player (
  id          bigint generated always as identity primary key,
  name        text unique,                          -- at home the test player's; later their Steam number. None: they asked to be forgotten.
  first_seen  timestamptz not null default now(),
  is_banned   boolean not null default false,
  balance     bigint not null default 0             -- the sum of their rows in the ledger; the keeper adds them up again
);

create table pack (
  id      bigint generated always as identity primary key,
  player  bigint not null references player,
  size    bigint not null check (size > 0),
  source  text not null check (source in ('with-the-game', 'bought')),
  at      timestamptz not null default now()
);
create unique index one_with_the_game on pack (player) where source = 'with-the-game';

create table request (
  id          bigint generated always as identity primary key,
  player      bigint not null references player,
  key         text not null,
  kind        text not null,
  form        int not null,
  recipe      int not null,
  state       text not null check (state in ('running', 'answered', 'refused', 'failed')),
  hold        bigint not null,
  used_in     int, used_remembered int, used_out int,
  charge      bigint not null default 0,
  asked_at    timestamptz not null default now(),
  done_at     timestamptz,
  unique (player, key)
);
create index request_running on request (asked_at) where state = 'running';
create index request_asked on request (asked_at);

-- The only place with words in it, and only for a day.
create table answer (
  request  bigint primary key references request on delete cascade,
  says     jsonb not null,
  at       timestamptz not null default now()
);

create table price_list (
  version  int primary key,
  since    timestamptz not null default now(),
  prices   jsonb not null                           -- a model's price for a million tokens: in, remembered, out
);
insert into price_list (version, prices) values (1, '{"gpt-6-luna": {"in": 100000, "remembered": 10000, "out": 500000}}');

create table ledger (
  id          bigint generated always as identity primary key,
  player      bigint not null references player,
  pack        bigint references pack,               -- none: a hold, or its release
  request     bigint,                               -- its row goes after 90 days, the ledger stays
  kind        text not null check (kind in ('grant', 'purchase', 'hold', 'release', 'charge', 'return', 'refund', 'chargeback', 'correction')),
  amount      bigint not null,
  price_list  int references price_list,
  reason      text,
  at          timestamptz not null default now()
);
create index ledger_player on ledger (player);
create index ledger_pack on ledger (pack) where pack is not null;
create index ledger_charges on ledger (at) where kind = 'charge';

create function never_changed() returns trigger language plpgsql as $$ begin raise exception 'the ledger is only added to'; end $$;
create trigger ledger_is_only_added_to before update or delete or truncate on ledger for each statement execute function never_changed();

-- A kind we have switched off for everybody.
create table switched_off (kind text primary key, since timestamptz not null default now());

-- What is left of requests after 90 days.
create table day_sum (
  day       date not null,
  kind      text not null,
  answered  int not null,
  refused   int not null,
  failed    int not null,
  charge    bigint not null,
  primary key (day, kind)
);
