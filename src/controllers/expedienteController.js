const { Expediente, Usuario } = require('../models');
const { Op } = require('sequelize');

// GET /expedientes
exports.index = async (req, res) => {
  try {
    const { q } = req.query;
    const where = { activo: true };
    if (q) where[Op.or] = [
      { paciente_nombre:   { [Op.like]: `%${q}%` } },
      { paciente_apellido: { [Op.like]: `%${q}%` } },
      { numero_expediente: { [Op.like]: `%${q}%` } }
    ];
    const expedientes = await Expediente.findAll({
      where, include: [{ model: Usuario, as: 'optometrista', attributes: ['nombre','apellido'] }],
      order: [['createdAt', 'DESC']]
    });
    res.render('expedientes/index', { titulo: 'Expedientes', expedientes, q: q || '' });
  } catch (err) { console.error(err); req.flash('error', 'Error al cargar expedientes'); res.redirect('/'); }
};

// GET /expedientes/nuevo
exports.nuevo = (req, res) => res.render('expedientes/nuevo', { titulo: 'Nuevo Expediente' });

// POST /expedientes
exports.crear = async (req, res) => {
  try {
    const { paciente_nombre, paciente_apellido, fecha_nacimiento, sexo, telefono, email,
            direccion, ocupacion, motivo_consulta, diagnostico, tipo_lente,
            proxima_cita, historial_notas,
            od_esfera, od_cilindro, od_eje, od_adicion, od_av_sc, od_av_cc,
            oi_esfera, oi_cilindro, oi_eje, oi_adicion, oi_av_sc, oi_av_cc } = req.body;

    const receta_od = { esfera: od_esfera, cilindro: od_cilindro, eje: od_eje, adicion: od_adicion, av_sc: od_av_sc, av_cc: od_av_cc };
    const receta_oi = { esfera: oi_esfera, cilindro: oi_cilindro, eje: oi_eje, adicion: oi_adicion, av_sc: oi_av_sc, av_cc: oi_av_cc };

    await Expediente.create({
      paciente_nombre, paciente_apellido, fecha_nacimiento: fecha_nacimiento || null,
      sexo, telefono, email, direccion, ocupacion, motivo_consulta, diagnostico,
      receta_od, receta_oi, tipo_lente, proxima_cita: proxima_cita || null,
      historial_notas, optometrista_id: req.user.id
    });
    req.flash('exito', 'Expediente creado exitosamente');
    res.redirect('/expedientes');
  } catch (err) { console.error(err); req.flash('error', 'Error al crear expediente'); res.redirect('/expedientes/nuevo'); }
};

// GET /expedientes/:id
exports.detalle = async (req, res) => {
  try {
    const expediente = await Expediente.findOne({
      where: { id: req.params.id, activo: true },
      include: [{ model: Usuario, as: 'optometrista', attributes: ['nombre','apellido'] }]
    });
    if (!expediente) { req.flash('error', 'Expediente no encontrado'); return res.redirect('/expedientes'); }
    res.render('expedientes/detalle', { titulo: `Expediente ${expediente.numero_expediente}`, expediente });
  } catch (err) { console.error(err); res.redirect('/expedientes'); }
};

// GET /expedientes/:id/editar
exports.editar = async (req, res) => {
  try {
    const expediente = await Expediente.findOne({ where: { id: req.params.id, activo: true } });
    if (!expediente) { req.flash('error', 'Expediente no encontrado'); return res.redirect('/expedientes'); }
    res.render('expedientes/editar', { titulo: 'Editar Expediente', expediente });
  } catch (err) { console.error(err); res.redirect('/expedientes'); }
};

// PUT /expedientes/:id
exports.actualizar = async (req, res) => {
  try {
    const expediente = await Expediente.findByPk(req.params.id);
    if (!expediente) { req.flash('error', 'Expediente no encontrado'); return res.redirect('/expedientes'); }
    const { paciente_nombre, paciente_apellido, fecha_nacimiento, sexo, telefono, email,
            direccion, ocupacion, motivo_consulta, diagnostico, tipo_lente,
            proxima_cita, historial_notas,
            od_esfera, od_cilindro, od_eje, od_adicion, od_av_sc, od_av_cc,
            oi_esfera, oi_cilindro, oi_eje, oi_adicion, oi_av_sc, oi_av_cc } = req.body;
    await expediente.update({
      paciente_nombre, paciente_apellido, fecha_nacimiento: fecha_nacimiento || null,
      sexo, telefono, email, direccion, ocupacion, motivo_consulta, diagnostico, tipo_lente,
      proxima_cita: proxima_cita || null, historial_notas,
      receta_od: { esfera: od_esfera, cilindro: od_cilindro, eje: od_eje, adicion: od_adicion, av_sc: od_av_sc, av_cc: od_av_cc },
      receta_oi: { esfera: oi_esfera, cilindro: oi_cilindro, eje: oi_eje, adicion: oi_adicion, av_sc: oi_av_sc, av_cc: oi_av_cc }
    });
    req.flash('exito', 'Expediente actualizado');
    res.redirect(`/expedientes/${req.params.id}`);
  } catch (err) { console.error(err); req.flash('error', 'Error al actualizar'); res.redirect('/expedientes'); }
};

// DELETE /expedientes/:id
exports.eliminar = async (req, res) => {
  try {
    const expediente = await Expediente.findByPk(req.params.id);
    if (!expediente) { req.flash('error', 'Expediente no encontrado'); return res.redirect('/expedientes'); }
    await expediente.update({ activo: false }); // soft-delete
    req.flash('exito', 'Expediente eliminado');
    res.redirect('/expedientes');
  } catch (err) { console.error(err); req.flash('error', 'Error al eliminar'); res.redirect('/expedientes'); }
};
