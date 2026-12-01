-- ============================================
-- BUSCATECH
-- Archivo: 06_seguridad_perfiles.sql
-- Seguridad de la tabla perfiles y gestión de roles
-- ============================================

-- 1. Eliminar permisos generales
REVOKE ALL ON TABLE public.perfiles FROM PUBLIC, anon, authenticated;

-- 2. Permitir consultar perfiles a usuarios autenticados
GRANT SELECT ON TABLE public.perfiles TO authenticated;

-- 3. Permitir crear perfiles únicamente con datos personales
GRANT INSERT (id, nombre, apellido, tipo_integrante)
ON TABLE public.perfiles TO authenticated;

-- 4. Permitir modificar datos personales, pero no el rol
GRANT UPDATE (nombre, apellido, tipo_integrante)
ON TABLE public.perfiles TO authenticated;


-- ============================================
-- 5. Función segura para modificar roles
-- ============================================

CREATE OR REPLACE FUNCTION public.administrador_actualizar_rol(
    p_usuario_id UUID,
    p_nuevo_rol TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_rol_actual TEXT;
BEGIN
    -- Verificar que exista una sesión autenticada
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Debés iniciar sesión.';
    END IF;

    -- Verificar que quien ejecuta la función sea administrador
    IF NOT public.usuario_tiene_rol(ARRAY['administrador']) THEN
        RAISE EXCEPTION 'No tenés permisos para modificar roles.';
    END IF;

    -- Validar el rol solicitado
    IF p_nuevo_rol IS NULL
       OR p_nuevo_rol NOT IN ('consulta', 'panolero', 'administrador') THEN
        RAISE EXCEPTION 'El rol seleccionado no es válido.';
    END IF;

    -- Evitar modificaciones simultáneas que eliminen al último administrador
    LOCK TABLE public.perfiles IN SHARE ROW EXCLUSIVE MODE;

    SELECT rol
    INTO v_rol_actual
    FROM public.perfiles
    WHERE id = p_usuario_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'No se encontró el perfil seleccionado.';
    END IF;

    -- Impedir quitar el último administrador
    IF v_rol_actual = 'administrador'
       AND p_nuevo_rol <> 'administrador'
       AND (
           SELECT COUNT(*)
           FROM public.perfiles
           WHERE rol = 'administrador'
       ) <= 1 THEN
        RAISE EXCEPTION 'Debe existir al menos un administrador.';
    END IF;

    -- Aplicar el cambio
    UPDATE public.perfiles
    SET rol = p_nuevo_rol
    WHERE id = p_usuario_id;
END;
$$;

-- 6. Restringir la ejecución de la función
REVOKE ALL ON FUNCTION public.administrador_actualizar_rol(UUID, TEXT)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.administrador_actualizar_rol(UUID, TEXT)
TO authenticated;