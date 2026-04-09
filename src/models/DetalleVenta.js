const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

class DetalleVenta extends Model {}

DetalleVenta.init({
  id:              { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  venta_id:        { type: DataTypes.INTEGER, allowNull: false },
  producto_id:     { type: DataTypes.INTEGER, allowNull: false },
  cantidad:        { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
  precio_unitario: { type: DataTypes.DECIMAL(10,2), allowNull: false },
  subtotal:        { type: DataTypes.DECIMAL(10,2), allowNull: false }
}, {
  sequelize,
  modelName: 'DetalleVenta',
  tableName:  'detalle_ventas'
});

module.exports = DetalleVenta;
