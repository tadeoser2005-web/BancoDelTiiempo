export default function cambiarCréditos(id_usuario_participante, id_usuario_receptor, cantidad) {
    const db = connectDB();
    return db.runAsync(`
        UPDATE usuario
        SET creditos = creditos - ?
        WHERE id_usuario = ?
    `, [cantidad, id_usuario_participante]);
    return db.runAsync(`
        UPDATE usuario
        SET creditos = creditos + ?
        WHERE id_usuario = ?
    `, [cantidad, id_usuario_receptor]);
}