-- Fontes que a pessoa cadastra para acompanhar concursos, hackathons, bootcamps e programas. A frequência é escolhida
-- por ela (em horas), como nas fontes de vagas. A busca nessas fontes vem depois; aqui só ficam os dados.
create table contest_source (
    id              uuid primary key,
    user_id         uuid not null references app_user (id) on delete cascade,
    name            varchar(120) not null,
    kind            varchar(20) not null,
    url             varchar(2048) not null,
    frequency_hours integer not null,
    enabled         boolean not null,
    last_checked_at timestamp with time zone,
    last_status     varchar(20),
    created_at      timestamp with time zone not null,
    updated_at      timestamp with time zone not null,
    unique (user_id, url)
);
create index idx_contest_source_user on contest_source (user_id);
