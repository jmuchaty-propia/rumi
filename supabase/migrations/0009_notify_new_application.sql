-- Aviso por correo a quien publica cuando recibe una postulación.
-- Al insertar una postulación, la base llama a la Edge Function `notify-application`,
-- que busca el correo de quien publica y lo envía con Resend.
--
-- Queda APAGADO hasta que existan estos dos secretos en Vault (Supabase > Project Settings > Vault):
--   notify_application_url    = https://tukspnosednulwcbqcph.supabase.co/functions/v1/notify-application
--   notify_application_secret = <la misma cadena que el secreto NOTIFY_SECRET de la función>
-- Sin ellos el trigger no hace nada y postularse funciona igual.

CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

CREATE OR REPLACE FUNCTION private.notify_new_application() RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_url TEXT;
  v_secret TEXT;
BEGIN
  SELECT decrypted_secret INTO v_url
    FROM vault.decrypted_secrets WHERE name = 'notify_application_url';
  SELECT decrypted_secret INTO v_secret
    FROM vault.decrypted_secrets WHERE name = 'notify_application_secret';

  IF v_url IS NULL OR v_secret IS NULL THEN
    RETURN NEW;
  END IF;

  -- Asíncrono: no frena ni hace fallar la postulación
  PERFORM net.http_post(
    url := v_url,
    body := jsonb_build_object('application_id', NEW.id),
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-notify-secret', v_secret
    )
  );
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- Si el aviso falla, la postulación se guarda igual
  RAISE WARNING 'notify_new_application: %', SQLERRM;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION private.notify_new_application() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS applications_notify_owner ON applications;
CREATE TRIGGER applications_notify_owner
  AFTER INSERT ON applications
  FOR EACH ROW EXECUTE FUNCTION private.notify_new_application();
