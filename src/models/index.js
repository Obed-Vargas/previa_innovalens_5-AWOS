const Usuario    = require('./Usuario');
const Expediente = require('./Expediente');
const Producto   = require('./Producto');
const Venta      = require('./Venta');
const DetalleVenta = require('./DetalleVenta');
const Carrito    = require('./Carrito');

// ── Asociaciones ──────────────────────────────────────────────────────────────

// Expediente ↔ Usuario (optometrista)
Usuario.hasMany(Expediente, { foreignKey: 'optometrista_id', as: 'expedientes' });
Expediente.belongsTo(Usuario, { foreignKey: 'optometrista_id', as: 'optometrista' });

// Venta ↔ Usuario
Usuario.hasMany(Venta, { foreignKey: 'usuario_id', as: 'ventas' });
Venta.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'usuario' });

// DetalleVenta ↔ Venta
Venta.hasMany(DetalleVenta, { foreignKey: 'venta_id', as: 'detalles' });
DetalleVenta.belongsTo(Venta, { foreignKey: 'venta_id', as: 'venta' });

// DetalleVenta ↔ Producto
Producto.hasMany(DetalleVenta, { foreignKey: 'producto_id', as: 'detalles' });
DetalleVenta.belongsTo(Producto, { foreignKey: 'producto_id', as: 'producto' });

// Carrito ↔ Usuario + Producto
Usuario.hasMany(Carrito, { foreignKey: 'usuario_id', as: 'carrito' });
Carrito.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'usuario' });
Producto.hasMany(Carrito, { foreignKey: 'producto_id', as: 'enCarrito' });
Carrito.belongsTo(Producto, { foreignKey: 'producto_id', as: 'producto' });

// Producto ↔ Usuario (mostrador quien lo creó)
Usuario.hasMany(Producto, { foreignKey: 'mostrador_id', as: 'productosCreados' });
Producto.belongsTo(Usuario, { foreignKey: 'mostrador_id', as: 'creadoPor' });

module.exports = { Usuario, Expediente, Producto, Venta, DetalleVenta, Carrito };
