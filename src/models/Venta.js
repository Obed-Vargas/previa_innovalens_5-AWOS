const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

class Venta extends Model {}

Venta.init({
  id:              { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  numero_venta:    { type: DataTypes.STRING(30), unique: true },
  usuario_id:      { type: DataTypes.INTEGER, allowNull: true },
  cliente_nombre:  { type: DataTypes.STRING(200), allowNull: true },
  subtotal:        { type: DataTypes.DECIMAL(10,2), defaultValue: 0 },
  descuento:       { type: DataTypes.DECIMAL(10,2), defaultValue: 0 },
  total:           { type: DataTypes.DECIMAL(10,2), defaultValue: 0 },
  metodo_pago:     { type: DataTypes.ENUM('efectivo','tarjeta','transferencia'), defaultValue: 'efectivo' },
  estado:          { type: DataTypes.ENUM('pendiente','completada','cancelada'), defaultValue: 'pendiente' },
  notas:           { type: DataTypes.TEXT, allowNull: true }
}, {
  sequelize,
  modelName: 'Venta',
  tableName:  'ventas',
  hooks: {
    beforeCreate: async (venta) => {
      const count = await Venta.count();
      const fecha = new Date();
      venta.numero_venta = `VTA-${fecha.getFullYear()}${String(fecha.getMonth()+1).padStart(2,'0')}-${String(count+1).padStart(4,'0')}`;
    }
  }
});

module.exports = Venta;
