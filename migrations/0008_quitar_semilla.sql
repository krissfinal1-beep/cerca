delete from mensajes where solicitud_id in (select id from solicitudes where user_id = 'semilla');
delete from avisos where solicitud_id in (select id from solicitudes where user_id = 'semilla');
delete from solicitudes where user_id = 'semilla';
