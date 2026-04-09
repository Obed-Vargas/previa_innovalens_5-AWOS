USE innovalens_db;

-- FUNCIÓN 1: Calcular el total de ganancias en un período
CREATE FUNCTION IF NOT EXISTS fn_ganancias_periodo(
  p_desde DATETIME,
  p_hasta DATETIME
)
RETURNS DECIMAL(12,2)
DETERMINISTIC
BEGIN
  DECLARE v_total DECIMAL(12,2);
  SELECT COALESCE(SUM(total), 0)
    INTO v_total
    FROM ventas
   WHERE estado = 'completada'
     AND createdAt BETWEEN p_desde AND p_hasta;
  RETURN v_total;
END$$

-- FUNCIÓN 2: Contar expedientes activos de un optometrista
CREATE FUNCTION IF NOT EXISTS fn_expedientes_optometrista(
  p_optometrista_id INT
)
RETURNS INT
DETERMINISTIC
BEGIN
  DECLARE v_total INT;
  SELECT COUNT(*)
    INTO v_total
    FROM expedientes
   WHERE optometrista_id = p_optometrista_id
     AND activo = 1;
  RETURN v_total;
END$$

-- FUNCIÓN 3: Verificar disponibilidad de stock
CREATE FUNCTION IF NOT EXISTS fn_verificar_stock(
  p_producto_id INT,
  p_cantidad    INT
)
RETURNS TINYINT(1)
DETERMINISTIC
BEGIN
  DECLARE v_stock INT;
  SELECT stock INTO v_stock FROM productos WHERE id = p_producto_id;
  RETURN IF(v_stock >= p_cantidad, 1, 0);
END$$

-- FUNCIÓN 4: Calcular ganancia de un producto (precio - costo)
CREATE FUNCTION IF NOT EXISTS fn_margen_producto(
  p_producto_id INT
)
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
  DECLARE v_precio DECIMAL(10,2);
  DECLARE v_costo  DECIMAL(10,2);
  SELECT precio, COALESCE(precio_costo, 0)
    INTO v_precio, v_costo
    FROM productos WHERE id = p_producto_id;
  RETURN v_precio - v_costo;
END$$
