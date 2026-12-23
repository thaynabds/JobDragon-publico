-- Troca do nome da função de imutabilidade da auditoria (jdq_ → jobdragon_). A V18_1 já foi aplicada e não pode mudar
-- (o Flyway confere o checksum), então os três gatilhos são recriados apontando para a função nova, dentro da mesma
-- transação, e a função antiga é removida. Em nenhum momento a auditoria fica sem gatilho.
create or replace function jobdragon_audit_log_imutavel() returns trigger language plpgsql as $$
begin
    raise exception 'audit_log aceita só inclusão';
end;
$$;

drop trigger if exists tr_audit_log_imutavel on audit_log;
create trigger tr_audit_log_imutavel before update or delete on audit_log
    for each row execute function jobdragon_audit_log_imutavel();

drop trigger if exists tr_audit_log_sem_truncate on audit_log;
create trigger tr_audit_log_sem_truncate before truncate on audit_log
    for each statement execute function jobdragon_audit_log_imutavel();

drop trigger if exists tr_audit_chain_head_sem_delete on audit_chain_head;
create trigger tr_audit_chain_head_sem_delete before delete or truncate on audit_chain_head
    for each statement execute function jobdragon_audit_log_imutavel();

drop function if exists jdq_audit_log_imutavel();
