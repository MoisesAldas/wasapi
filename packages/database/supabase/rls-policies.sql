-- ==========================================
-- HABILITAR RLS EN TODAS LAS TABLAS
-- ==========================================

ALTER TABLE planes ENABLE ROW LEVEL SECURITY;
ALTER TABLE empresas ENABLE ROW LEVEL SECURITY;
ALTER TABLE configuracion_bot ENABLE ROW LEVEL SECURITY;
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE mensajes ENABLE ROW LEVEL SECURITY;
ALTER TABLE sesiones_whatsapp ENABLE ROW LEVEL SECURITY;
ALTER TABLE uso_mensual ENABLE ROW LEVEL SECURITY;

-- ==========================================
-- POLÍTICAS PARA: planes
-- ==========================================
-- Los planes son de solo lectura y cualquier usuario (incluso no autenticado) puede verlos.
CREATE POLICY "Planes son visibles para todos"
ON planes FOR SELECT
USING (true);

-- ==========================================
-- POLÍTICAS PARA: empresas
-- ==========================================
-- Un usuario solo puede ver y actualizar la empresa donde él es el dueño (basado en el JWT sub de Clerk)
CREATE POLICY "Usuario ve su propia empresa"
ON empresas FOR SELECT
USING (clerk_user_id = auth.jwt()->>'sub');

CREATE POLICY "Usuario actualiza su propia empresa"
ON empresas FOR UPDATE
USING (clerk_user_id = auth.jwt()->>'sub');

-- Permite a un usuario insertar la empresa en el onboarding (el UUID debe coincidir con su token)
CREATE POLICY "Usuario crea su propia empresa"
ON empresas FOR INSERT
WITH CHECK (clerk_user_id = auth.jwt()->>'sub');

-- ==========================================
-- POLÍTICAS PARA: TABLAS HIJAS (CON empresa_id)
-- ==========================================

-- configuracion_bot
CREATE POLICY "Acceso a configuracion_bot" ON configuracion_bot FOR ALL
USING (empresa_id IN (SELECT id FROM empresas WHERE clerk_user_id = auth.jwt()->>'sub'));

-- clientes
CREATE POLICY "Acceso a clientes" ON clientes FOR ALL
USING (empresa_id IN (SELECT id FROM empresas WHERE clerk_user_id = auth.jwt()->>'sub'));

-- conversaciones
CREATE POLICY "Acceso a conversaciones" ON conversaciones FOR ALL
USING (empresa_id IN (SELECT id FROM empresas WHERE clerk_user_id = auth.jwt()->>'sub'));

-- sesiones_whatsapp
CREATE POLICY "Acceso a sesiones_whatsapp" ON sesiones_whatsapp FOR ALL
USING (empresa_id IN (SELECT id FROM empresas WHERE clerk_user_id = auth.jwt()->>'sub'));

-- uso_mensual
CREATE POLICY "Acceso a uso_mensual" ON uso_mensual FOR ALL
USING (empresa_id IN (SELECT id FROM empresas WHERE clerk_user_id = auth.jwt()->>'sub'));

-- ==========================================
-- POLÍTICAS PARA: mensajes
-- (Depende de conversaciones -> empresa_id)
-- ==========================================
CREATE POLICY "Acceso a mensajes" ON mensajes FOR ALL
USING (conversacion_id IN (
    SELECT c.id FROM conversaciones c
    JOIN empresas e ON c.empresa_id = e.id
    WHERE e.clerk_user_id = auth.jwt()->>'sub'
));

-- ==========================================
-- POLÍTICAS PARA: recursos_conocimiento (RAG)
-- ==========================================
ALTER TABLE recursos_conocimiento ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Acceso a recursos_conocimiento" ON recursos_conocimiento FOR ALL
USING (empresa_id IN (SELECT id FROM empresas WHERE clerk_user_id = auth.jwt()->>'sub'));
