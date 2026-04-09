const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

class Expediente extends Model {}

Expediente.init({
  id:                  { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  numero_expediente:   { type: DataTypes.STRING(30), unique: true },
  paciente_nombre:     { type: DataTypes.STRING(100), allowNull: false },
  paciente_apellido:   { type: DataTypes.STRING(100), allowNull: false },
  fecha_nacimiento:    { type: DataTypes.DATEONLY, allowNull: true },
  sexo:                { type: DataTypes.ENUM('M','F','otro'), allowNull: true },
  telefono:            { type: DataTypes.STRING(20), allowNull: true },
  email:               { type: DataTypes.STRING(191), allowNull: true },
  direccion:           { type: DataTypes.TEXT, allowNull: true },
  ocupacion:           { type: DataTypes.STRING(100), allowNull: true },
  motivo_consulta:     { type: DataTypes.TEXT, allowNull: true },
  diagnostico:         { type: DataTypes.TEXT, allowNull: true },
  // Receta: {esfera, cilindro, eje, adicion, av_sc, av_cc}
  receta_od:           { type: DataTypes.JSON, allowNull: true },
  receta_oi:           { type: DataTypes.JSON, allowNull: true },
  tipo_lente:          { type: DataTypes.STRING(100), allowNull: true },
  proxima_cita:        { type: DataTypes.DATEONLY, allowNull: true },
  historial_notas:     { type: DataTypes.TEXT, allowNull: true },
  optometrista_id:     { type: DataTypes.INTEGER, allowNull: true },
  activo:              { type: DataTypes.BOOLEAN, defaultValue: true }
}, {
  sequelize,
  modelName: 'Expediente',
  tableName:  'expedientes',
  hooks: {
    beforeCreate: async (expediente) => {
      const fecha = new Date();
      const yyyy  = fecha.getFullYear();
      const mm    = String(fecha.getMonth() + 1).padStart(2, '0');
      const dd    = String(fecha.getDate()).padStart(2, '0');
      const count = await Expediente.count();
      expediente.numero_expediente = `EXP-${yyyy}${mm}${dd}-${String(count + 1).padStart(3, '0')}`;
    }
  }
});

module.exports = Expediente;
